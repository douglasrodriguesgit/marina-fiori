import { Ban, CalendarX2, Check, CheckCheck, RotateCcw, StickyNote, UserX } from "lucide-react";
import { WhatsAppIcon } from "../../Components/ui/SocialIcons";
import { formatCents, formatDate, formatDuration, maskPhone } from "../../lib/booking";
import styles from "./Admin.module.css";

const STATUS = {
  pending: { label: "Aguardando", tone: "pending" },
  confirmed: { label: "Confirmado", tone: "confirmed" },
  done: { label: "Atendido", tone: "done" },
  no_show: { label: "Faltou", tone: "noShow" },
  cancelled: { label: "Cancelado", tone: "cancelled" },
};

/** Link de WhatsApp para a cliente, com mensagem pronta conforme a situação. */
function whatsappToCustomer(a) {
  const first = a.customer.name.split(" ")[0];
  const when = `${formatDate(a.date)} às ${a.time}`;
  const text =
    a.status === "pending"
      ? `Olá, ${first}! Aqui é a Marina. Confirmando seu horário: ${a.service.name}, ${when}. Posso confirmar?`
      : `Olá, ${first}! Aqui é a Marina, sobre seu horário de ${a.service.name} (${when}).`;
  return `https://wa.me/55${a.customer.phone}?text=${encodeURIComponent(text)}`;
}

export default function AppointmentItem({ appointment: a, today, busy, onStatus }) {
  const status = STATUS[a.status];
  const isPast = a.date < today;
  const happened = a.date <= today; // hoje ou antes: já dá para marcar atendido/falta

  const confirmCancel = () => {
    if (window.confirm(`Cancelar o horário de ${a.customer.name} (${formatDate(a.date)} às ${a.time})? O horário volta a ficar livre no site.`)) {
      onStatus(a, "cancelled", "Agendamento cancelado. O horário voltou a ficar livre.");
    }
  };

  return (
    <li className={`${styles.item} ${a.status === "cancelled" ? styles.itemMuted : ""}`}>
      <div className={styles.itemTime}>
        <span className={styles.time}>{a.time}</span>
        <span className="body-sm subtle">{formatDuration(a.durationMin)}</span>
      </div>

      <div className={styles.itemBody}>
        <div className={styles.itemTop}>
          <p className={styles.customer}>{a.customer.name}</p>
          <span className={`${styles.badge} ${styles[status.tone]}`}>{status.label}</span>
        </div>
        <p className="body-sm muted">
          {a.service.name} · {formatCents(a.service.priceCents)} · código <span className={styles.code}>{a.code}</span>
        </p>
        <a className={styles.phone} href={whatsappToCustomer(a)} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon size={15} /> {maskPhone(a.customer.phone)}
        </a>
        {a.notes && (
          <p className={styles.notes}>
            <StickyNote size={14} aria-hidden="true" /> {a.notes}
          </p>
        )}

        <div className={styles.actions}>
          {a.status === "pending" && !isPast && (
            <button type="button" className={styles.actionPrimary} disabled={busy} onClick={() => onStatus(a, "confirmed", `Horário de ${a.customer.name} confirmado.`)}>
              <Check size={15} aria-hidden="true" /> Confirmar
            </button>
          )}
          {isActiveStatus(a.status) && happened && (
            <>
              <button type="button" className={styles.action} disabled={busy} onClick={() => onStatus(a, "done", "Marcado como atendido.")}>
                <CheckCheck size={15} aria-hidden="true" /> Atendido
              </button>
              <button type="button" className={styles.action} disabled={busy} onClick={() => onStatus(a, "no_show", "Marcado como falta.")}>
                <UserX size={15} aria-hidden="true" /> Faltou
              </button>
            </>
          )}
          {isActiveStatus(a.status) && !isPast && (
            <button type="button" className={`${styles.action} ${styles.actionDanger}`} disabled={busy} onClick={confirmCancel}>
              <Ban size={15} aria-hidden="true" /> Cancelar
            </button>
          )}
          {(a.status === "done" || a.status === "no_show") && (
            <button type="button" className={styles.action} disabled={busy} onClick={() => onStatus(a, "confirmed", "Situação desfeita: voltou para confirmado.")}>
              <RotateCcw size={15} aria-hidden="true" /> Desfazer
            </button>
          )}
          {a.status === "cancelled" && !isPast && (
            <button type="button" className={styles.action} disabled={busy} onClick={() => onStatus(a, "pending", "Agendamento reativado.")}>
              <CalendarX2 size={15} aria-hidden="true" /> Reativar
            </button>
          )}
          {busy && <span className="body-sm subtle">Salvando…</span>}
        </div>
      </div>
    </li>
  );
}

function isActiveStatus(s) {
  return s === "pending" || s === "confirmed";
}
