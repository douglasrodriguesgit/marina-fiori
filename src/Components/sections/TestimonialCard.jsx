import { BadgeCheck, Quote } from "lucide-react";
import styles from "./TestimonialCard.module.css";

export default function TestimonialCard({ testimonial }) {
  const { name, photo, quote, service, since } = testimonial;
  return (
    <figure className={styles.card}>
      <div className={styles.avatar}>
        <img src={photo} alt={`Foto de ${name}`} width="72" height="72" loading="lazy" decoding="async" />
        <span className={styles.check} aria-hidden="true">
          <BadgeCheck size={14} />
        </span>
      </div>
      <figcaption className={styles.who}>
        <span className="title-md">{name}</span>
        {service && <span className={`label subtle ${styles.service}`}>Cliente fiel • {service}</span>}
      </figcaption>
      <blockquote className={styles.quote}>
        <Quote size={22} className={styles.mark} aria-hidden="true" />
        {quote}
      </blockquote>
      {since && <p className={`label subtle ${styles.footer}`}>{since}</p>}
    </figure>
  );
}
