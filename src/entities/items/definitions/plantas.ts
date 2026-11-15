import type { ItemDefinition } from "../itemTypes";

export const PLANTAS: Record<string, ItemDefinition> = {
  erva: {
    id: "erva",
    name: "Erva Medicinal",
    category: "planta",
    weight: 0.5,
    maxStack: 15,
    color: "#22c55e",
    iconSrc: "/assets/nature/erva_medicinal.png",
    description: "uma planta medicinal com propriedades curativas."
  },
  maca: {
    id: "maca",
    name: "Maçã",
    category: "planta",
    weight: 0.3,
    maxStack: 20,
    color: "#dc2626",
    iconSrc: "/assets/items/maca.png",  
    description: "Fruta colhida de macieiras. Alimento simples — nenhum efeito ainda.",
  },
};
