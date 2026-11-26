import { ArrowRight, CalendarDays, Clock } from "lucide-react";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { formatPrice } from "../../data/services";
import { buildWhatsAppUrl, messages } from "../../lib/whatsapp";
import styles from "./ServiceCard.module.css";

export default function ServiceCard({ service }) {
  const { name, category, badgeVariant, duration, price, description, featured } = service;

  return (
    <article className={`${styles.card} ${featured ? styles.featured : ""}`}>
      <div className={styles.info}>
        <div className={styles.meta}>
          <Badge variant={badgeVariant}>{category}</Badge>
          {duration && (
            <span className={`body-sm subtle ${styles.duration}`}>
              <Clock size={14} aria-hidden="true" /> {duration}
            </span>
          )}
        </div>
        <h2 className={`headline-md ${styles.name}`}>{name}</h2>
        <p className="body muted">{description}</p>
      </div>

      <div className={styles.side}>
        <div className={styles.price}>
          <span className="label subtle">Valor</span>
          <span className={styles.amount}>{formatPrice(price)}</span>
        </div>
        <Button
          href={buildWhatsAppUrl(messages.service(name))}
          variant={featured ? "primary" : "secondary"}
          size="sm"
          icon={featured ? ArrowRight : CalendarDays}
        >
          Agendar este
        </Button>
      </div>
    </article>
  );
}
