import { CalendarDays } from "lucide-react";
import PageHero from "../Components/sections/PageHero";
import Button from "../Components/ui/Button";
import useDocumentMeta from "../lib/useDocumentMeta";
import { buildWhatsAppUrl, messages } from "../lib/whatsapp";

export default function NotFoundPage() {
  useDocumentMeta({ title: "Página não encontrada", description: "A página que você procura não existe." });
  return (
    <div className="section">
      <PageHero
        badge="Erro 404"
        title={
          <>
            Página <em className="accent">não encontrada</em>
          </>
        }
        lead="O endereço pode ter mudado. Que tal voltar ao início ou agendar seu horário?"
      />
      <div className="container" style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
        <Button to="/">Voltar ao início</Button>
        <Button href={buildWhatsAppUrl(messages.booking)} variant="secondary" icon={CalendarDays}>
          Agendar horário
        </Button>
      </div>
    </div>
  );
}
