import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock3, Hourglass, RefreshCw } from "lucide-react";
import { adminApi } from "../../lib/api";
import { addDaysTo, formatDateLong, todayInAtelier, weekdayLong } from "../../lib/booking";
import AppointmentItem from "./AppointmentItem";
import BlockedDates from "./BlockedDates";
import styles from "./Admin.module.css";

// Busca uma janela só (7 dias para trás, 30 para a frente) e filtra aqui na tela.
const PAST_DAYS = 7;
const FUTURE_DAYS = 30;

const RANGES = [
  { id: "today", label: "Hoje" },
  { id: "tomorrow", label: "Amanhã" },
  { id: "week", label: "Próximos 7 dias" },
  { id: "month", label: "Próximos 30 dias" },
  { id: "past", label: "Últimos 7 dias" },
];

const STATUS_FILTERS = [
  { id: "active", label: "Em aberto", match: (s) => s === "pending" || s === "confirmed" },
  { id: "pending", label: "Aguardando", match: (s) => s === "pending" },
  { id: "confirmed", label: "Confirmados", match: (s) => s === "confirmed" },
  { id: "done", label: "Atendidos", match: (s) => s === "done" },
  { id: "no_show", label: "Faltas", match: (s) => s === "no_show" },
  { id: "cancelled", label: "Cancelados", match: (s) => s === "cancelled" },
  { id: "all", label: "Todos", match: () => true },
];

const isActive = (s) => s === "pending" || s === "confirmed";

function rangeBounds(id, today) {
  switch (id) {
    case "today":
      return [today, today];
    case "tomorrow":
      return [addDaysTo(today, 1), addDaysTo(today, 1)];
    case "week":
      return [today, addDaysTo(today, 6)];
    case "past":
      return [addDaysTo(today, -PAST_DAYS), addDaysTo(today, -1)];
    default:
      return [today, addDaysTo(today, FUTURE_DAYS - 1)];
  }
}

export default function Dashboard({ token, onUnauthorized }) {
  const [today, setToday] = useState(todayInAtelier);
  const [appointments, setAppointments] = useState([]);
  const [load, setLoad] = useState("loading"); // loading | ready | error
  const [loadError, setLoadError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [range, setRange] = useState("today");
  const [statusFilter, setStatusFilter] = useState("active");
  const [busyId, setBusyId] = useState(null);
  const [flash, setFlash] = useState(null); // { type: "ok" | "error", text }

  const handleError = useCallback(
    (err) => {
      if (err.status === 401 || err.status === 503) onUnauthorized();
      return err.message;
    },
    [onUnauthorized],
  );

  const fetchAppointments = useCallback(
    async (signal) => {
      const now = todayInAtelier();
      setToday(now);
      const list = await adminApi.listAppointments(
        token,
        { from: addDaysTo(now, -PAST_DAYS), to: addDaysTo(now, FUTURE_DAYS - 1) },
        signal,
      );
      setAppointments(list);
    },
    [token],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchAppointments(controller.signal)
      .then(() => setLoad("ready"))
      .catch((err) => {
        if (err.name === "AbortError") return;
        setLoadError(handleError(err));
        setLoad("error");
      });
    return () => controller.abort();
  }, [fetchAppointments, handleError]);

  // Mensagem de retorno some sozinha
  useEffect(() => {
    if (!flash) return undefined;
    const timer = setTimeout(() => setFlash(null), 5000);
    return () => clearTimeout(timer);
  }, [flash]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await fetchAppointments();
      setLoad("ready");
    } catch (err) {
      setFlash({ type: "error", text: handleError(err) });
    } finally {
      setRefreshing(false);
    }
  };

  const changeStatus = async (appointment, status, successText) => {
    setBusyId(appointment.id);
    try {
      const updated = await adminApi.setStatus(token, appointment.id, status);
      setAppointments((list) => list.map((a) => (a.id === updated.id ? updated : a)));
      setFlash({ type: "ok", text: successText });
    } catch (err) {
      setFlash({ type: "error", text: handleError(err) });
    } finally {
      setBusyId(null);
    }
  };

  // ---------- Números do topo ----------
  const stats = useMemo(() => {
    const weekEnd = addDaysTo(today, 6);
    return {
      today: appointments.filter((a) => a.date === today && isActive(a.status)).length,
      pending: appointments.filter((a) => a.date >= today && a.status === "pending").length,
      week: appointments.filter((a) => a.date >= today && a.date <= weekEnd && isActive(a.status)).length,
    };
  }, [appointments, today]);

  // ---------- Lista filtrada e agrupada por dia ----------
  const [from, to] = rangeBounds(range, today);
  const inRange = useMemo(() => appointments.filter((a) => a.date >= from && a.date <= to), [appointments, from, to]);
  const counts = useMemo(
    () => Object.fromEntries(STATUS_FILTERS.map((f) => [f.id, inRange.filter((a) => f.match(a.status)).length])),
    [inRange],
  );
  const groups = useMemo(() => {
    const filter = STATUS_FILTERS.find((f) => f.id === statusFilter);
    const visible = inRange.filter((a) => filter.match(a.status));
    if (range === "past") visible.reverse(); // passado: mais recente primeiro
    const byDate = new Map();
    for (const a of visible) {
      if (!byDate.has(a.date)) byDate.set(a.date, []);
      byDate.get(a.date).push(a);
    }
    return [...byDate.entries()];
  }, [inRange, statusFilter, range]);

  const dayLabel = (date) => {
    if (date === today) return "Hoje";
    if (date === addDaysTo(today, 1)) return "Amanhã";
    if (date === addDaysTo(today, -1)) return "Ontem";
    return weekdayLong(date);
  };

  if (load === "loading") {
    return (
      <section className="container">
        <p className={styles.state} aria-busy="true">
          Carregando a agenda…
        </p>
      </section>
    );
  }

  if (load === "error") {
    return (
      <section className="container">
        <div className={styles.state} role="alert">
          <h1 className="title-lg">Não foi possível carregar a agenda</h1>
          <p className="body-sm muted">{loadError}</p>
          <button type="button" className={styles.textButton} onClick={refresh}>
            Tentar de novo
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className={`container ${styles.dashboard}`}>
      <header className={styles.dashHeader}>
        <div>
          <p className="label subtle">{weekdayLong(today)}</p>
          <h1 className="headline-md">{formatDateLong(today)}</h1>
        </div>
        <button type="button" className={styles.refresh} onClick={refresh} disabled={refreshing}>
          <RefreshCw size={16} aria-hidden="true" className={refreshing ? styles.spin : ""} />
          {refreshing ? "Atualizando…" : "Atualizar"}
        </button>
      </header>

      <section className={styles.stats} aria-label="Resumo">
        <button type="button" className={styles.stat} onClick={() => { setRange("today"); setStatusFilter("active"); }}>
          <CalendarDays size={20} aria-hidden="true" />
          <span className={styles.statValue}>{stats.today}</span>
          <span className="body-sm muted">{stats.today === 1 ? "atendimento hoje" : "atendimentos hoje"}</span>
        </button>
        <button
          type="button"
          className={`${styles.stat} ${stats.pending > 0 ? styles.statAlert : ""}`}
          onClick={() => { setRange("month"); setStatusFilter("pending"); }}
        >
          <Hourglass size={20} aria-hidden="true" />
          <span className={styles.statValue}>{stats.pending}</span>
          <span className="body-sm muted">aguardando confirmação</span>
        </button>
        <button type="button" className={styles.stat} onClick={() => { setRange("week"); setStatusFilter("active"); }}>
          <Clock3 size={20} aria-hidden="true" />
          <span className={styles.statValue}>{stats.week}</span>
          <span className="body-sm muted">nos próximos 7 dias</span>
        </button>
      </section>

      {flash && (
        <p className={`${styles.flash} ${flash.type === "error" ? styles.flashError : ""}`} role={flash.type === "error" ? "alert" : "status"}>
          {flash.text}
        </p>
      )}

      <section className={styles.agenda} aria-labelledby="titulo-agenda">
        <h2 id="titulo-agenda" className="sr-only">
          Agendamentos
        </h2>
        <div className={styles.filters}>
          <div className={styles.chips} role="group" aria-label="Período">
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`${styles.chip} ${range === r.id ? styles.chipOn : ""}`}
                aria-pressed={range === r.id}
                onClick={() => setRange(r.id)}
              >
                {r.label}
              </button>
            ))}
          </div>
          <div className={styles.chips} role="group" aria-label="Situação">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`${styles.chip} ${styles.chipSoft} ${statusFilter === f.id ? styles.chipOn : ""}`}
                aria-pressed={statusFilter === f.id}
                onClick={() => setStatusFilter(f.id)}
              >
                {f.label} <span className={styles.chipCount}>{counts[f.id]}</span>
              </button>
            ))}
          </div>
        </div>

        {groups.length === 0 ? (
          <p className={styles.empty}>Nenhum agendamento neste período com esse filtro.</p>
        ) : (
          groups.map(([date, items]) => (
            <section key={date} className={styles.day} aria-label={`${dayLabel(date)}, ${formatDateLong(date)}`}>
              <h3 className={styles.dayHeading}>
                <span>{dayLabel(date)}</span>
                <span className="body-sm subtle">{formatDateLong(date)}</span>
                <span className={styles.dayCount}>{items.length}</span>
              </h3>
              <ul className={styles.list}>
                {items.map((a) => (
                  <AppointmentItem
                    key={a.id}
                    appointment={a}
                    today={today}
                    busy={busyId === a.id}
                    onStatus={changeStatus}
                  />
                ))}
              </ul>
            </section>
          ))
        )}
      </section>

      <BlockedDates token={token} today={today} onError={handleError} onFlash={setFlash} />
    </div>
  );
}
