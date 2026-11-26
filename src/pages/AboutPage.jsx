import { ArrowRight, CalendarDays, Check, Heart, Leaf, Sparkles } from "lucide-react";
import Button from "../Components/ui/Button";
import IconButton from "../Components/ui/IconButton";
import ArchImage from "../Components/ui/ArchImage";
import FeatureItem from "../Components/ui/FeatureItem";
import SectionHeader from "../Components/ui/SectionHeader";
import CtaBanner from "../Components/sections/CtaBanner";
import { WhatsAppIcon } from "../Components/ui/SocialIcons";
import useDocumentMeta from "../lib/useDocumentMeta";
import { buildWhatsAppUrl, messages } from "../lib/whatsapp";
import { site } from "../data/site";
import portrait from "../Assets/images/about/marina-fiori.webp";
import styles from "./AboutPage.module.css";

const standards = [
  "Acabamento natural",
  "Espessura bem fininha",
  "Alta resistência",
  "Personalizado ao seu estilo",
];

export default function AboutPage() {
  useDocumentMeta({
    title: "Sobre mim",
    description: `Conheça ${site.name}, ${site.role} especialista em alongamento com fibra de vidro em ${site.city}.`,
  });

  return (
    <>
      <section className={`container ${styles.intro}`}>
        <div className={styles.portrait}>
          <span className={styles.vertical} aria-hidden="true">
            {site.name}
          </span>
          <ArchImage src={portrait} alt={`Retrato de ${site.name} sorrindo`} priority />
        </div>

        <div className={styles.content}>
          <p className={`eyebrow ${styles.eyebrow}`}>{site.role} especialista</p>
          <h1 className={`display ${styles.title}`}>
            Sobre <em className="accent">mim</em>
          </h1>
          <p className="body-lg">
            Designer de unhas, apaixonada pela solução prática que os alongamentos com fibra de vidro trazem para a
            vida de toda mulher. Atuo na área há {site.yearsOfExperience} anos, mudando a vida de mulheres.
          </p>
          <p className="body muted">
            Realizo trabalhos de unhas de fibra de vidro com acabamentos naturais, espessura bem fininha, muito
            resistente e com a personalização que combine com o seu estilo.
          </p>

          <div className={styles.cards}>
            <div className={`${styles.statCard} ${styles.sage}`}>
              <p className={styles.statValue}>
                {site.yearsOfExperience}
                <span>+</span> <small>anos</small>
              </p>
              <p className="title-md">De experiência</p>
              <p className="body-sm subtle">Dedicados ao alongamento de unhas.</p>
            </div>
            <div className={`${styles.statCard} ${styles.rose}`}>
              <p className={`${styles.statValue} ${styles.statText}`}>Fibra de vidro</p>
              <p className="title-md">Especialidade</p>
              <p className="body-sm subtle">Leveza e naturalidade com resistência.</p>
            </div>
          </div>

          <div className={styles.standard}>
            <p className={`eyebrow ${styles.standardTitle}`}>O padrão {site.name}</p>
            <ul className={styles.standardList}>
              {standards.map((item) => (
                <li key={item} className="body-sm">
                  <Check size={16} aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.signature}>
            <div>
              <p className={styles.signName}>{site.name}</p>
              <p className="label subtle">{site.tagline}</p>
            </div>
            <div className={styles.signActions}>
              <Button to="/precos" size="sm" icon={ArrowRight}>
                Conheça meus procedimentos
              </Button>
              <IconButton icon={WhatsAppIcon} label="Conversar pelo WhatsApp" href={buildWhatsAppUrl(messages.default)} />
            </div>
          </div>
        </div>
      </section>

      <section className="section section-tint">
        <div className="container">
          <div className={styles.highlightsHead}>
            <SectionHeader
              eyebrow="Experiência & atmosfera"
              title={
                <>
                  O que as clientes <em className="accent">mais destacam</em>
                </>
              }
            />
            <p className="body muted">
              Palavras de quem já passou pelo atelier e confia no trabalho da Marina.
            </p>
          </div>
          <div className={styles.highlights}>
            <FeatureItem icon={Leaf} title="Ambiente acolhedor" surface="plain">
              “Studio super aconchegante!” · Lorena
            </FeatureItem>
            <FeatureItem icon={Sparkles} title="Produtos de qualidade" tone="gold" surface="plain">
              “Sempre com equipamentos e produtos de qualidade.” · Marcela
            </FeatureItem>
            <FeatureItem icon={Heart} title="Trabalho impecável" tone="rose" surface="plain">
              “Ela sempre faz um trabalho impecável.” · Camila
            </FeatureItem>
          </div>
        </div>
      </section>

      <div className={`container section`}>
        <CtaBanner
          eyebrow="Compromisso com você"
          title="Pronta para viver essa experiência de autocuidado?"
          text="Reserve seu horário com antecedência para garantir o momento perfeito na sua semana."
          actions={
            <>
              <Button href={buildWhatsAppUrl(messages.booking)} icon={CalendarDays}>
                Agendar meu horário
              </Button>
              <Button to="/portfolio" variant="light">
                Ver galeria de fotos
              </Button>
            </>
          }
        />
      </div>
    </>
  );
}
