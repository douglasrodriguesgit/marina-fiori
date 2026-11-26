import Stat from "../ui/Stat";
import styles from "./StatsBand.module.css";

export default function StatsBand({ items }) {
  return (
    <section className={`section section-tint ${styles.band}`} aria-label="Destaques">
      <div className={`container ${styles.grid}`}>
        {items.map((item) => (
          <Stat key={item.label} {...item} />
        ))}
      </div>
    </section>
  );
}
