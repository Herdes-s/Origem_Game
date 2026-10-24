import type { ActiveEffect } from "./effectTypes";
import type { InventorySlot } from "../items/itemTypes";
import { getItemDefinition } from "../items/itemRegistry";

// O núcleo equipado como FONTE de efeito pro anel (v0.6). A mecânica de
// verdade continua em entities/items/nucleo.ts (tickNucleo: cura por
// segundo, multiplicadores de fúria, gasto de carga em combate) — aqui só
// traduzimos o estado dele num ActiveEffect POSITIVO, pra aparecer no mesmo
// anel e no mesmo painel dos efeitos negativos, sem duplicar regra.
//
// `active` = o núcleo está funcionando agora (em combate). Fora de combate
// ele fica PAUSADO (carga intacta, efeito desligado) — o efeito continua
// listado, marcado `paused`, pra o jogador ver que está equipado esperando.
// `remainingMs` aqui é a CARGA restante, não um tempo corrido.
export function getNucleoEffect(slot: InventorySlot, active: boolean): ActiveEffect | null {
  if (!slot) return null;
  const config = getItemDefinition(slot.itemId)?.nucleo;
  if (!config) return null;

  const effectId = config.temporaryEffect.type === "furia" ? "furia" : "cura_continua";
  return {
    effectId,
    level: 1,
    remainingMs: slot.charge ?? config.totalChargeMs,
    paused: !active,
  };
}
