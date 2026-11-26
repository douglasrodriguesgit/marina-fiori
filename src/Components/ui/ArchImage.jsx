import styles from "./ArchImage.module.css";

/** Moldura "Atelier Arch": topo em arco, base levemente arredondada. */
export default function ArchImage({ src, alt, frame = true, priority = false, className = "", children }) {
  return (
    <div className={`${styles.wrap} ${frame ? styles.framed : ""} ${className}`}>
      <img
        className={styles.img}
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchpriority={priority ? "high" : undefined}
        decoding="async"
      />
      {children}
    </div>
  );
}
