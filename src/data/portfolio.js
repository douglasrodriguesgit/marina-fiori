import t1 from "../Assets/images/portfolio/trabalho-1.webp";
import t2 from "../Assets/images/portfolio/trabalho-2.webp";
import t3 from "../Assets/images/portfolio/trabalho-3.webp";
import t4 from "../Assets/images/portfolio/trabalho-4.webp";
import t5 from "../Assets/images/portfolio/trabalho-5.webp";
import t6 from "../Assets/images/portfolio/trabalho-6.webp";
import t7 from "../Assets/images/portfolio/trabalho-7.webp";
import t8 from "../Assets/images/portfolio/trabalho-8.webp";
import th1 from "../Assets/images/portfolio/trabalho-1-thumb.webp";
import th2 from "../Assets/images/portfolio/trabalho-2-thumb.webp";
import th3 from "../Assets/images/portfolio/trabalho-3-thumb.webp";
import th4 from "../Assets/images/portfolio/trabalho-4-thumb.webp";
import th5 from "../Assets/images/portfolio/trabalho-5-thumb.webp";
import th6 from "../Assets/images/portfolio/trabalho-6-thumb.webp";
import th7 from "../Assets/images/portfolio/trabalho-7-thumb.webp";
import th8 from "../Assets/images/portfolio/trabalho-8-thumb.webp";

// Categorias de filtro: os chips só aparecem quando houver mais de uma
// categoria além de "Todos" (pendente de definição com a cliente).
export const categories = [{ id: "all", label: "Todos os trabalhos" }];

// `title` e `tags` ficam vazios até a cliente definir as legendas.
export const portfolio = [
  { id: "p1", src: t1, thumb: th1, category: "", title: "", tags: [], alt: "Unhas curtas em tom nude rosado com acabamento natural" },
  { id: "p2", src: t2, thumb: th2, category: "", title: "", tags: [], alt: "Unhas amendoadas nude com detalhe em glitter e pedraria" },
  { id: "p3", src: t3, thumb: th3, category: "", title: "", tags: [], alt: "Unhas longas vermelhas com nail art escrita love" },
  { id: "p4", src: t4, thumb: th4, category: "", title: "", tags: [], alt: "Unhas nude com detalhe de pedraria no anelar" },
  { id: "p5", src: t5, thumb: th5, category: "", title: "", tags: [], alt: "Unhas quadradas em verde escuro fosco" },
  { id: "p6", src: t6, thumb: th6, category: "", title: "", tags: [], alt: "Unhas vermelhas longas segurando estrelinhas acesas" },
  { id: "p7", src: t7, thumb: th7, category: "", title: "", tags: [], alt: "Mãos de noiva com unhas nude rosadas e alianças" },
  { id: "p8", src: t8, thumb: th8, category: "", title: "", tags: [], alt: "Unhas em tom vinho com detalhe lilás cintilante" },
];
