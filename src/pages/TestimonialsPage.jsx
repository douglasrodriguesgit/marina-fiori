import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard } from "swiper/modules";
import { ArrowLeft, ArrowRight, CalendarDays, Heart } from "lucide-react";
import "swiper/css";
import PageHero from "../Components/sections/PageHero";
import TestimonialCard from "../Components/sections/TestimonialCard";
import CtaBanner from "../Components/sections/CtaBanner";
import ImageTiles from "../Components/sections/ImageTiles";
import Button from "../Components/ui/Button";
import IconButton from "../Components/ui/IconButton";
import useDocumentMeta from "../lib/useDocumentMeta";
import { buildWhatsAppUrl, messages } from "../lib/whatsapp";
import { testimonials } from "../data/testimonials";
import { portfolio } from "../data/portfolio";
import { site } from "../data/site";
import styles from "./TestimonialsPage.module.css";

const pad = (n) => String(n).padStart(2, "0");

export default function TestimonialsPage() {
  useDocumentMeta({ title: "Depoimentos", description: `Depoimentos de clientes de ${site.name}, ${site.role} em ${site.city}.` });
  const [swiper, setSwiper] = useState(null);
  const [state, setState] = useState({ index: 0, isBeginning: true, isEnd: false, pages: 1 });

  const sync = (s) => {
    const perView = typeof s.params.slidesPerView === "number" ? s.params.slidesPerView : 1;
    const pages = Math.max(1, Math.ceil(testimonials.length / Math.floor(perView)));
    const index = Math.min(pages - 1, Math.round(s.activeIndex / Math.floor(perView)));
    setState({ index: s.isEnd ? pages - 1 : index, isBeginning: s.isBeginning, isEnd: s.isEnd, pages });
  };

  return (
    <>
      <PageHero
        badge="Avaliações reais"
        title={
          <>
            Depoimentos de <em className="accent">nossas clientes</em>
          </>
        }
        lead={`O carinho e a satisfação de quem confia na saúde e na beleza de suas unhas com a ${site.name}.`}
      />

      <section className="container" aria-label="Depoimentos">
        <Swiper
          modules={[Keyboard, A11y]}
          onSwiper={(s) => {
            setSwiper(s);
            sync(s);
          }}
          onSlideChange={sync}
          onBreakpoint={sync}
          keyboard={{ enabled: true }}
          spaceBetween={24}
          slidesPerView={1.1}
          slidesPerGroup={1}
          breakpoints={{
            600: { slidesPerView: 2, slidesPerGroup: 2 },
            1024: { slidesPerView: 3, slidesPerGroup: 3 },
          }}
          className={styles.slider}
        >
          {testimonials.map((t) => (
            <SwiperSlide key={t.id} className={styles.slide}>
              <TestimonialCard testimonial={t} />
            </SwiperSlide>
          ))}
        </Swiper>

        <div className={styles.controls}>
          <IconButton icon={ArrowLeft} label="Depoimentos anteriores" onClick={() => swiper?.slidePrev()} disabled={state.isBeginning} />
          <span className={`body-sm subtle ${styles.counter}`} aria-live="polite">
            {pad(state.index + 1)} / {pad(state.pages)}
          </span>
          <IconButton icon={ArrowRight} label="Próximos depoimentos" onClick={() => swiper?.slideNext()} disabled={state.isEnd} />
        </div>
      </section>

      <div className="container section">
        <CtaBanner
          icon={Heart}
          title="Faça parte dessas histórias"
          text="Cada atendimento é pensado para que você saia com unhas bonitas, saudáveis e a sua cara."
          actions={
            <Button href={buildWhatsAppUrl(messages.booking)} icon={CalendarDays}>
              Agende seu horário também
            </Button>
          }
        />
      </div>

      <section className={`container ${styles.tiles}`} aria-label="Alguns trabalhos">
        <ImageTiles items={portfolio.slice(0, 4)} to="/portfolio" />
      </section>
    </>
  );
}
