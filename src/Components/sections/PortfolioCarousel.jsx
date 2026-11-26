import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard, Thumbs } from "swiper/modules";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "swiper/css";
import "swiper/css/thumbs";
import Badge from "../ui/Badge";
import IconButton from "../ui/IconButton";
import styles from "./PortfolioCarousel.module.css";

const pad = (n) => String(n).padStart(2, "0");

export default function PortfolioCarousel({ items }) {
  const [main, setMain] = useState(null);
  const [thumbs, setThumbs] = useState(null);
  const [index, setIndex] = useState(0);
  const total = items.length;

  return (
    <div className={styles.wrap}>
      <div className={styles.stage}>
        <Swiper
          modules={[Thumbs, Keyboard, A11y]}
          onSwiper={setMain}
          onSlideChange={(s) => setIndex(s.activeIndex)}
          thumbs={{ swiper: thumbs && !thumbs.destroyed ? thumbs : null }}
          keyboard={{ enabled: true }}
          a11y={{ prevSlideMessage: "Foto anterior", nextSlideMessage: "Próxima foto", slideLabelMessage: "Foto {{index}} de {{slidesLength}}" }}
          spaceBetween={16}
          className={styles.main}
        >
          {items.map((item, i) => (
            <SwiperSlide key={item.id} className={styles.slide}>
              <img src={item.src} alt={item.alt} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
              {(item.title || item.tags.length > 0) && (
                <div className={styles.caption}>
                  {item.tags.length > 0 && (
                    <div className={styles.tags}>
                      {item.tags.map((t) => (
                        <Badge key={t} variant="glass">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  )}
                  {item.title && <h2 className={styles.title}>{item.title}</h2>}
                </div>
              )}
            </SwiperSlide>
          ))}
        </Swiper>

        <span className={styles.counter} aria-live="polite">
          {pad(index + 1)} <span>/ {pad(total)}</span>
        </span>
        <IconButton
          icon={ChevronLeft}
          label="Foto anterior"
          variant="light"
          className={`${styles.nav} ${styles.prev}`}
          onClick={() => main?.slidePrev()}
          disabled={index === 0}
        />
        <IconButton
          icon={ChevronRight}
          label="Próxima foto"
          variant="light"
          className={`${styles.nav} ${styles.next}`}
          onClick={() => main?.slideNext()}
          disabled={index === total - 1}
        />
      </div>

      <div className={styles.footer}>
        <Swiper
          modules={[Thumbs]}
          onSwiper={setThumbs}
          watchSlidesProgress
          slidesPerView="auto"
          spaceBetween={10}
          className={styles.thumbs}
        >
          {items.map((item, i) => (
            <SwiperSlide key={item.id} className={styles.thumb}>
              <img src={item.thumb} alt="" aria-hidden="true" loading="lazy" decoding="async" />
              <span className="sr-only">Ver foto {i + 1}</span>
            </SwiperSlide>
          ))}
        </Swiper>
        <div className={styles.progress} aria-hidden="true">
          <span style={{ width: `${((index + 1) / total) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
