import styles from "./FeatureItem.module.css";

/** tone: sage | rose | gold · surface: card (fundo recuado) | tint (fundo na cor do tom) | plain */
export default function FeatureItem({ icon: Icon, title, children, tone = "sage", surface = "card" }) {
  return (
    <div className={`${styles.item} ${styles[surface]}`} data-tone={tone}>
      <span className={`${styles.icon} ${styles[tone]}`} aria-hidden="true">
        <Icon size={20} strokeWidth={1.6} />
      </span>
      <div>
        <h3 className="title-md">{title}</h3>
        <p className={`body-sm muted ${styles.text}`}>{children}</p>
      </div>
    </div>
  );
}
