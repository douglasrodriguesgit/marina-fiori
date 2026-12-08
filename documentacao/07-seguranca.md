# 07 · Segurança

Uma API pública na internet recebe tráfego de qualquer lugar, inclusive de robôs. Estas são as proteções aplicadas e o porquê de cada uma.

## 1. SQL injection: consultas parametrizadas

**O ataque:** se o SQL fosse montado juntando texto, alguém poderia mandar como "nome" algo como `'; DROP TABLE appointments; --` e o banco executaria.

**A proteção:** todos os valores vão separados do SQL, com `?`:

```js
// ✅ como o projeto faz
await pool.query("DELETE FROM blocked_dates WHERE blocked_date = ?", [req.params.date]);

// ❌ nunca fazer
await pool.query(`DELETE FROM blocked_dates WHERE blocked_date = '${req.params.date}'`);
```

O único lugar com interpolação no SQL é a montagem do `WHERE` do admin (`where.join(" AND ")`), mas ali só entram trechos fixos escritos no código; os valores continuam como `?`.

## 2. Validação de toda entrada

- `parseBooking` confere tipo, formato e tamanho de cada campo (nome até 120, observação até 500, serviço só `[a-z0-9-]`).
- O código da reserva precisa bater com `/^[A-Z0-9]{8}$/` antes de qualquer consulta.
- Datas e horários passam por `isValidDate` e `isValidTime`.
- O corpo da requisição é limitado a **10 kB** (`express.json({ limit: "10kb" })`), o que impede alguém de mandar um JSON gigante para travar o servidor.

## 3. CORS: quem pode chamar a API pelo navegador

```js
app.use(cors({ origin: config.corsOrigins, methods: ["GET", "POST", "PATCH", "DELETE"] }));
```

Só os sites listados em `CORS_ORIGINS` recebem permissão do navegador para ler as respostas.

> **Importante entender:** CORS é uma regra **do navegador**. Ele impede que um site qualquer use o navegador da cliente para chamar a sua API, mas não impede alguém de chamar a API direto (com `curl`, Postman ou um script). Por isso CORS não substitui validação, rate limit e autenticação.

## 4. Rate limit: freio contra abuso

```js
// server/src/routes/public.js
const writeLimiter  = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, … });  // criar e cancelar
const lookupLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, … });  // consultar por código
```

- Um mesmo IP pode criar/cancelar no máximo **10 vezes** e consultar códigos **30 vezes** a cada 15 minutos. Passou disso, recebe **429** com "Muitas tentativas. Aguarde alguns minutos."
- O limite de consulta dificulta **adivinhar códigos** por força bruta. Com 31 caracteres possíveis e 8 posições, há cerca de 850 bilhões de combinações (31⁸).
- `app.set("trust proxy", 1)`: em hospedagens, a requisição chega por um proxy. Sem essa linha, o Express veria o IP do proxy e todas as clientes dividiriam o mesmo limite.

Junto com isso, a regra de negócio **máximo de 2 reservas em aberto por telefone** impede que uma pessoa ocupe a agenda inteira.

## 5. Helmet: cabeçalhos de segurança

`app.use(helmet())` adiciona de uma vez vários cabeçalhos HTTP recomendados, por exemplo:
- `X-Content-Type-Options: nosniff`: o navegador não tenta "adivinhar" o tipo do arquivo;
- `Strict-Transport-Security`: força HTTPS em visitas futuras;
- `X-Frame-Options`: impede que a resposta seja embutida em `<iframe>` de outro site.

E `app.disable("x-powered-by")` deixa de anunciar "Express", o que dá menos pistas a quem procura falhas conhecidas.

## 6. Autenticação do admin

```js
// server/src/routes/admin.js
const digest = (value) => createHash("sha256").update(value).digest();

router.use((req, res, next) => {
  if (!config.adminToken) return next(new HttpError(503, "ADMIN_DISABLED", "…"));
  const [scheme, token] = String(req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token || !timingSafeEqual(digest(token), digest(config.adminToken))) {
    return next(new HttpError(401, "UNAUTHORIZED", "Token inválido."));
  }
  return next();
});
```

Três ideias para estudar aqui:

1. **Bearer token:** o padrão `Authorization: Bearer <token>`. Simples e suficiente para uma única administradora. (Para várias pessoas, o caminho seria login com usuário e senha e tokens de sessão ou JWT.)
2. **Desligado por padrão:** sem `ADMIN_TOKEN` no `.env`, as rotas de admin respondem 503. Esquecer de configurar não deixa a porta aberta.
3. **Comparação em tempo constante (`timingSafeEqual`):** uma comparação comum (`===`) para no primeiro caractere diferente, então responde um pouco mais rápido quando o começo está errado. Medindo esse tempo, um atacante poderia descobrir o token aos poucos (*timing attack*). `timingSafeEqual` sempre leva o mesmo tempo. Como ela exige buffers do mesmo tamanho, os dois lados passam antes por SHA-256 (que sempre gera 32 bytes).

Gerar um token forte:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 7. Dados pessoais: mínimo necessário

- A rota pública devolve só o **nome** da cliente (`toPublic`). O **telefone** só aparece nas rotas de admin (`toAdmin`).
- Nenhuma rota pública lista agendamentos de outras pessoas: a agenda mostra apenas "ocupado", sem nome.
- Pede-se só nome e telefone; não há e-mail, CPF ou endereço.

## 8. Segredos fora do Git

```gitignore
# .gitignore
.env
.env.*
!.env.example
```

- O `.env` real (com senhas e token) nunca é versionado.
- O `.env.example` vai para o Git como modelo, com valores falsos ("troque-esta-senha").
- No front, só variáveis `VITE_*` chegam ao navegador, e **tudo que está no front é público**. Por isso não há nenhuma senha ou chave no código do site.
- O MySQL do Docker só aceita conexões de `127.0.0.1`.

## 9. Erros sem detalhes técnicos

O tratador de erro registra o erro completo no terminal (`console.error`), mas responde à cliente só "Erro interno. Tente novamente." Mensagens de erro do banco podem revelar nomes de tabelas e estrutura, o que ajuda um atacante.

## 10. Links externos

Links que abrem em nova aba usam `rel="noopener noreferrer"` (ver `Button.jsx`). Sem `noopener`, a página aberta poderia controlar a aba original via `window.opener`.

## Checklist para revisar em produção

- [ ] `ADMIN_TOKEN` forte e diferente do de desenvolvimento
- [ ] Senhas do banco trocadas (nada de "troque-esta-senha")
- [ ] `CORS_ORIGINS` só com o domínio real do site
- [ ] API servida em HTTPS
- [ ] Backup do banco configurado na hospedagem
