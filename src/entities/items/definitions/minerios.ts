import type { ItemDefinition } from "../itemTypes";

export const MINERIOS: Record<string, ItemDefinition> = {
  minerio_ferro: {
    id: "minerio_ferro",
    name: "Minério de Ferro",
    category: "minerio",
    weight: 3,
    maxStack: 20,
    color: "#b45309",
    iconSrc: "/assets/items/ferro.png",
    description: "mineirio usado na forjá."
  },
};
