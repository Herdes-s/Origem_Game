import type { InventorySlot } from "./itemTypes";
import { getItemDefinition } from "./itemRegistry";
import { remainingLightMs } from "./stackMerge";

export type LightTickResult = {
  nextSlot: InventorySlot;
  // Quantas unidades apagaram NESTE frame e em qual item viram (ex: 1 ×
  // "pedra_sem_brilho") — null se nenhuma.
  burned: { itemId: string; count: number } | null;
};

// Queima a luz do item equipado na mão esquerda (v0.6): item com
// lightSource.unitDurationMs (pedra luminosa) gasta tempo ENQUANTO está
// iluminando, ou seja, só quando o mapa está escuro (caverna sempre;
// ar livre só à noite) — de dia lá fora a pedra não gasta nada.
// Cada unidade que esgota vira `burnedItemId` (pedra sem brilho); quando
// a última apaga, o slot esvazia. Lanterna (sem unitDurationMs) e itens
// sem luz passam direto. Não muta o slot recebido.
export function tickLightItem(slot: InventorySlot, isDark: boolean, dtMs: number): LightTickResult {
  if (!slot || !isDark) return { nextSlot: slot, burned: null };

  const light = getItemDefinition(slot.itemId)?.lightSource;
  const unitMs = light?.unitDurationMs;
  if (!unitMs) return { nextSlot: slot, burned: null };

  const remaining = remainingLightMs(slot, unitMs) - dtMs;
  const burnedItemId = light?.burnedItemId;

  if (remaining <= 0) {
    return {
      nextSlot: null,
      burned: burnedItemId ? { itemId: burnedItemId, count: slot.quantity } : null,
    };
  }

  const quantity = Math.ceil(remaining / unitMs);
  const activeMs = remaining - (quantity - 1) * unitMs;
  const nextSlot: NonNullable<InventorySlot> = { itemId: slot.itemId, quantity };
  if (activeMs < unitMs) nextSlot.charge = activeMs;

  const burnedCount = slot.quantity - quantity;
  return {
    nextSlot,
    burned: burnedCount > 0 && burnedItemId ? { itemId: burnedItemId, count: burnedCount } : null,
  };
}
