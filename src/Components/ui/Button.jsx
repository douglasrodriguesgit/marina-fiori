import { Link } from "react-router-dom";
import styles from "./Button.module.css";

/**
 * variant: primary | secondary | ghost | light
 * size: md | sm
 * to → Link interno · href → link externo (abre em nova aba) · sem ambos → <button>
 */
export default function Button({
  variant = "primary",
  size = "md",
  to,
  href,
  icon: Icon,
  iconLeft: IconLeft,
  block = false,
  className = "",
  children,
  ...rest
}) {
  const cls = [styles.button, styles[variant], styles[size], block ? styles.block : "", className]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {IconLeft && <IconLeft size={size === "sm" ? 16 : 18} aria-hidden="true" />}
      <span>{children}</span>
      {Icon && <Icon size={size === "sm" ? 16 : 18} aria-hidden="true" />}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={cls} {...rest}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer" {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" className={cls} {...rest}>
      {content}
    </button>
  );
}
