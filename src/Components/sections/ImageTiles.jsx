import { Link } from "react-router-dom";
import styles from "./ImageTiles.module.css";

/** Mosaico de fotos 4:5 com legenda opcional. */
export default function ImageTiles({ items, to }) {
  return (
    <ul className={styles.grid}>
      {items.map((item) => {
        const content = (
          <>
            <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
            {item.label && <span className={`eyebrow ${styles.label}`}>{item.label}</span>}
          </>
        );
        return (
          <li key={item.id} className={styles.tile}>
            {to ? (
              <Link to={to} className={styles.link}>
                {content}
              </Link>
            ) : (
              content
            )}
          </li>
        );
      })}
    </ul>
  );
}
