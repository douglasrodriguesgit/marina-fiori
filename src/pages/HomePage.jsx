import { Award, CalendarDays, Clock, Gem, MapPin, Sparkles } from "lucide-react";
import Badge from "../Components/ui/Badge";
import Button from "../Components/ui/Button";
import ArchImage from "../Components/ui/ArchImage";
import FeatureItem from "../Components/ui/FeatureItem";
import StatsBand from "../Components/sections/StatsBand";
import useDocumentMeta from "../lib/useDocumentMeta";
import { buildWhatsAppUrl, messages } from "../lib/whatsapp";
import { site } from "../data/site";
import { services, lowestPrice } from "../data/services";
import heroImg from "../Assets/images/hero/maos-nude.webp";
import styles from "./HomePage.module.css";

export default function HomePage() {
  useDocumentMeta({
    title: "",
    description: `${site.name}, ${site.role} em ${site.city}. ${site.description}`,
  });

  const stats = [
    { value: String(site.yearsOfExperience).padStart(2, "0"), suffix: "+", label: "Anos de atuação" },
    { value: String(services.length).padStart(2, "0"), label: "Procedimentos" },
    { prefix: "R$", value: String(lowestPrice), label: "Valores a partir de" },
    { value: "7", label: "Dias por semana" },
  ];

  return (
    <>
      <section className={`container ${styles.hero}`}>
        <div className={styles.copy}>
          <Badge dot>
            {site.role} • {site.city}
          </Badge>
          <h1 className={`display ${styles.title}`}>
            Beleza e saúde <br />
            <em className="accent">das unhas</em>
          </h1>
          <p className={`body-lg muted ${styles.lead}`}>
            A manutenção do alongamento das unhas é um processo que visa prolongar a durabilidade das unhas e garantir
            que elas continuem saudáveis e bonitas.
          </p>
          <p className={`body-sm subtle ${styles.location}`}>
            <MapPin size={16} aria-hidden="true" /> {site.role} em {site.city}-{site.address.state}
          </p>
          <div className={styles.actions}>
            <Button href={buildWhatsAppUrl(messages.booking)} icon={CalendarDays}>
              Faça seu agendamento
            </Button>
            <Button to="/portfolio" variant="secondary">
              Explorar portfólio
            </Button>
          </div>
          <div className={styles.features}>
            <FeatureItem icon={Sparkles} title="Fibra de vidro">
              Acabamento natural e espessura bem fininha
            </FeatureItem>
            <FeatureItem icon={Gem} title="Gel" tone="rose">
              Unhas grandes, resistentes e elegantes
            </FeatureItem>
          </div>
        </div>

        <div className={styles.media}>
          <ArchImage src={heroImg} alt="Mão com unhas curtas em tom nude rosado sobre manta clara" priority>
            <div className={styles.floating}>
              <Award size={18} aria-hidden="true" className={styles.floatingIcon} />
              <div>
                <p className={`eyebrow ${styles.floatingEyebrow}`}>Especialista em fibra de vidro</p>
                <p className="body-sm muted">{site.yearsOfExperience} anos transformando a rotina de mulheres.</p>
              </div>
            </div>
            <div className={`${styles.floating} ${styles.floatingTop}`}>
              <Clock size={18} aria-hidden="true" className={styles.floatingIcon} />
              <div>
                <p className={`eyebrow ${styles.floatingEyebrow}`}>{site.hours[0].label}</p>
                <p className="body-sm muted">
                  {site.hours[0].value} · {site.address.district}
                </p>
              </div>
            </div>
          </ArchImage>
        </div>
      </section>

      <StatsBand items={stats} />
    </>
  );
}
