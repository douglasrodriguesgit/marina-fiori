import { useMemo, useState } from "react";
import { CalendarDays, Gem, ShieldCheck, Sparkles } from "lucide-react";
import PageHero from "../Components/sections/PageHero";
import PortfolioCarousel from "../Components/sections/PortfolioCarousel";
import CtaBanner from "../Components/sections/CtaBanner";
import FeatureItem from "../Components/ui/FeatureItem";
import Button from "../Components/ui/Button";
import { WhatsAppIcon } from "../Components/ui/SocialIcons";
import useDocumentMeta from "../lib/useDocumentMeta";
import { buildWhatsAppUrl, messages } from "../lib/whatsapp";
import { categories, portfolio } from "../data/portfolio";
import { site } from "../data/site";
import styles from "./PortfolioPage.module.css";

export default function PortfolioPage() {
  useDocumentMeta({ title: "Portfólio", description: `Conheça o portfólio de ${site.name}, ${site.role} em ${site.city}.` });
  const [active, setActive] = useState("all");

  const items = useMemo(
    () => (active === "all" ? portfolio : portfolio.filter((p) => p.category === active)),
    [active],
  );
  const showFilters = categories.length > 1;

  return (
    <>
      <PageHero
        badge="Galeria de resultados"
        title={<em className="accent">Portfólio</em>}
        lead="Alguns dos meus trabalhos recentes, com acabamento refinado e atenção a cada detalhe."
      />

      <section className="container">
        {showFilters && (
          <div className={styles.filters} role="group" aria-label="Filtrar trabalhos">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`${styles.chip} ${active === c.id ? styles.chipActive : ""}`}
                aria-pressed={active === c.id}
                onClick={() => setActive(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
        <PortfolioCarousel key={active} items={items} />
      </section>

      <section className={`container ${styles.features}`}>
        <FeatureItem icon={Sparkles} title="Fibra de vidro">
          Filamentos moldados sobre a unha natural, mais resistentes que o gel.
        </FeatureItem>
        <FeatureItem icon={Gem} title="Extensão em gel" tone="rose">
          Gel fino e transparente para unhas grandes e resistentes.
        </FeatureItem>
        <FeatureItem icon={ShieldCheck} title="Blindagem" tone="gold">
          Fortalece a unha natural e mantém a esmaltação por 15 dias.
        </FeatureItem>
      </section>

      <div className="container-narrow section">
        <CtaBanner
          variant="card"
          eyebrow="Personalização sob medida"
          title={
            <>
              Gostou deste <em className="accent">resultado?</em>
            </>
          }
          text={`Realize agora o seu agendamento com a ${site.name} e escolha o procedimento ideal para você.`}
          actions={
            <>
              <Button href={buildWhatsAppUrl(messages.booking)} icon={CalendarDays}>
                Realizar agendamento
              </Button>
              <Button href={buildWhatsAppUrl(messages.doubt)} variant="secondary" iconLeft={WhatsAppIcon}>
                Dúvidas via WhatsApp
              </Button>
            </>
          }
        />
      </div>
    </>
  );
}
