// Dados institucionais. Campos vazios ficam ocultos na interface
// até serem confirmados pela cliente (ver AGENTS/06-pendencias-conteudo.md).
export const site = {
  name: "Marina Fiori",
  tagline: "Atelier & Nail Art",
  role: "Nail Designer",
  city: "Campinas",
  description:
    "Nail designer especialista em alongamento com fibra de vidro. Acabamento natural, espessura fininha e personalização para o seu estilo.",
  whatsapp: "5519988006300",
  whatsappLabel: "(19) 98800-6300",
  footerText:
    "Santuário de autocuidado e alta precisão em fibra de vidro e gel. Elegância natural concebida sob medida no Cambuí.",
  // Redes: preencher URL e @ quando a cliente confirmar (o rodapé mostra o WhatsApp enquanto isso).
  instagram: "",
  instagramHandle: "",
  pinterest: "",
  pinterestHandle: "",
  tiktok: "",
  address: {
    street: "Rua Maria Monteiro",
    district: "Cambuí",
    complement: "Edifício Jardim Botânico, Sala 42",
    city: "Campinas",
    state: "SP",
    zip: "13025-151",
  },
  parking: "Estacionamento com manobrista",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("Rua Maria Monteiro, Edifício Jardim Botânico, Cambuí, Campinas - SP, 13025-151"),
  hours: [
    { label: "Segunda a Sexta", value: "08h às 18h" },
    { label: "Sábado e Domingo", value: "08h às 12h" },
    { label: "Feriados", value: "Fechado", closed: true },
  ],
  yearsOfExperience: 8,
};

export const navLinks = [
  { to: "/", label: "Início", end: true },
  { to: "/sobre", label: "Me conheça" },
  { to: "/portfolio", label: "Portfólio" },
  { to: "/depoimentos", label: "Depoimentos" },
  { to: "/precos", label: "Preços" },
];
