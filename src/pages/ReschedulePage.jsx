import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleHelp,
  Clock,
  Hash,
  Info,
  Lightbulb,
  Phone,
  Search,
  ShieldCheck,
} from "lucide-react";
import PageHero from "../Components/sections/PageHero";
import Button from "../Components/ui/Button";
import { WhatsAppIcon } from "../Components/ui/SocialIcons";
import useDocumentMeta from "../lib/useDocumentMeta";
import { api } from "../lib/api";
import {
  PERIODS,
  cleanCode,
  dateParts,
  formatCents,
  formatDate,
  formatDateLong,
  formatDuration,
  maskPhone,
  monthRange,
  weekdayLong,
} from "../lib/booking";
import { buildWhatsAppUrl, messages } from "../lib/whatsapp";
import { site } from "../data/site";
import photoSpace from "../Assets/images/hero/maos-nude.webp";
import photoTechnique from "../Assets/images/portfolio/trabalho-7.webp";
// Cards, horários, campos e resumo são os mesmos da página de agendamento.
import shared from "./BookingPage.module.css";
import styles from "./ReschedulePage.module.css";

const DAYS_PER_PAGE = 5;
const SLOT_LABELS = { free: "Livre", booked: "Agendado", past: "Encerrado" };
const STATUS_LABELS = { pending: "Aguardando confirmação", confirmed: "Confirmado", cancelled: "Cancelado", done: "Concluído", no_show: "Não compareceu" };
const BLOCKED_MESSAGES = {
  CHANGE_WINDOW_CLOSED: "Faltam menos de 24h para o seu horário, por isso a remarcação pelo site não está mais disponível.",
  NOT_CHANGEABLE: "Este agendamento não está mais ativo e não pode ser remarcado pelo site.",
};

function StepHeader({ number, title, children }) {
  return (
    <header className={shared.stepHeader}>
      <span className={shared.stepNumber} aria-hidden="true">
        {number}
      </span>
      <h2 className="title-lg">{title}</h2>
      {children}
    </header>
  );
}

export default function ReschedulePage() {
  useDocumentMeta({
    title: "Remarcar horário",
    description: `Remarque seu atendimento com ${site.name}, ${site.role} em ${site.city}, informando o código da reserva.`,
  });

  const [searchParams, setSearchParams] = useSearchParams();

  // Busca da reserva
  const [codeInput, setCodeInput] = useState(() => cleanCode(searchParams.get("codigo") || ""));
  const [lookup, setLookup] = useState("idle"); // idle | loading | found | error
  const [lookupError, setLookupError] = useState("");
  const [current, setCurrent] = useState(null);

  // Agenda
  const [days, setDays] = useState([]);
  const [agenda, setAgenda] = useState("idle"); // idle | loading | ready | error
  const [page, setPage] = useState(0);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  // Confirmação
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(null);

  const refreshAvailability = useCallback(async (signal) => {
    const data = await api.getAvailability(signal);
    setDays(data.days);
    return data.days;
  }, []);

  const findAppointment = useCallback(
    async (code, signal) => {
      setLookup("loading");
      setLookupError("");
      setCurrent(null);
      setDone(null);
      setDate("");
      setTime("");
      setErrors({});
      setSubmitError("");
      let found = false;
      try {
        const appointment = await api.getAppointment(code, signal);
        found = true;
        setCurrent(appointment);
        setLookup("found");
        setSearchParams({ codigo: code }, { replace: true });
        if (!appointment.canChange) return;

        setAgenda("loading");
        const loadedDays = await refreshAvailability(signal);
        const firstFree = loadedDays.findIndex((d) => d.free > 0);
        if (firstFree >= 0) {
          setDate(loadedDays[firstFree].date);
          setPage(Math.floor(firstFree / DAYS_PER_PAGE));
        }
        setAgenda("ready");
      } catch (err) {
        if (err.name === "AbortError") return;
        if (found) {
          setAgenda("error"); // reserva achada, mas a agenda não carregou
        } else {
          setLookup("error");
          setLookupError(
            err.status === 404 ? "Não encontramos uma reserva com este código. Confira as letras e os números." : err.message,
          );
        }
      }
    },
    [refreshAvailability, setSearchParams],
  );

  // Código na URL (?codigo=XXXX, vindo do link da confirmação): busca automaticamente.
  useEffect(() => {
    const initial = cleanCode(searchParams.get("codigo") || "");
    if (initial.length !== 8) return undefined;
    const controller = new AbortController();
    findAppointment(initial, controller.signal);
    return () => controller.abort();
    // Só na primeira carga: depois a busca é pelo formulário.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLookup = (event) => {
    event.preventDefault();
    if (codeInput.length !== 8) {
      setLookup("error");
      setLookupError("O código tem 8 letras e números, como aparece na confirmação do agendamento.");
      return;
    }
    findAppointment(codeInput);
  };

  const pageCount = Math.max(1, Math.ceil(days.length / DAYS_PER_PAGE));
  const visibleDays = days.slice(page * DAYS_PER_PAGE, (page + 1) * DAYS_PER_PAGE);
  const selectedDay = useMemo(() => days.find((d) => d.date === date), [days, date]);
  const canReschedule = lookup === "found" && current?.canChange && !done;

  const selectDate = (value) => {
    setDate(value);
    setTime("");
    setErrors((e) => ({ ...e, date: undefined, time: undefined }));
    setSubmitError("");
  };

  const selectTime = (value) => {
    setTime(value);
    setErrors((e) => ({ ...e, time: undefined }));
    setSubmitError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    const found = {};
    if (!date) found.date = "Escolha a nova data.";
    if (!time) found.time = "Escolha o novo horário.";
    if (phone.replace(/\D/g, "").length < 10) found.phone = "Informe o telefone com DDD usado no agendamento.";
    setErrors(found);
    setSubmitError("");
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const appointment = await api.rescheduleAppointment(current.code, { phone, date, time });
      setDone(appointment);
      setCurrent((c) => ({ ...c, ...appointment }));
      refreshAvailability().catch(() => {});
    } catch (err) {
      setErrors(err.fields || {});
      setSubmitError(err.message);
      if (err.code === "SLOT_TAKEN" || err.code === "SLOT_UNAVAILABLE") {
        setTime("");
        refreshAvailability().catch(() => {});
      }
      if (err.code === "CHANGE_WINDOW_CLOSED" || err.code === "NOT_CHANGEABLE") {
        setCurrent((c) => ({ ...c, canChange: false, changeBlockedReason: err.code }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappAboutCurrent = current
    ? buildWhatsAppUrl(
        `Olá, Marina! Preciso remarcar meu horário: ${current.service.name}, ${formatDate(current.date)} às ${current.time}. Código ${current.code}.`,
      )
    : buildWhatsAppUrl(messages.booking);

  return (
    <>
      <PageHero
        align="left"
        badge="Gestão de horários"
        title={
          <>
            Remarque seu <em className="accent">Horário</em>
          </>
        }
        lead="Informe o código da sua reserva para localizar o agendamento atual e escolher uma nova data e horário."
        aside={
          <ul className={shared.trust}>
            <li>
              <CalendarClock size={18} aria-hidden="true" /> Até 24h antes
            </li>
            <li>
              <ShieldCheck size={18} aria-hidden="true" /> Sem taxa de remarcação
            </li>
          </ul>
        }
      />

      {/* ---------- Localizar reserva ---------- */}
      <section className="container">
        <div className={styles.lookup}>
          <form className={styles.search} onSubmit={handleLookup} noValidate>
            <h2 className={`title-md ${styles.searchTitle}`}>
              <Search size={18} aria-hidden="true" /> Localizar reserva existente
            </h2>
            <p className="body-sm muted">
              Digite o código de 8 caracteres que apareceu na confirmação do agendamento.
            </p>
            <div className={styles.searchRow}>
              <div className={shared.control}>
                <label className="sr-only" htmlFor="remarcar-codigo">
                  Código da reserva
                </label>
                <input
                  id="remarcar-codigo"
                  className={styles.codeInput}
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder="Ex: K7M2XQ9P"
                  value={codeInput}
                  onChange={(e) => setCodeInput(cleanCode(e.target.value))}
                  aria-invalid={lookup === "error"}
                  aria-describedby={lookup === "error" ? "erro-codigo" : undefined}
                />
                <Hash size={18} aria-hidden="true" />
              </div>
              <Button type="submit" iconLeft={Search} disabled={lookup === "loading"}>
                {lookup === "loading" ? "Buscando…" : "Localizar"}
              </Button>
            </div>
            {lookup === "error" && (
              <p id="erro-codigo" className={shared.error} role="alert">
                {lookupError}
              </p>
            )}
            <p className="body-sm subtle">
              Perdeu o código?{" "}
              <a className={styles.inlineLink} href={buildWhatsAppUrl(messages.booking)} target="_blank" rel="noopener noreferrer">
                Fale com a Marina pelo WhatsApp
              </a>
              .
            </p>
          </form>

          <div className={styles.currentWrap} aria-live="polite">
            {current ? (
              <article className={styles.current}>
                <header className={styles.currentHeader}>
                  <span className={`${styles.status} ${current.canChange ? styles.statusActive : ""}`}>
                    {done ? "Remarcado" : current.canChange ? "Agendamento vigente" : STATUS_LABELS[current.status]}
                  </span>
                  <span className={`label subtle ${shared.code}`}>{current.code}</span>
                </header>
                <dl className={styles.currentGrid}>
                  <div>
                    <dt className="label subtle">Procedimento</dt>
                    <dd className="title-md">{current.service.name}</dd>
                    <dd className={styles.price}>{formatCents(current.service.priceCents)}</dd>
                  </div>
                  <div>
                    <dt className="label subtle">{done ? "Nova data" : "Data atual"}</dt>
                    <dd className="title-md">{formatDate(current.date)}</dd>
                    <dd className={`body-sm muted ${styles.inlineIcon}`}>
                      <Clock size={14} aria-hidden="true" /> {current.time}
                    </dd>
                  </div>
                  <div>
                    <dt className="label subtle">Cliente</dt>
                    <dd className="title-md">{current.customer.name.split(" ")[0]}</dd>
                    <dd className="body-sm muted">{STATUS_LABELS[current.status]}</dd>
                  </div>
                </dl>
                <p className={`body-sm muted ${styles.currentNote}`}>
                  <Info size={16} aria-hidden="true" />
                  {done
                    ? "Remarcação feita. A Marina confirma o novo horário pelo WhatsApp."
                    : current.canChange
                      ? "Escolha abaixo a nova data e horário para transferir este atendimento."
                      : BLOCKED_MESSAGES[current.changeBlockedReason] || BLOCKED_MESSAGES.NOT_CHANGEABLE}
                </p>
                {!current.canChange && !done && (
                  <Button href={whatsappAboutCurrent} iconLeft={WhatsAppIcon} size="sm">
                    Remarcar pelo WhatsApp
                  </Button>
                )}
              </article>
            ) : (
              <div className={styles.placeholder}>
                <CalendarClock size={28} aria-hidden="true" />
                <p className="body-sm muted">Os dados da sua reserva aparecem aqui depois da busca.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ---------- Nova data, horário e confirmação ---------- */}
      {canReschedule && agenda === "loading" && (
        <section className="container">
          <p className={shared.state} aria-busy="true">
            Carregando a agenda…
          </p>
        </section>
      )}

      {canReschedule && agenda === "error" && (
        <section className="container">
          <div className={shared.state} role="alert">
            <h2 className="title-lg">A agenda online está indisponível no momento</h2>
            <p className="muted">Você pode remarcar direto com a Marina pelo WhatsApp.</p>
            <Button href={whatsappAboutCurrent} iconLeft={WhatsAppIcon}>
              Remarcar pelo WhatsApp
            </Button>
          </div>
        </section>
      )}

      {lookup === "found" && current && (canReschedule ? agenda === "ready" : Boolean(done)) && (
        <form className={`container ${shared.steps} ${styles.steps}`} onSubmit={handleSubmit} noValidate>
          {/* 1. Nova data */}
          <section className={shared.card} aria-labelledby="passo-nova-data">
            <StepHeader number={1} title={<span id="passo-nova-data">Selecione a Nova Data</span>}>
              <span className={`label subtle ${shared.headerAside}`}>{monthRange(visibleDays.map((d) => d.date))}</span>
            </StepHeader>
            <p className="body-sm muted">
              Datas com vagas para o serviço de <strong>{current.service.name}</strong>.
            </p>

            <ul className={styles.dayList} aria-label="Datas disponíveis">
              {visibleDays.map((day) => {
                const parts = dateParts(day.date);
                const disabled = Boolean(done) || !day.open || day.free === 0;
                const selected = day.date === date;
                const status = !day.open ? "Fechado" : day.free === 0 ? "Lotado" : `${day.free} ${day.free === 1 ? "vaga" : "vagas"}`;
                return (
                  <li key={day.date}>
                    <button
                      type="button"
                      className={`${styles.dayRow} ${selected ? styles.daySelected : ""}`}
                      disabled={disabled}
                      aria-pressed={selected}
                      aria-label={`${formatDate(day.date)}, ${selected ? "selecionado" : status}`}
                      onClick={() => selectDate(day.date)}
                    >
                      <span className={styles.dayBadge}>
                        <span className={styles.dayWeek}>{parts.weekday}</span>
                        <span className={styles.dayNum}>{parts.day}</span>
                      </span>
                      <span className={styles.dayText}>
                        <span className={styles.dayTitle}>{formatDateLong(day.date)}</span>
                        <span className="body-sm">{weekdayLong(day.date)}</span>
                      </span>
                      <span className={styles.dayChip}>
                        {selected ? (
                          <>
                            <CircleCheck size={13} aria-hidden="true" /> Selecionado
                          </>
                        ) : (
                          status
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className={shared.pager}>
              <button type="button" onClick={() => setPage((p) => p - 1)} disabled={page === 0} aria-label="Dias anteriores">
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <span className="body-sm subtle">
                {page + 1} / {pageCount}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= pageCount - 1}
                aria-label="Próximos dias"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
            {errors.date && <p className={shared.error}>{errors.date}</p>}

            <div className={styles.policyBox}>
              <ShieldCheck size={18} aria-hidden="true" />
              <div>
                <p className="label">Política de remarcação</p>
                <p className="body-sm muted">Sem taxa, desde que feita com pelo menos 24h de antecedência do horário original.</p>
              </div>
            </div>
          </section>

          {/* 2. Novos horários */}
          <section className={shared.card} aria-labelledby="passo-novo-horario">
            <StepHeader number={2} title={<span id="passo-novo-horario">Novos Horários</span>}>
              <span className={`${shared.headerAside} ${shared.duration}`}>
                <Clock size={13} aria-hidden="true" /> {formatDuration(current.durationMin)} média
              </span>
            </StepHeader>

            {selectedDay ? (
              <>
                <p className="body-sm muted">
                  Grade disponível para <strong>{formatDate(selectedDay.date)}</strong>:
                </p>
                <div className={shared.slots} role="group" aria-label={`Horários de ${formatDate(selectedDay.date)}`}>
                  {selectedDay.slots.map((slot) => {
                    const selected = slot.time === time;
                    const label = selected ? "Selecionado" : SLOT_LABELS[slot.status];
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        className={`${shared.slot} ${selected ? shared.selected : ""}`}
                        disabled={Boolean(done) || slot.status !== "free"}
                        aria-pressed={selected}
                        aria-label={`${slot.time}, ${label}`}
                        onClick={() => selectTime(slot.time)}
                      >
                        <span>
                          <span className={shared.slotTime}>{slot.time}</span>
                          <span className="body-sm">{PERIODS[slot.period]}</span>
                        </span>
                        <span className={shared.chip}>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="body-sm muted">Escolha uma data ao lado para ver os horários livres.</p>
            )}
            {errors.time && <p className={shared.error}>{errors.time}</p>}

            <div className={styles.special}>
              <Lightbulb size={18} aria-hidden="true" />
              <div>
                <p className="label">Horários especiais</p>
                <p className="body-sm muted">
                  Precisa de um horário fora da grade? Fale direto com a Marina pelo{" "}
                  <a className={styles.inlineLink} href={whatsappAboutCurrent} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                  .
                </p>
              </div>
            </div>
          </section>

          {/* 3. Confirmação */}
          <section className={`${shared.card} ${styles.confirm}`} aria-labelledby="passo-confirmar" aria-live="polite">
            {done ? (
              <div className={shared.success}>
                <CircleCheck size={40} aria-hidden="true" className={shared.successIcon} />
                <h2 id="passo-confirmar" className="title-lg">
                  Horário remarcado, {done.customer.name.split(" ")[0]}!
                </h2>
                <p className="body-sm muted">Avise a Marina pelo WhatsApp para ela confirmar o novo horário.</p>
                <div className={styles.compare}>
                  <div className={styles.compareOld}>
                    <span className="label subtle">Data anterior</span>
                    <s>{formatDate(done.previous.date)}</s>
                    <s>{done.previous.time}</s>
                  </div>
                  <div className={styles.compareNew}>
                    <span className="label">Nova data</span>
                    <strong>{formatDate(done.date)}</strong>
                    <strong>{done.time}</strong>
                  </div>
                </div>
                <Button
                  href={buildWhatsAppUrl(
                    `Olá, Marina! Remarquei pelo site: ${done.service.name}, de ${formatDate(done.previous.date)} às ${done.previous.time} para ${formatDate(done.date)} às ${done.time}. Código ${done.code}.`,
                  )}
                  iconLeft={WhatsAppIcon}
                  block
                >
                  Avisar a Marina
                </Button>
                <p className={`body-sm subtle ${shared.centered}`}>
                  O código continua o mesmo: <span className={shared.code}>{done.code}</span>.
                </p>
                <Link className={shared.textButton} to="/">
                  Voltar ao início
                </Link>
              </div>
            ) : (
              <>
                <StepHeader number={3} title={<span id="passo-confirmar">Confirmação da Remarcação</span>}>
                  <span className={`label ${shared.headerAside} ${styles.finalStep}`}>Passo final</span>
                </StepHeader>

                <div className={styles.compareBox}>
                  <div className={styles.compareRow}>
                    <span className="label subtle">Serviço preservado</span>
                    <span className={styles.compareService}>
                      {current.service.name} ({formatCents(current.service.priceCents)})
                    </span>
                  </div>
                  <div className={styles.compare}>
                    <div className={styles.compareOld}>
                      <span className="label subtle">Data anterior</span>
                      <s>{formatDate(current.date)}</s>
                      <s>{current.time}</s>
                    </div>
                    <div className={`${styles.compareNew} ${date && time ? "" : styles.compareEmpty}`}>
                      <span className="label">Nova data</span>
                      <strong>{date ? formatDate(date) : "Escolha o dia"}</strong>
                      <strong>{time || "e o horário"}</strong>
                    </div>
                  </div>
                </div>

                <div className={shared.field}>
                  <label className="label" htmlFor="remarcar-telefone">
                    Confirme o WhatsApp do agendamento
                  </label>
                  <div className={shared.control}>
                    <input
                      id="remarcar-telefone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      placeholder="(19) 99876-5432"
                      value={phone}
                      onChange={(e) => {
                        setPhone(maskPhone(e.target.value));
                        setErrors((er) => ({ ...er, phone: undefined }));
                      }}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? "erro-telefone" : "ajuda-telefone"}
                    />
                    <Phone size={18} aria-hidden="true" />
                  </div>
                  {errors.phone ? (
                    <p id="erro-telefone" className={shared.error}>
                      {errors.phone}
                    </p>
                  ) : (
                    <p id="ajuda-telefone" className="body-sm subtle">
                      Por segurança, use o mesmo número informado ao agendar.
                    </p>
                  )}
                </div>

                <dl className={shared.summary}>
                  <div>
                    <dt>Taxa de remarcação</dt>
                    <dd>Isento</dd>
                  </div>
                  <div>
                    <dt>Pagamento</dt>
                    <dd>No dia do atendimento</dd>
                  </div>
                </dl>

                {submitError && (
                  <p className={shared.error} role="alert">
                    {submitError}
                  </p>
                )}

                <Button type="submit" iconLeft={CalendarCheck} block disabled={submitting}>
                  {submitting ? "Remarcando…" : "Confirmar nova data"}
                </Button>
                <p className={`body-sm subtle ${shared.centered}`}>
                  Depois de remarcar, a Marina confirma o novo horário pelo WhatsApp.
                </p>
              </>
            )}
          </section>
        </form>
      )}

      {/* ---------- Política ---------- */}
      <section className="container">
        <div className={styles.policyBand}>
          <span className={styles.policyIcon} aria-hidden="true">
            <CalendarCheck size={20} />
          </span>
          <div>
            <p className="title-md">Política amigável e descomplicada</p>
            <p className="body-sm muted">
              Remarcações sem taxa com até 24h de antecedência. Para encaixes de última hora ou dúvidas, a Marina atende
              pelo WhatsApp.
            </p>
          </div>
          <Button href={whatsappAboutCurrent} variant="secondary" size="sm" iconLeft={WhatsAppIcon} className={styles.policyButton}>
            Falar com a Marina
          </Button>
        </div>
      </section>

      {/* ---------- Cards finais ---------- */}
      <section className={`container section ${shared.extras}`}>
        <figure className={shared.photo}>
          <img src={photoSpace} alt="Mãos com unhas em tom nude" loading="lazy" decoding="async" />
          <figcaption>
            <span className="label">Atendimento exclusivo</span>
            <span className="title-lg">
              {site.address.district}, {site.address.city}
            </span>
          </figcaption>
        </figure>
        <figure className={shared.photo}>
          <img src={photoTechnique} alt="Unhas alongadas com acabamento natural" loading="lazy" decoding="async" />
          <figcaption>
            <span className="label">Cuidado natural</span>
            <span className="title-lg">Alongamento e precisão em fibra</span>
          </figcaption>
        </figure>
        <div className={shared.doubt}>
          <span className={shared.doubtIcon} aria-hidden="true">
            <CircleHelp size={20} />
          </span>
          <h2 className="title-lg">Precisa de ajuda com a remarcação?</h2>
          <p className="body-sm muted">
            Se não encontrou um horário ideal na grade online, converse direto com a {site.name}.
          </p>
          <a className={shared.doubtLink} href={whatsappAboutCurrent} target="_blank" rel="noopener noreferrer">
            Conversar pelo WhatsApp <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
