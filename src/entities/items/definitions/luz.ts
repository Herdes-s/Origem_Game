import type { ItemDefinition } from "../itemTypes";

// Minutos de luz de CADA pedra luminosa (v0.6) — 6 pedras empilhadas = 30
// min. Mexa só aqui pra rebalancear.
export const LIGHT_STONE_MINUTES = 5;

// PEDRA LUMINOSA: pega nos pontos da caverna (resourceNodes com
// regrowGameMs de 30 min reais), equipa na mão esquerda e ilumina por
// LIGHT_STONE_MINUTES minutos enquanto o mapa estiver escuro; empilha até 6
// somando o tempo (30 min). Quando esgota vira PEDRA SEM BRILHO.
export const LUZ: Record<string, ItemDefinition> = {
  pedra_luminosa: {
    id: "pedra_luminosa",
    name: "Pedra Luminosa",
    category: "acessorio",
    weight: 1,
    maxStack: 6,
    color: "#5eead4",
    iconSrc: "/assets/items/pedra_luminosa.png",
    description: `Brilha por ${LIGHT_STONE_MINUTES} minutos. Junte até 6 pra somar 30 minutos de luz. Equipe na mão esquerda.`,
    lightSource: {
      radius: 3,
      unitDurationMs: LIGHT_STONE_MINUTES * 60 * 1000,
      burnedItemId: "pedra_sem_brilho",
    },
  },
  pedra_sem_brilho: {
    id: "pedra_sem_brilho",
    name: "Pedra sem Brilho",
    category: "material",
    weight: 1,
    maxStack: 20,
    color: "#64748b",
    iconSrc: "/assets/items/pedra_sem_brilho.png",
    description: "Uma pedra luminosa que apagou. Já não ilumina nada.",
  },
};
