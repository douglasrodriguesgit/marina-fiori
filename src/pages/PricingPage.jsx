import { ArrowRight, CalendarDays, Sparkles } from "lucide-react";
import PageHero from "../Components/sections/PageHero";
import ServiceCard from "../Components/sections/ServiceCard";
import CtaBanner from "../Components/sections/CtaBanner";
import Button from "../Components/ui/Button";
import { WhatsAppIcon } from "../Components/ui/SocialIcons";
import useDocumentMeta from "../lib/useDocumentMeta";
import { buildWhatsAppUrl, messages } from "../lib/whatsapp";
import { services } from "../data/services";
import { site } from "../data/site";
import sideImg from "../Assets/images/portfolio/trabalho-7.webp";
import styles from "./PricingPage.module.css";

export default function PricingPage() {
  useDocumentMeta({ title: "Preços e serviços", description: `Valores dos serviços de ${site.name}, ${site.role} em ${site.city}.` });

  return (
    <>
      <PageHero
        align="left"
        badge="Tabela de investimento"
        title={
          <>
            Preços e <em className="accent">Serviços</em>
          </>
        }
        lead="Conheça os procedimentos e valores. Cada aplicação é feita sob medida, respeitando a saúde da sua unha natural."
        aside={
          <a className={styles.trust} href={buildWhatsAppUrl(messages.doubt)} target="_blank" rel="noopener noreferrer">
            <span className={styles.trustIcon} aria-hidden="true">
              <WhatsAppIcon size={18} />
            </span>
            <span>
              <span className="title-md">Ficou com dúvida?</span>
              <span className="body-sm subtle">Respondo pelo WhatsApp</span>
            </span>
          </a>
        }
      />

      <section className={`container ${styles.layout}`}>
        <aside className={styles.side}>
          <figure className={styles.photo}>
            <img src={sideImg} alt="Mãos com unhas nude rosadas e alianças" loading="lazy" decoding="async" />
            <figcaption>
              <span className="eyebrow">Atenção a cada detalhe</span>
              <span className={styles.photoTitle}>Cuidado que respeita a saúde da sua unha natural.</span>
            </figcaption>
          </figure>
          <div className={styles.help}>
            <p className={`eyebrow ${styles.helpTitle}`}>
              <Sparkles size={14} aria-hidden="true" /> Avaliação personalizada
            </p>
            <p className="body-sm muted">
              Dúvidas sobre qual técnica é ideal para a sua rotina? Converse comigo antes de agendar.
            </p>
            <a className={styles.helpLink} href={buildWhatsAppUrl(messages.doubt)} target="_blank" rel="noopener noreferrer">
              Conversar pelo WhatsApp <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </aside>

        <div className={styles.list}>
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>

      <div className="container section">
        <CtaBanner
          variant="dark"
          eyebrow="Agende com antecedência"
          title={
            <>
              Reserve seu momento de cuidado <em className="accent">e beleza</em>
            </>
          }
          text="Escolha o procedimento e fale comigo pelo WhatsApp para combinarmos o melhor dia e horário."
          actions={
            <Button href={buildWhatsAppUrl(messages.booking)} variant="light" iconLeft={CalendarDays}>
              Agendar pelo WhatsApp
            </Button>
          }
        />
      </div>
    </>
  );
}
