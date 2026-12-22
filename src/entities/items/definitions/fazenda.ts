import type { ItemDefinition } from "../itemTypes";

// Frutos da fazenda (v0.7) — ver entities/farm/crops.ts (tempos e rega).
export const FAZENDA_ITEMS: Record<string, ItemDefinition> = {
  morango: {
    id: "morango",
    name: "Morango",
    category: "planta",
    weight: 0.1,
    maxStack: 30,
    color: "#dc283c",
    iconSrc: "/assets/items/morango.png",
    description: "Fruta doce e delicada. Dá pra comer ou plantar.",
    effect: { type: "heal", amount: 8 },
  },
  abobora: {
    id: "abobora",
    name: "Abóbora",
    category: "planta",
    weight: 0.8,
    maxStack: 10,
    color: "#eb821e",
    iconSrc: "/assets/items/abobora.png",
    description: "Pesada e farta. Aguenta bem a sede na horta.",
    effect: { type: "heal", amount: 20 },
  },
  fruto_solar: {
    id: "fruto_solar",
    name: "Fruto Solar",
    category: "planta",
    weight: 0.2,
    maxStack: 5,
    color: "#ffc828",
    iconSrc: "/assets/items/fruto_solar.png",
    description: "Fruto lendário que brilha como o sol. Plantado, sempre dá frutos, mas demora muito para crescer.",
    effect: { type: "heal", amount: 60 },
  },
};
