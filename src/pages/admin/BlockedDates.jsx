import { useEffect, useState } from "react";
import { CalendarOff, Plus, Trash2 } from "lucide-react";
import { adminApi } from "../../lib/api";
import { formatDate } from "../../lib/booking";
import styles from "./Admin.module.css";

/** Folgas, feriados e férias: o dia some da agenda do site. */
export default function BlockedDates({ token, today, onError, onFlash }) {
  const [items, setItems] = useState([]);
  const [load, setLoad] = useState("loading");
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    adminApi
      .listBlockedDates(token, controller.signal)
      .then((list) => {
        setItems(list);
        setLoad("ready");
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        onError(err);
        setLoad("error");
      });
    return () => controller.abort();
  }, [token, onError]);

  const add = async (event) => {
    event.preventDefault();
    if (!date) {
      onFlash({ type: "error", text: "Escolha a data que ficará fechada." });
      return;
    }
    setSaving(true);
    try {
      const saved = await adminApi.blockDate(token, date, reason.trim());
      setItems((list) => [...list.filter((i) => i.date !== saved.date), saved].sort((x, y) => x.date.localeCompare(y.date)));
      setDate("");
      setReason("");
      onFlash({ type: "ok", text: `${formatDate(saved.date)} bloqueado. Agendamentos já feitos nesse dia continuam na lista.` });
    } catch (err) {
      onFlash({ type: "error", text: onError(err) });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Liberar ${formatDate(item.date)} para agendamentos de novo?`)) return;
    setRemoving(item.date);
    try {
      await adminApi.unblockDate(token, item.date);
      setItems((list) => list.filter((i) => i.date !== item.date));
      onFlash({ type: "ok", text: `${formatDate(item.date)} liberado para agendamentos.` });
    } catch (err) {
      onFlash({ type: "error", text: onError(err) });
    } finally {
      setRemoving("");
    }
  };

  return (
    <section className={styles.blocked} aria-labelledby="titulo-bloqueios">
      <header className={styles.sectionHeader}>
        <CalendarOff size={20} aria-hidden="true" />
        <div>
          <h2 id="titulo-bloqueios" className="title-lg">
            Dias sem atendimento
          </h2>
          <p className="body-sm muted">Folgas, feriados e férias. O dia fica fechado na agenda do site.</p>
        </div>
      </header>

      <form className={styles.blockForm} onSubmit={add} noValidate>
        <label className={styles.field}>
          <span className="label">Data</span>
          <span className={styles.control}>
            <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
          </span>
        </label>
        <label className={`${styles.field} ${styles.grow}`}>
          <span className="label">Motivo (opcional)</span>
          <span className={styles.control}>
            <input type="text" maxLength={160} placeholder="Ex: Natal, férias, curso" value={reason} onChange={(e) => setReason(e.target.value)} />
          </span>
        </label>
        <button type="submit" className={styles.actionPrimary} disabled={saving}>
          <Plus size={16} aria-hidden="true" /> {saving ? "Salvando…" : "Bloquear dia"}
        </button>
      </form>

      {load === "loading" && <p className="body-sm subtle">Carregando…</p>}
      {load === "error" && <p className={styles.error}>Não foi possível carregar os dias bloqueados.</p>}
      {load === "ready" &&
        (items.length === 0 ? (
          <p className="body-sm subtle">Nenhum dia bloqueado daqui para a frente.</p>
        ) : (
          <ul className={styles.blockedList}>
            {items.map((item) => (
              <li key={item.date}>
                <span>
                  <strong>{formatDate(item.date)}</strong>
                  {item.reason && <span className="body-sm muted"> · {item.reason}</span>}
                </span>
                <button
                  type="button"
                  className={styles.iconAction}
                  onClick={() => remove(item)}
                  disabled={removing === item.date}
                  aria-label={`Liberar ${formatDate(item.date)}`}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ))}
    </section>
  );
}
