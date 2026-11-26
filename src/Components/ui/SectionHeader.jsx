import styles from "./SectionHeader.module.css";

/**
 * title: string ou nó (use <em className="accent"> para o trecho em itálico)
 * align: left | center · size: headline | display
 */
export default function SectionHeader({ eyebrow, title, lead, align = "left", size = "headline", as: Tag = "h2" }) {
  return (
    <header className={`${styles.header} ${styles[align]}`}>
      {eyebrow && <p className={`eyebrow ${styles.eyebrow}`}>{eyebrow}</p>}
      <Tag className={size}>{title}</Tag>
      {lead && <p className={`body-lg muted ${styles.lead}`}>{lead}</p>}
    </header>
  );
}
