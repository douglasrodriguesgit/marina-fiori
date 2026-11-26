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
  instagram: "",
  tiktok: "",
  address: {
    street: "Rua Professor Flávio Wusterberg, 1086",
    district: "",
    city: "Campinas",
    state: "SP",
    zip: "",
  },
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("Rua Professor Flávio Wusterberg, 1086, Campinas - SP"),
  hours: [
    { label: "Segunda a Sexta", value: "08:00 às 18:00" },
    { label: "Sábado e Domingo", value: "08:00 às 12:00" },
    { label: "Feriados", value: "Fechado" },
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
