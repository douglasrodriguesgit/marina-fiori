import { site } from "../data/site";

export const buildWhatsAppUrl = (text = "") =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

// Mensagens padrão dos links de WhatsApp (dúvidas e alternativa à agenda online).
export const messages = {
  default: "Olá, Marina! Vim pelo site.",
  booking: "Olá, Marina! Gostaria de agendar um horário.",
  service: (name) => `Olá, Marina! Gostaria de agendar: ${name}.`,
  doubt: "Olá, Marina! Tenho uma dúvida sobre qual procedimento é ideal para mim.",
};
