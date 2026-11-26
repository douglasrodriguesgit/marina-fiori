import Badge from "../ui/Badge";
import styles from "./PageHero.module.css";

/**
 * Cabeçalho padrão das páginas internas.
 * align: center (galerias) | left (páginas de ação, aceita `aside` à direita)
 */
export default function PageHero({ badge, title, lead, align = "center", aside }) {
  return (
    <section className={`container ${styles.hero} ${styles[align]}`}>
      <div className={styles.text}>
        {badge && <Badge dot>{badge}</Badge>}
        <h1 className="display">{title}</h1>
        {lead && <p className={`body-lg muted ${styles.lead}`}>{lead}</p>}
      </div>
      {aside && <div className={styles.aside}>{aside}</div>}
    </section>
  );
}
