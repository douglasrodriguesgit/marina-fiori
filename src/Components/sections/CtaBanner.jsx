import styles from "./CtaBanner.module.css";

/**
 * Bloco de fechamento de página.
 * variant: light (faixa recuada) | card (cartão branco centralizado) | dark (sage)
 * icon: ícone opcional em círculo (usado na variante light)
 */
export default function CtaBanner({ variant = "light", eyebrow, title, text, icon: Icon, actions, note }) {
  return (
    <section className={`${styles.banner} ${styles[variant]}`}>
      <div className={styles.body}>
        {Icon && (
          <span className={styles.icon} aria-hidden="true">
            <Icon size={22} strokeWidth={1.6} />
          </span>
        )}
        <div className={styles.copy}>
          {eyebrow && <p className={`eyebrow ${styles.eyebrow}`}>{eyebrow}</p>}
          <h2 className={`headline ${styles.title}`}>{title}</h2>
          {text && <p className={`body ${styles.text}`}>{text}</p>}
        </div>
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
      {note && <p className={`body-sm ${styles.note}`}>{note}</p>}
    </section>
  );
}
