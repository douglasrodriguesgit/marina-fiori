import { useState } from "react";
import { KeyRound, LockKeyhole } from "lucide-react";
import Button from "../../Components/ui/Button";
import { adminApi } from "../../lib/api";
import { todayInAtelier } from "../../lib/booking";
import styles from "./Admin.module.css";

const MESSAGES = {
  401: "Senha incorreta. Confira e tente de novo.",
  503: "O painel está desligado na API. Defina ADMIN_TOKEN no server/.env e reinicie a API.",
  429: "Muitas tentativas. Aguarde alguns minutos.",
};

export default function AdminLogin({ onSignIn, notice }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const token = value.trim();
    if (!token) {
      setError("Digite a senha do painel.");
      return;
    }
    setChecking(true);
    setError("");
    try {
      // Confere a senha com uma consulta leve antes de entrar.
      const today = todayInAtelier();
      await adminApi.listAppointments(token, { from: today, to: today });
      onSignIn(token);
    } catch (err) {
      setError(MESSAGES[err.status] || err.message);
    } finally {
      setChecking(false);
    }
  };

  return (
    <section className={`container ${styles.loginWrap}`}>
      <form className={styles.login} onSubmit={handleSubmit} noValidate>
        <span className={styles.loginIcon} aria-hidden="true">
          <LockKeyhole size={22} />
        </span>
        <h1 className="headline-md">Painel da agenda</h1>
        <p className="body-sm muted">Área exclusiva da Marina para acompanhar e confirmar os agendamentos.</p>

        {notice && (
          <p className={styles.notice} role="status">
            {notice}
          </p>
        )}

        <div className={styles.field}>
          <label className="label" htmlFor="admin-token">
            Senha do painel
          </label>
          <div className={styles.control}>
            <input
              id="admin-token"
              type="password"
              autoComplete="current-password"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError("");
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "erro-token" : undefined}
            />
            <KeyRound size={18} aria-hidden="true" />
          </div>
          {error && (
            <p id="erro-token" className={styles.error} role="alert">
              {error}
            </p>
          )}
        </div>

        <Button type="submit" block disabled={checking}>
          {checking ? "Conferindo…" : "Entrar"}
        </Button>
        <p className="body-sm subtle">A senha fica salva só neste aparelho. Use “Sair” em aparelhos compartilhados.</p>
      </form>
    </section>
  );
}
