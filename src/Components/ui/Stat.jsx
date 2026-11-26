import styles from "./Stat.module.css";

export default function Stat({ value, prefix, suffix, label, size = "lg" }) {
  return (
    <div className={`${styles.stat} ${styles[size]}`}>
      <p className={styles.value}>
        {prefix && <span className={styles.prefix}>{prefix}</span>}
        {value}
        {suffix && <span className={styles.suffix}>{suffix}</span>}
      </p>
      <p className={`eyebrow ${styles.label}`}>{label}</p>
    </div>
  );
}
