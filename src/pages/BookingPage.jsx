import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleHelp,
  Clock,
  Flower2,
  Info,
  LockOpen,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import PageHero from "../Components/sections/PageHero";
import Button from "../Components/ui/Button";
import { WhatsAppIcon } from "../Components/ui/SocialIcons";
import useDocumentMeta from "../lib/useDocumentMeta";
import { api } from "../lib/api";
import {
  PERIODS,
  dateParts,
  formatCents,
  formatDate,
  formatDuration,
  maskPhone,
  monthRange,
  validateBooking,
} from "../lib/booking";
import { buildWhatsAppUrl, messages } from "../lib/whatsapp";
import { site } from "../data/site";
import photoSpace from "../Assets/images/hero/maos-nude.webp";
import photoTechnique from "../Assets/images/portfolio/trabalho-7.webp";
import styles from "./BookingPage.module.css";

const DAYS_PER_PAGE = 6;
const SLOT_LABELS = { free: "Livre", booked: "Agendado", past: "Encerrado" };
const EMPTY_FORM = { name: "", phone: "", serviceId: "", notes: "" };

function StepHeader({ number, title, children }) {
  return (
    <header className={styles.stepHeader}>
      <span className={styles.stepNumber} aria-hidden="true">
        {number}
      </span>
      <h2 className="title-lg">{title}</h2>
      {children}
    </header>
  );
}

export default function BookingPage() {
  useDocumentMeta({
    title: "Agendar horário",
    description: `Escolha o dia e o horário do seu atendimento com ${site.name}, ${site.role} em ${site.city}.`,
  });

  const [searchParams] = useSearchParams();
  const requestedService = searchParams.get("servico");

  const [load, setLoad] = useState("loading"); // loading | ready | error
  const [days, setDays] = useState([]);
  const [services, setServices] = useState([]);
  const [page, setPage] = useState(0);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(null);

  const refreshAvailability = useCallback(async (signal) => {
    const data = await api.getAvailability(signal);
    setDays(data.days);
    return data.days;
  }, []);

  // Carga inicial: agenda + procedimentos. Seleciona o primeiro dia com vaga.
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([refreshAvailability(controller.signal), api.getServices(controller.signal)])
      .then(([loadedDays, loadedServices]) => {
        setServices(loadedServices);
        const preferred =
          loadedServices.find((s) => s.id === requestedService) ||
          loadedServices.find((s) => s.id === "fibra") ||
          loadedServices[0];
        setForm((f) => ({ ...f, serviceId: preferred?.id || "" }));
        const firstFree = loadedDays.findIndex((d) => d.free > 0);
        if (firstFree >= 0) {
          setDate(loadedDays[firstFree].date);
          setPage(Math.floor(firstFree / DAYS_PER_PAGE));
        }
        setLoad("ready");
      })
      .catch((err) => {
        if (err.name !== "AbortError") setLoad("error");
      });
    return () => controller.abort();
  }, [refreshAvailability, requestedService]);

  const pageCount = Math.max(1, Math.ceil(days.length / DAYS_PER_PAGE));
  const visibleDays = days.slice(page * DAYS_PER_PAGE, (page + 1) * DAYS_PER_PAGE);
  const selectedDay = useMemo(() => days.find((d) => d.date === date), [days, date]);
  const selectedService = services.find((s) => s.id === form.serviceId);
  const whenLabel = date && time ? `${formatDate(date)} às ${time}` : date ? formatDate(date) : "Escolha dia e horário";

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

  const setField = (field) => (event) => {
    const value = field === "phone" ? maskPhone(event.target.value) : event.target.value;
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    const found = validateBooking({ ...form, date, time });
    setErrors(found);
    setSubmitError("");
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const appointment = await api.createAppointment({ ...form, date, time });
      setBooked(appointment);
      refreshAvailability().catch(() => {});
    } catch (err) {
      setErrors(err.fields || {});
      setSubmitError(err.message);
      // Horário tomado por outra pessoa: atualiza a grade e pede nova escolha.
      if (err.code === "SLOT_TAKEN" || err.code === "SLOT_UNAVAILABLE") {
        setTime("");
        refreshAvailability().catch(() => {});
      }
    } finally {
      setSubmitting(false);
    }
  };

  const startOver = () => {
    setBooked(null);
    setTime("");
    setForm((f) => ({ ...f, notes: "" }));
  };

  return (
    <>
      <PageHero
        align="left"
        badge="Atendimento personalizado"
        title={
          <>
            Agende seu <em className="accent">Horário</em>
          </>
        }
        lead={`Escolha o dia, o melhor horário e preencha seus dados para garantir sua vaga na agenda exclusiva do Atelier ${site.name}.`}
        aside={
          <ul className={styles.trust}>
            <li>
              <ShieldCheck size={18} aria-hidden="true" /> Vagas Limitadas
            </li>
            <li>
              <Flower2 size={18} aria-hidden="true" /> Atendimento 1 a 1
            </li>
          </ul>
        }
      />

      {load === "loading" && (
        <section className="container" aria-busy="true">
          <p className={styles.state}>Carregando a agenda…</p>
        </section>
      )}

      {load === "error" && (
        <section className="container">
          <div className={styles.state} role="alert">
            <h2 className="title-lg">A agenda online está indisponível no momento</h2>
            <p className="muted">Você pode agendar direto com a Marina pelo WhatsApp.</p>
            <Button href={buildWhatsAppUrl(messages.booking)} iconLeft={WhatsAppIcon}>
              Agendar pelo WhatsApp
            </Button>
          </div>
        </section>
      )}

      {load === "ready" && (
        <form className={`container ${styles.steps}`} onSubmit={handleSubmit} noValidate>
          {/* ---------- 1. Data ---------- */}
          <section className={styles.card} aria-labelledby="passo-data">
            <StepHeader number={1} title={<span id="passo-data">Selecione a Data</span>}>
              <span className={`label subtle ${styles.headerAside}`}>{monthRange(visibleDays.map((d) => d.date))}</span>
            </StepHeader>
            <p className="body-sm muted">Selecione o melhor dia para o seu atendimento no atelier.</p>

            <div className={styles.days} role="group" aria-label="Datas disponíveis">
              {visibleDays.map((day) => {
                const parts = dateParts(day.date);
                const disabled = !day.open || day.free === 0;
                const selected = day.date === date;
                const status = !day.open ? "Fechado" : day.free === 0 ? "Lotado" : `${day.free} ${day.free === 1 ? "vaga" : "vagas"}`;
                return (
                  <button
                    key={day.date}
                    type="button"
                    className={`${styles.day} ${selected ? styles.selected : ""}`}
                    disabled={disabled}
                    aria-pressed={selected}
                    aria-label={`${formatDate(day.date)}, ${status}`}
                    onClick={() => selectDate(day.date)}
                  >
                    <span className="label">{parts.weekday}</span>
                    <span className={styles.dayNumber}>{parts.day}</span>
                    <span className="label">{status}</span>
                  </button>
                );
              })}
            </div>

            <div className={styles.pager}>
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
            {errors.date && <p className={styles.error}>{errors.date}</p>}

            <div className={styles.ambience}>
              <span className={styles.ambienceIcon} aria-hidden="true">
                <Sparkles size={20} />
              </span>
              <div>
                <p className="title-md">Ambiente Intimista</p>
                <p className="body-sm muted">Atendimento calmo, sem espera ou sobreposição.</p>
              </div>
            </div>
          </section>

          {/* ---------- 2. Horário ---------- */}
          <section className={styles.card} aria-labelledby="passo-horario">
            <StepHeader number={2} title={<span id="passo-horario">Horários</span>}>
              {selectedService && (
                <span className={`${styles.headerAside} ${styles.duration}`}>
                  <Clock size={13} aria-hidden="true" /> {formatDuration(selectedService.durationMin)} média
                </span>
              )}
            </StepHeader>

            {selectedDay ? (
              <>
                <p className="body-sm muted">
                  Horários dedicados para <strong>{formatDate(selectedDay.date)}</strong>:
                </p>
                <div className={styles.slots} role="group" aria-label={`Horários de ${formatDate(selectedDay.date)}`}>
                  {selectedDay.slots.map((slot) => {
                    const selected = slot.time === time;
                    const label = selected ? "Selecionado" : SLOT_LABELS[slot.status];
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        className={`${styles.slot} ${selected ? styles.selected : ""}`}
                        disabled={slot.status !== "free"}
                        aria-pressed={selected}
                        aria-label={`${slot.time}, ${label}`}
                        onClick={() => selectTime(slot.time)}
                      >
                        <span>
                          <span className={styles.slotTime}>{slot.time}</span>
                          <span className="body-sm">{PERIODS[slot.period]}</span>
                        </span>
                        <span className={styles.chip}>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="body-sm muted">Escolha uma data ao lado para ver os horários livres.</p>
            )}
            {errors.time && <p className={styles.error}>{errors.time}</p>}

            <p className={`body-sm muted ${styles.note}`}>
              <Info size={16} aria-hidden="true" />
              Chegue com 5 minutos de antecedência para desfrutar de um chá de boas-vindas.
            </p>
          </section>

          {/* ---------- 3. Dados ---------- */}
          <section className={styles.card} aria-labelledby="passo-dados" aria-live="polite">
            {booked ? (
              <div className={styles.success}>
                <CircleCheck size={40} aria-hidden="true" className={styles.successIcon} />
                <h2 id="passo-dados" className="title-lg">
                  Horário reservado, {booked.customer.name.split(" ")[0]}!
                </h2>
                <p className="body-sm muted">
                  Avise a Marina pelo WhatsApp para ela confirmar o seu atendimento.
                </p>
                <dl className={styles.summary}>
                  <div>
                    <dt>
                      <CalendarDays size={16} aria-hidden="true" /> Data &amp; Hora
                    </dt>
                    <dd>
                      {formatDate(booked.date)} às {booked.time}
                    </dd>
                  </div>
                  <div>
                    <dt>
                      <Sparkles size={16} aria-hidden="true" /> Serviço
                    </dt>
                    <dd>
                      {booked.service.name} ({formatCents(booked.service.priceCents)})
                    </dd>
                  </div>
                  <div>
                    <dt>Código</dt>
                    <dd className={styles.code}>{booked.code}</dd>
                  </div>
                </dl>
                <Button
                  href={buildWhatsAppUrl(
                    `Olá, Marina! Reservei pelo site: ${booked.service.name}, ${formatDate(booked.date)} às ${booked.time}. Código ${booked.code}.`,
                  )}
                  iconLeft={WhatsAppIcon}
                  block
                >
                  Avisar a Marina
                </Button>
                <p className={`body-sm subtle ${styles.centered}`}>
                  Guarde o código {booked.code}: ele identifica sua reserva para remarcar ou cancelar.{" "}
                  <Link to={`/remarcar?codigo=${booked.code}`} className={styles.inlineLink}>
                    Remarcar horário
                  </Link>
                </p>
                <button type="button" className={styles.textButton} onClick={startOver}>
                  Fazer outro agendamento
                </button>
              </div>
            ) : (
              <>
                <StepHeader number={3} title={<span id="passo-dados">Seus Dados</span>} />

                <div className={styles.field}>
                  <label className="label" htmlFor="agendar-nome">
                    Nome completo
                  </label>
                  <div className={styles.control}>
                    <input
                      id="agendar-nome"
                      type="text"
                      autoComplete="name"
                      placeholder="Ex: Carolina Mendonça"
                      maxLength={120}
                      value={form.name}
                      onChange={setField("name")}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "erro-nome" : undefined}
                    />
                    <User size={18} aria-hidden="true" />
                  </div>
                  {errors.name && (
                    <p id="erro-nome" className={styles.error}>
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className={styles.field}>
                  <label className="label" htmlFor="agendar-telefone">
                    WhatsApp / Telefone
                  </label>
                  <div className={styles.control}>
                    <input
                      id="agendar-telefone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      placeholder="(19) 99876-5432"
                      value={form.phone}
                      onChange={setField("phone")}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? "erro-telefone" : undefined}
                    />
                    <Phone size={18} aria-hidden="true" />
                  </div>
                  {errors.phone && (
                    <p id="erro-telefone" className={styles.error}>
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div className={styles.field}>
                  <label className="label" htmlFor="agendar-servico">
                    Procedimento desejado
                  </label>
                  <div className={styles.control}>
                    <select
                      id="agendar-servico"
                      value={form.serviceId}
                      onChange={setField("serviceId")}
                      aria-invalid={Boolean(errors.serviceId)}
                      aria-describedby={errors.serviceId ? "erro-servico" : undefined}
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} — {formatCents(s.priceCents)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={18} aria-hidden="true" />
                  </div>
                  {errors.serviceId && (
                    <p id="erro-servico" className={styles.error}>
                      {errors.serviceId}
                    </p>
                  )}
                </div>

                <dl className={styles.summary}>
                  <div>
                    <dt>
                      <CalendarDays size={16} aria-hidden="true" /> Data &amp; Hora
                    </dt>
                    <dd>{whenLabel}</dd>
                  </div>
                  <div>
                    <dt>
                      <Sparkles size={16} aria-hidden="true" /> Serviço
                    </dt>
                    <dd>{selectedService ? `${selectedService.name} (${formatCents(selectedService.priceCents)})` : "—"}</dd>
                  </div>
                </dl>

                {submitError && (
                  <p className={styles.error} role="alert">
                    {submitError}
                  </p>
                )}

                <Button type="submit" iconLeft={CalendarCheck} block disabled={submitting}>
                  {submitting ? "Reservando…" : "Confirmar Agendamento"}
                </Button>
                <p className={`body-sm subtle ${styles.centered}`}>
                  Depois de reservar, a Marina confirma o seu horário pelo WhatsApp.
                </p>
              </>
            )}
          </section>
        </form>
      )}

      <section className="container">
        <div className={styles.payment}>
          <span className={styles.paymentIcon} aria-hidden="true">
            <LockOpen size={18} />
          </span>
          <div>
            <p className="title-md">Sem necessidade de pagamento adiantado</p>
            <p className="body-sm muted">
              O valor é pago presencialmente no dia do seu atendimento via PIX, Cartão ou Dinheiro.
            </p>
          </div>
          <span className={`label ${styles.policy}`}>Cancelamentos com 24h de antecedência</span>
        </div>
      </section>

      <section className={`container section ${styles.extras}`}>
        <figure className={styles.photo}>
          <img src={photoSpace} alt="Mãos com unhas em tom nude" loading="lazy" decoding="async" />
          <figcaption>
            <span className="label">Atendimento exclusivo</span>
            <span className="title-lg">
              {site.address.district}, {site.address.city}
            </span>
          </figcaption>
        </figure>
        <figure className={styles.photo}>
          <img src={photoTechnique} alt="Unhas alongadas com acabamento natural" loading="lazy" decoding="async" />
          <figcaption>
            <span className="label">Durabilidade &amp; naturalidade</span>
            <span className="title-lg">Técnica em Fibra de Vidro</span>
          </figcaption>
        </figure>
        <div className={styles.doubt}>
          <span className={styles.doubtIcon} aria-hidden="true">
            <CircleHelp size={20} />
          </span>
          <h2 className="title-lg">Dúvidas sobre o procedimento ideal?</h2>
          <p className="body-sm muted">
            A nail designer {site.name} avalia a saúde da sua lâmina ungueal presencialmente antes de iniciar qualquer
            aplicação.
          </p>
          <a className={styles.doubtLink} href={buildWhatsAppUrl(messages.doubt)} target="_blank" rel="noopener noreferrer">
            Falar pelo WhatsApp <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
