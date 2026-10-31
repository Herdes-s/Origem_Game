import type { InventorySlot } from "./itemTypes";
import { getItemDefinition } from "./itemRegistry";

type Slot = NonNullable<InventorySlot>;

export type MergeResult = {
  merged: Slot; // o slot de destino depois de receber as unidades
  rest: InventorySlot; // o que sobrou no slot de origem (null = acabou)
  moved: number; // quantas unidades saíram da origem (0 = nada coube)
};

// Tempo de luz que o slot ainda tem. Pilha NOVA (charge undefined) vale
// `quantidade × unitMs`; depois que começa a queimar, `charge` guarda o
// tempo da unidade ATIVA e as outras unidades seguem inteiras.
export function remainingLightMs(slot: Slot, unitMs: number): number {
  return slot.charge === undefined ? slot.quantity * unitMs : (slot.quantity - 1) * unitMs + slot.charge;
}

// Junta unidades de `incoming` em `target` (mesmo item, respeitando
// maxStack) — o ÚNICO ponto que empilha slots (addItem, moveItem,
// transferItem, equipToSlot e unequipSlot passam por aqui). Item comum:
// soma a quantidade. Item de LUZ (lightSource.unitDurationMs, ex: pedra
// luminosa): soma o TEMPO restante, então juntar pedras meio queimadas não
// perde nem inventa luz — duas pedras com 2 min cada viram 1 pedra com 4
// min (as pedras "se fundem"), e a quantidade volta a bater com o tempo
// (ver remainingLightMs). Não muta nada.
export function mergeSlots(target: Slot, incoming: Slot, maxStack: number): MergeResult {
  const space = maxStack - target.quantity;
  const moved = Math.min(space, incoming.quantity);
  if (moved <= 0) return { merged: target, rest: incoming, moved: 0 };

  const unitMs = getItemDefinition(target.itemId)?.lightSource?.unitDurationMs;
  const restQuantity = incoming.quantity - moved;

  if (!unitMs) {
    return {
      merged: { ...target, quantity: target.quantity + moved },
      rest: restQuantity > 0 ? { ...incoming, quantity: restQuantity } : null,
      moved,
    };
  }

  // Unidades inteiras saem primeiro; a parcialmente queimada só vai junto
  // se TODAS as outras já foram.
  const incomingWhole = incoming.quantity - (incoming.charge !== undefined ? 1 : 0);
  const movedWhole = Math.min(moved, incomingWhole);
  const movedPartial = moved - movedWhole; // 0 ou 1
  const movedMs = movedWhole * unitMs + (movedPartial ? (incoming.charge ?? 0) : 0);

  const totalMs = remainingLightMs(target, unitMs) + movedMs;
  const quantity = Math.max(1, Math.ceil(totalMs / unitMs));
  const activeMs = totalMs - (quantity - 1) * unitMs;

  const merged: Slot = { itemId: target.itemId, quantity };
  if (activeMs < unitMs) merged.charge = activeMs;

  let rest: InventorySlot = null;
  if (restQuantity > 0) {
    rest = { itemId: incoming.itemId, quantity: restQuantity };
    if (!movedPartial && incoming.charge !== undefined) rest.charge = incoming.charge;
  }
  return { merged, rest, moved };
}

// Quanto de luz TOTAL cabe numa pilha cheia (ex: 6 pedras × 5 min = 30
// min) — a barra do HUD mostra o tempo restante em relação a isso.
export function lightBarFraction(slot: Slot, unitMs: number, maxStack: number): number {
  return Math.min(1, remainingLightMs(slot, unitMs) / (maxStack * unitMs));
}

// "12 min 30 s" / "45 s" — texto do tempo de luz restante.
export function formatLightTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes} min ${String(seconds).padStart(2, "0")} s` : `${seconds} s`;
}
