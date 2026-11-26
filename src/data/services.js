// Serviços e valores. `duration` e `comparison` ficam vazios até
// confirmação da cliente; a interface omite o que estiver vazio.
export const services = [
  {
    id: "gel",
    name: "Extensão de Unha",
    category: "Gel",
    badgeVariant: "neutral",
    duration: "",
    price: 90,
    featured: false,
    description:
      "As unhas de gel estão em alta em todos os salões de beleza. Esse alongamento à base de um gel fino e transparente se tornou o queridinho de quem quer unhas grandes e resistentes.",
    short: "Unhas grandes e resistentes com gel fino e transparente.",
  },
  {
    id: "fibra",
    name: "Fibra de Vidro",
    category: "Especialidade",
    badgeVariant: "primary",
    duration: "",
    price: 120,
    featured: true,
    description:
      "O alongamento de unha de fibra de vidro é uma técnica utilizada com filamentos de fibra de vidro que são moldados sobre a unha natural. O alongamento com fibra de vidro é mais resistente do que as unhas de gel.",
    short: "Filamentos moldados sobre a unha natural, com mais resistência.",
  },
  {
    id: "blindagem",
    name: "Blindagem da Fibra",
    category: "Fortalecimento",
    badgeVariant: "rose",
    duration: "",
    price: 130,
    featured: false,
    description:
      "Esse procedimento promete fortalecer a unha natural, evitando quebras e a descamação do esmalte. Ele permite uma maior durabilidade do esmalte, garantindo uma excelente esmaltação por 15 dias.",
    short: "Fortalece a unha natural e mantém a esmaltação por 15 dias.",
  },
];

export const formatPrice = (value) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const lowestPrice = Math.min(...services.map((s) => s.price));
