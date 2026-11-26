import styles from "./IconButton.module.css";

/** variant: light (fundo branco) | tonal (fundo recuado) */
export default function IconButton({ icon: Icon, label, variant = "tonal", href, className = "", ...rest }) {
  const cls = `${styles.button} ${styles[variant]} ${className}`;
  if (href) {
    return (
      <a href={href} className={cls} aria-label={label} target="_blank" rel="noopener noreferrer" {...rest}>
        <Icon size={18} aria-hidden="true" />
      </a>
    );
  }
  return (
    <button type="button" className={cls} aria-label={label} {...rest}>
      <Icon size={18} aria-hidden="true" />
    </button>
  );
}
