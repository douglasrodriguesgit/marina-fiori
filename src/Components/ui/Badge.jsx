import styles from "./Badge.module.css";

/** variant: neutral | primary | rose | gold | glass */
export default function Badge({ variant = "neutral", dot = false, icon: Icon, className = "", children }) {
  return (
    <span className={`${styles.badge} ${styles[variant]} ${className}`}>
      {dot && <span className={styles.dot} aria-hidden="true" />}
      {Icon && <Icon size={12} aria-hidden="true" />}
      {children}
    </span>
  );
}
