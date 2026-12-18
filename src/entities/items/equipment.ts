import { ARMOR_SLOT_PIECE } from "./armor";
import type { Inventory } from "./itemTypes";
import { getItemDefinition } from "./itemRegistry";
import { mergeSlots } from "./stackMerge";
import {
  ARMOR_SLOT_KEYS,
  CONSUMABLE_SLOT_KEYS,
  NO_STACK_SLOT_KEYS,
  type EquipmentSlotKey,
  type EquipmentState,
} from "./equipmentTypes";

// Peso dos itens equipados — soma junto com computeInventoryWeight
// (inventory.ts) pro peso total continuar contando ferramenta/poção
// equipada como carga de verdade, não "grátis" só por estar num slot
// separado do grid.
export function computeEquipmentWeight(equipment: EquipmentState): number {
  let total = 0;
  for (const key of Object.keys(equipment) as EquipmentSlotKey[]) {
    const slot = equipment[key];
    if (!slot) continue;
    const def = getItemDefinition(slot.itemId);
    if (!def) continue;
    total += def.weight * slot.quantity;
  }
  return total;
}

// Um item pode ir num slot? Armadura nunca aceita nada por enquanto
// (nenhuma armadura existe no jogo ainda — ver definitions/armaduras.ts
// e o que foi decidido pra v0.5). Mão direita aceita ferramenta OU arma
// (as duas categorias que fazem sentido empunhar — resourceNode.ts só
// se importa com ferramenta pro requiredTool, arma não desbloqueia
// corte/mineração nenhuma, só muda a animação de ataque, ver
// playerSprite.ts). Mão esquerda e os dois bolsos só consumível (por
// enquanto só poção, mas qualquer item com `effect` serve, sem precisar
// de categoria própria pra "comida" ainda).
export function canEquipInSlot(
  itemId: string,
  slotKey: EquipmentSlotKey,
): boolean {
  const def = getItemDefinition(itemId);
  if (!def) return false;

  // Slots de armadura (v0.6): cada um só aceita a PEÇA dele (armor1 capacete,
  // armor2 peitoral, armor3 calça, armor4 botas) — o item declara em `armor`.
  if (ARMOR_SLOT_KEYS.includes(slotKey))
    return def.armor !== undefined && def.armor.piece === ARMOR_SLOT_PIECE[slotKey];
  if (slotKey === "handRight")
    return def.category === "ferramenta" || def.category === "arma";
  if (slotKey === "nucleo") return def.nucleo !== undefined;
  // Mão esquerda aceita consumível OU item de luz (lanterna, v0.6) — os
  // dois dividem o slot porque só faz sentido segurar UMA coisa ali por
  // vez. Bolsos (pocket1/2) continuam só consumível.
  if (slotKey === "handLeft")
    return def.effect !== undefined || def.lightSource !== undefined;
  if (CONSUMABLE_SLOT_KEYS.includes(slotKey)) return def.effect !== undefined;

  return false;
}

export type EquipResult = {
  inventory: Inventory;
  equipment: EquipmentState;
};

// Move a pilha do slot `fromIndex` do inventário pro slot de
// equipamento `slotKey`. Três casos, mesmo princípio do moveItem() do
// inventário:
// 1) slot de equipamento vazio → só move a pilha inteira
// 2) slot de equipamento com o MESMO item → empilha o que couber
//    (respeitando maxStack); o que sobrar fica de volta no inventário
// 3) slot de equipamento com item DIFERENTE → troca os dois de lugar
// Não faz nada (devolve os mesmos arrays) se o item não puder ir nesse
// slot (ver canEquipInSlot).
export function equipToSlot(
  inventory: Inventory,
  equipment: EquipmentState,
  fromIndex: number,
  slotKey: EquipmentSlotKey,
): EquipResult {
  const fromSlot = inventory[fromIndex];
  if (!fromSlot || !canEquipInSlot(fromSlot.itemId, slotKey)) {
    return { inventory, equipment };
  }

  const nextInventory = inventory.map((s) => (s ? { ...s } : null));
  const nextEquipment = { ...equipment };
  const equipped = equipment[slotKey];

  if (
    equipped &&
    equipped.itemId === fromSlot.itemId &&
    !NO_STACK_SLOT_KEYS.includes(slotKey)
  ) {
    const def = getItemDefinition(fromSlot.itemId);
    const maxStack = def?.maxStack ?? Infinity;
    const { merged, rest, moved } = mergeSlots(equipped, fromSlot, maxStack);

    if (moved <= 0) return { inventory, equipment }; // já no máximo — não faz nada

    nextEquipment[slotKey] = merged;
    nextInventory[fromIndex] = rest;
    return { inventory: nextInventory, equipment: nextEquipment };
  }

  nextEquipment[slotKey] = fromSlot;
  nextInventory[fromIndex] = equipped ?? null; // swap (ou vazio, se não tinha nada equipado)

  return { inventory: nextInventory, equipment: nextEquipment };
}

// Tira o item equipado em `slotKey` e devolve pro inventário — tenta
// empilhar num slot que já tenha o MESMO item (respeitando maxStack)
// antes de usar o primeiro slot vazio, mesma prioridade do addItem() de
// pickup. Não faz nada se o slot já estava vazio ou se não achar espaço
// em lugar nenhum (mantém equipado em vez de arriscar perder o item).
export function unequipSlot(
  inventory: Inventory,
  equipment: EquipmentState,
  slotKey: EquipmentSlotKey,
): EquipResult {
  const equipped = equipment[slotKey];
  if (!equipped) return { inventory, equipment };

  const def = getItemDefinition(equipped.itemId);
  const maxStack = def?.maxStack ?? Infinity;
  const nextInventory = inventory.map((s) => (s ? { ...s } : null));

  const stackIndex = NO_STACK_SLOT_KEYS.includes(slotKey)
    ? -1
    : nextInventory.findIndex(
        (s) =>
          s !== null && s.itemId === equipped.itemId && s.quantity < maxStack,
      );

  if (stackIndex !== -1) {
    const { merged, rest } = mergeSlots(
      nextInventory[stackIndex]!,
      equipped,
      maxStack,
    );
    nextInventory[stackIndex] = merged;

    if (rest) {
      // sobrou mais do que cabia nesse slot — precisa de outro pra
      // completar; se não achar, desiste (mantém equipado com o que
      // não coube, nunca perde item)
      const emptyIndex = nextInventory.findIndex((s) => s === null);
      if (emptyIndex === -1) return { inventory, equipment };
      nextInventory[emptyIndex] = rest;
    }

    return {
      inventory: nextInventory,
      equipment: { ...equipment, [slotKey]: null },
    };
  }

  const emptyIndex = nextInventory.findIndex((s) => s === null);
  if (emptyIndex === -1) return { inventory, equipment }; // sem espaço — mantém equipado

  nextInventory[emptyIndex] = equipped;
  return {
    inventory: nextInventory,
    equipment: { ...equipment, [slotKey]: null },
  };
}

// Consome 1 unidade do item equipado em `slotKey` (bolsos ou mão
// esquerda — ver CONSUMABLE_SLOT_KEYS) e devolve o efeito pra quem
// chamou aplicar (mesma separação de responsabilidade do handleUseItem
// do inventário: essa função só mexe no estado do equipamento, quem
// chama decide o que fazer com HP/etc). Null se não tinha nada
// consumível ali.
export function consumeEquipped(
  equipment: EquipmentState,
  slotKey: EquipmentSlotKey,
): {
  equipment: EquipmentState;
  effect: NonNullable<ReturnType<typeof getItemDefinition>>["effect"];
} | null {
  const slot = equipment[slotKey];
  if (!slot) return null;

  const def = getItemDefinition(slot.itemId);
  if (!def?.effect) return null;

  const nextQuantity = slot.quantity - 1;
  const nextEquipment = {
    ...equipment,
    [slotKey]: nextQuantity > 0 ? { ...slot, quantity: nextQuantity } : null,
  };

  return { equipment: nextEquipment, effect: def.effect };
}
