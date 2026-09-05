import type { InventorySlot } from "./itemTypes";

// Slots de equipamento — separados do grid do inventário (10 slots
// livres, ver itemTypes.ts). Cada um guarda o mesmo formato de slot
// (itemId + quantity, ou null) pra reaproveitar toda a lógica de
// pilha/quantidade que já existe pro inventário.
//
// - handRight: ferramentas (machado, picareta...) — precisa estar
//   equipada aqui pra cortar árvore/minerar (ver resourceNode.ts).
// - handLeft: por enquanto só aceita consumível (comida/poção) igual
//   os bolsos; no futuro vai aceitar itens tipo luz/escudo.
// - pocket1/pocket2: só consumível — tocar consome 1 e aplica o
//   efeito, sem precisar abrir o inventário.
// - armor1..armor4: visual/reservado pra quando existir armadura no
//   jogo. Hoje NUNCA aceitam equipar nada (ver canEquipInSlot) — ficam
//   só desenhados como "em breve" no inventário.
export type EquipmentSlotKey =
  | "handRight"
  | "handLeft"
  | "pocket1"
  | "pocket2"
  | "armor1"
  | "armor2"
  | "armor3"
  | "armor4";

export type EquipmentState = Record<EquipmentSlotKey, InventorySlot>;

export const ARMOR_SLOT_KEYS: EquipmentSlotKey[] = ["armor1", "armor2", "armor3", "armor4"];

// Slots que aceitam tocar-pra-consumir (bolsos + mão esquerda, já que
// ela também guarda comida por enquanto) — mão direita (ferramenta) e
// os de armadura nunca consomem ao tocar.
export const CONSUMABLE_SLOT_KEYS: EquipmentSlotKey[] = ["pocket1", "pocket2", "handLeft"];

export function createEmptyEquipment(): EquipmentState {
  return {
    handRight: null,
    handLeft: null,
    pocket1: null,
    pocket2: null,
    armor1: null,
    armor2: null,
    armor3: null,
    armor4: null,
  };
}
