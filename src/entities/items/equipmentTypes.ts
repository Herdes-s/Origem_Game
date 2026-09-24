import type { InventorySlot } from "./itemTypes";

// Slots de equipamento — separados do grid do inventário (10 slots
// livres, ver itemTypes.ts). Cada um guarda o mesmo formato de slot
// (itemId + quantity, ou null) pra reaproveitar toda a lógica de
// pilha/quantidade que já existe pro inventário.
//
// - handRight: ferramentas (machado, picareta...) ou armas (espada...)
//   — ferramenta precisa estar equipada aqui pra cortar árvore/minerar
//   (ver resourceNode.ts); arma não desbloqueia nada, só troca a
//   animação de ataque quando equipada (ver playerSprite.ts). Os dois
//   tipos dividem o mesmo slot porque só faz sentido segurar UMA coisa
//   na mão direita por vez.
// - handLeft: aceita consumível (comida/poção) igual os bolsos, OU item
//   de luz (lanterna, v0.6 — ver itemTypes.ts → ItemLightSource); no
//   futuro pode aceitar escudo também.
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
  | "nucleo"
  | "armor1"
  | "armor2"
  | "armor3"
  | "armor4";

export type EquipmentState = Record<EquipmentSlotKey, InventorySlot>;

export const ARMOR_SLOT_KEYS: EquipmentSlotKey[] = ["armor1", "armor2", "armor3", "armor4"];

// Slots que aceitam tocar-pra-consumir (bolsos + mão esquerda, já que
// ela também guarda comida por enquanto) — mão direita (ferramenta),
// núcleo e os de armadura nunca consomem ao tocar (núcleo se gasta
// sozinho enquanto equipado, ver entities/items/nucleo.ts — não é um
// "usar" manual).
export const CONSUMABLE_SLOT_KEYS: EquipmentSlotKey[] = ["pocket1", "pocket2", "handLeft"];

// O slot de núcleo NUNCA empilha/mescla mesmo com o mesmo itemId — cada
// núcleo carrega sua própria carga restante (`charge` no InventorySlot),
// então dois núcleos "iguais" são instâncias diferentes, não a mesma
// pilha. equipToSlot/unequipSlot (equipment.ts) checam esse array pra
// pular a lógica de empilhar e sempre trocar/usar slot vazio.
export const NO_STACK_SLOT_KEYS: EquipmentSlotKey[] = ["nucleo"];

export function createEmptyEquipment(): EquipmentState {
  return {
    handRight: null,
    handLeft: null,
    pocket1: null,
    pocket2: null,
    nucleo: null,
    armor1: null,
    armor2: null,
    armor3: null,
    armor4: null,
  };
}
