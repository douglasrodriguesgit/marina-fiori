import { site } from "../data/site";

export const buildWhatsAppUrl = (text = "") =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

// Mensagens padrão usadas pelos CTAs enquanto a agenda online não existe.
export const messages = {
  default: "Olá, Marina! Vim pelo site.",
  booking: "Olá, Marina! Gostaria de agendar um horário.",
  service: (name) => `Olá, Marina! Gostaria de agendar: ${name}.`,
  doubt: "Olá, Marina! Tenho uma dúvida sobre qual procedimento é ideal para mim.",
};
