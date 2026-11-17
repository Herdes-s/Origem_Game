import type { InventorySlot, NucleoTemporaryEffect } from "./itemTypes";
import { getItemDefinition } from "./itemRegistry";
import { RACE_ATTRIBUTE_WEIGHTS } from "../enemies/raceConfigs";
import type { EnemyRace } from "../../data/maps/types";
import type { PrimaryAttributes } from "../player/playerAttributes";
import { regenAmount } from "../combat/regeneration";

// Os 2 atributos primários com maior peso pra uma raça (ver
// RACE_ATTRIBUTE_WEIGHTS em entities/enemies/raceConfigs.ts) — é isso
// que decide em quais atributos o bônus permanente do núcleo cai. Ex:
// slime (con:1.5, res:1.3, for:1, des:0.6) → ["con", "res"].
export function getDominantAttributes(raceId: string): (keyof PrimaryAttributes)[] {
  const weights = RACE_ATTRIBUTE_WEIGHTS[raceId as EnemyRace];
  if (!weights) return [];

  return (Object.keys(weights) as (keyof PrimaryAttributes)[]).sort(
    (a, b) => weights[b] - weights[a],
  ).slice(0, 2);
}

export type NucleoTickResult = {
  // Novo estado do slot de núcleo depois desse tick — null se quebrou
  // (some do jogo, o bônus permanente já foi aplicado). Slot vazio
  // (null de entrada) sempre volta null.
  nextSlot: InventorySlot;
  // raceId do núcleo que quebrou NESSE tick — só preenchido no frame
  // exato em que a carga zera, pra aplicar o bônus permanente uma vez só.
  brokeRaceId: string | null;
  // Quanto de HP curar nesse frame (0 se o núcleo não for de cura, ou
  // se não estiver ativo agora).
  hpDelta: number;
  // Multiplicadores de fúria ativos NESSE frame (null se não tiver
  // núcleo de fúria ativo) — aplicar em cima dos stats derivados antes
  // de resolver o ataque do frame.
  furia: FuriaMultipliers | null;
};

const NOOP_RESULT: NucleoTickResult = { nextSlot: null, brokeRaceId: null, hpDelta: 0, furia: null };

// Multiplicadores da fúria (núcleo de goblin) a partir da config do núcleo
// — null se o efeito do núcleo não for fúria. Fórmula ÚNICA: o tick do
// núcleo (combate) e a ficha total (painel de status) usam esta.
export type FuriaMultipliers = { damageMultiplier: number; attackSpeedMultiplier: number };

export function getFuriaMultipliers(effect: NucleoTemporaryEffect): FuriaMultipliers | null {
  if (effect.type !== "furia") return null;
  return {
    damageMultiplier: 1 + effect.damageBonusPct / 100,
    attackSpeedMultiplier: 1 + effect.attackSpeedBonusPct / 100,
  };
}

// Avança o estado do núcleo equipado em UM frame. Só gasta carga e só
// aplica o efeito temporário se `inCombat` for true (ver
// entities/combat/combatState.ts) — fora de combate fica pausado,
// carga intacta, efeito desligado, exatamente como decidido em
// conversa. Não muta `slot` — sempre devolve um objeto novo (ou null).
// `hpMax` = vida máxima atual do player: a cura do núcleo de slime é um % dela.
export function tickNucleo(
  slot: InventorySlot,
  inCombat: boolean,
  dtMs: number,
  hpMax: number,
): NucleoTickResult {
  if (!slot) return NOOP_RESULT;

  const config = getItemDefinition(slot.itemId)?.nucleo;
  if (!config) return { ...NOOP_RESULT, nextSlot: slot }; // item estranho nesse slot — não mexe

  if (!inCombat) {
    return { ...NOOP_RESULT, nextSlot: slot }; // pausado — carga intacta, efeito desligado
  }

  const hpDelta =
    config.temporaryEffect.type === "healOverTime"
      ? regenAmount(hpMax, config.temporaryEffect.hpMaxPctPerSecond, dtMs)
      : 0;

  const furia = getFuriaMultipliers(config.temporaryEffect);

  const currentCharge = slot.charge ?? config.totalChargeMs;
  const nextCharge = currentCharge - dtMs;

  if (nextCharge <= 0) {
    return { nextSlot: null, brokeRaceId: config.raceId, hpDelta, furia };
  }

  return { nextSlot: { ...slot, charge: nextCharge }, brokeRaceId: null, hpDelta, furia };
}
