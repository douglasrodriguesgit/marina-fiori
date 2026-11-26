import { Link } from "react-router-dom";
import { site } from "../../data/site";
import styles from "./Logo.module.css";

/** tone: dark (header) | light (footer) */
export default function Logo({ tone = "dark", withTagline = true, onClick }) {
  return (
    <Link to="/" className={`${styles.logo} ${styles[tone]}`} aria-label={`${site.name}, página inicial`} onClick={onClick}>
      <span className={styles.name}>{site.name}</span>
      {withTagline && <span className={styles.tagline}>{site.tagline}</span>}
    </Link>
  );
}
