import type { ItemDefinition } from "../itemTypes";

// ARMADURA DE FERRO (v0.6) — 4 peças, cada uma no seu slot de armadura (ver
// items/armor.ts): capacete, peitoral, calça e botas. Aparecem desenhadas por
// cima do player (a arte é o próprio corpo recolorido como metal, ver
// tools/gerar_armadura_corpo.py) e somam defesa. Defesa e peso são PROVISÓRIOS (o conjunto
// inteiro dá 5 de defesa, o que equivale a ~8 pontos de RES, e pesa 11), ele
// ajusta. Feita na forja (ver crafting/recipes.ts).
export const ARMADURAS: Record<string, ItemDefinition> = {
  capacete_de_ferro: {
    id: "capacete_de_ferro",
    name: "Capacete de ferro",
    category: "armadura",
    weight: 2,
    maxStack: 1,
    color: "#94a3b8",
    iconSrc: "/assets/items/capacete_de_ferro.png",
    description: "Um elmo de ferro aberto, com uma crista vermelha. Protege a cabeça.",
    armor: { set: "ferro", piece: "capacete", defense: 1 },
  },
  peitoral_de_ferro: {
    id: "peitoral_de_ferro",
    name: "Peitoral de ferro",
    category: "armadura",
    weight: 4,
    maxStack: 1,
    color: "#94a3b8",
    iconSrc: "/assets/items/peitoral_de_ferro.png",
    description: "Um peitoral de ferro. A peça que mais protege do conjunto.",
    armor: { set: "ferro", piece: "peitoral", defense: 2 },
  },
  calca_de_ferro: {
    id: "calca_de_ferro",
    name: "Calça de ferro",
    category: "armadura",
    weight: 3,
    maxStack: 1,
    color: "#94a3b8",
    iconSrc: "/assets/items/calca_de_ferro.png",
    description: "Perneiras de ferro que protegem as pernas.",
    armor: { set: "ferro", piece: "calca", defense: 1 },
  },
  botas_de_ferro: {
    id: "botas_de_ferro",
    name: "Botas de ferro",
    category: "armadura",
    weight: 2,
    maxStack: 1,
    color: "#94a3b8",
    iconSrc: "/assets/items/botas_de_ferro.png",
    description: "Botas de ferro reforçadas.",
    armor: { set: "ferro", piece: "botas", defense: 1 },
  },
};
