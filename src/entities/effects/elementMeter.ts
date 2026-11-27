import type { SkillElement } from "../skills/skillTypes";
import type { ActiveEffect } from "./effectTypes";
import { applyEffect } from "./activeEffects";
import { getEffectDefinition } from "./effectRegistry";
import { ELEMENT_EFFECTS } from "./elementEffects";

// MEDIDOR DE ACÚMULO (v0.6, parte 5 do sistema de combate — doc "Sistema de
// Combate"): cada USO de habilidade de elemento soma pontos ao medidor dele
// (0 a 100). Ao chegar em 100 o efeito NEGATIVO do elemento entra
// ("sobrecarga") e fica até o medidor baixar. O medidor só desce FORA de
// combate, 5 pontos por segundo. Substitui os antigos "níveis de efeito" e o
// backfire por nível baixo.
//
// Genérico de propósito: a Exaustão do Guerreiro (parte 7) é um medidor
// "exaustao" no mesmo molde, com o efeito dela ligado em OVERLOAD_EFFECT.
export const METER_MAX = 100;
export const METER_DECAY_PER_SECOND = 5;
// Histerese (decisão de Claude, ele dá o veredito): a sobrecarga que entrou
// em 100 só SAI quando o medidor cai abaixo disso — senão o efeito apagaria
// no primeiro frame fora de combate (100 → 99,9).
export const METER_OVERLOAD_END_BELOW = 50;

export type MeterId = SkillElement | "exaustao";
export type MeterState = { value: number; overloaded: boolean };
// Só guarda medidor com algo (valor > 0 ou sobrecarregado).
export type Meters = Partial<Record<MeterId, MeterState>>;

export const METER_LABEL: Record<MeterId, string> = {
  luz: "Luz",
  trevas: "Trevas",
  fogo: "Fogo",
  agua: "Água",
  terra: "Terra",
  vento: "Vento",
  exaustao: "Exaustão",
};

export const METER_COLOR: Record<MeterId, string> = {
  luz: "#fde047",
  trevas: "#6d28d9",
  fogo: "#f97316",
  agua: "#38bdf8",
  terra: "#a16207",
  vento: "#84cc16",
  exaustao: "#94a3b8",
};

// Efeito negativo (sustentado) de cada medidor sobrecarregado.
const OVERLOAD_EFFECT: Partial<Record<MeterId, string>> = {
  luz: ELEMENT_EFFECTS.luz.negative,
  trevas: ELEMENT_EFFECTS.trevas.negative,
  fogo: ELEMENT_EFFECTS.fogo.negative,
  agua: ELEMENT_EFFECTS.agua.negative,
  terra: ELEMENT_EFFECTS.terra.negative,
  vento: ELEMENT_EFFECTS.vento.negative,
  exaustao: "exaustao", // Guerreiro (parte 7) — definitions/exaustao.ts
};

// Soma `amount` ao medidor `id` (teto 100). `overloadStarted` = este uso foi
// o que sobrecarregou (estava abaixo de 100 / livre e chegou lá).
export function addToMeter(
  meters: Meters,
  id: MeterId,
  amount: number,
): { meters: Meters; overloadStarted: boolean } {
  const current = meters[id] ?? { value: 0, overloaded: false };
  const value = Math.min(METER_MAX, current.value + amount);
  const overloaded = current.overloaded || value >= METER_MAX;
  return {
    meters: { ...meters, [id]: { value, overloaded } },
    overloadStarted: overloaded && !current.overloaded,
  };
}

// Decaimento (1x por frame). Só fora de combate. `changed` = algum medidor
// mudou de FAIXA que a UI precisa saber (apagou, ou a sobrecarga acabou);
// quem chama também sincroniza de vez em quando pro valor da barra.
export function tickMeters(
  meters: Meters,
  dtMs: number,
  inCombat: boolean,
): { meters: Meters; changed: boolean } {
  const ids = Object.keys(meters) as MeterId[];
  if (ids.length === 0 || inCombat) return { meters, changed: false };

  const next: Meters = {};
  let changed = false;
  for (const id of ids) {
    const state = meters[id];
    if (!state) continue;
    const value = Math.max(0, state.value - (METER_DECAY_PER_SECOND * dtMs) / 1000);
    const overloaded = state.overloaded && value >= METER_OVERLOAD_END_BELOW;
    if (state.overloaded && !overloaded) changed = true;
    if (value <= 0) {
      changed = true; // sumiu da lista
      continue;
    }
    next[id] = { value, overloaded };
  }
  return { meters: next, changed };
}

// Mantém a lista de efeitos coerente com os medidores: medidor sobrecarregado
// = efeito negativo SUSTENTADO na lista (sem relógio, ver ActiveEffect.
// sustained); sobrecarga acabou = efeito sai. Devolve a MESMA lista se nada
// mudou.
export function syncOverloadEffects(
  effects: ActiveEffect[],
  meters: Meters,
): ActiveEffect[] {
  let next = effects;
  for (const id of Object.keys(OVERLOAD_EFFECT) as MeterId[]) {
    const effectId = OVERLOAD_EFFECT[id];
    if (!effectId) continue;
    const wanted = meters[id]?.overloaded === true;
    const has = next.some((e) => e.effectId === effectId && e.sustained);
    if (wanted && !has) {
      next = [
        ...next.filter((e) => e.effectId !== effectId),
        { effectId, level: 1, remainingMs: 0, sustained: true },
      ];
    } else if (!wanted && has) {
      next = next.filter((e) => !(e.effectId === effectId && e.sustained));
    }
  }
  return next;
}

// USO de uma habilidade física do Guerreiro: soma `gain` ao medidor de
// Exaustão (parte 7) e, se chegou em 100, o efeito Exaustão entra (perde
// atributos até o medidor baixar de 50). Não aplica efeito positivo nenhum —
// físico não tem. `overloadName` = nome do efeito se ESTE uso sobrecarregou.
export function applyExhaustionUse(
  effects: ActiveEffect[],
  meters: Meters,
  gain: number,
): { effects: ActiveEffect[]; meters: Meters; overloadName: string | null } {
  const added = addToMeter(meters, "exaustao", gain);
  return {
    effects: syncOverloadEffects(effects, added.meters),
    meters: added.meters,
    overloadName: added.overloadStarted
      ? (getEffectDefinition("exaustao")?.name ?? null)
      : null,
  };
}

export type ElementUseResult = {
  effects: ActiveEffect[];
  meters: Meters;
  // Nomes pro aviso na tela (null = não houve).
  positiveName: string | null;
  overloadName: string | null;
};

// USO de uma habilidade de elemento: aplica o efeito positivo do elemento
// (renova os 4 s) e soma `meterGain` ao medidor; se isso sobrecarregou, o
// efeito negativo entra. Tudo numa conta só, pra quem dispara a habilidade
// (useSkillCasting.ts) só guardar o resultado.
//
// `strength` (parte 14b, 0 a 1): força do efeito positivo (elemento secundário
// é mais fraco — ver affinity.ts). O `meterGain` já vem COM a redução por
// afinidade (quem chama é a activateSkill). Padrão 1 = força cheia.
export function applyElementUse(
  effects: ActiveEffect[],
  meters: Meters,
  element: SkillElement,
  meterGain: number,
  strength: number = 1,
): ElementUseResult {
  const { positive, negative } = ELEMENT_EFFECTS[element];
  const withPositive = applyEffect(effects, positive, 1, strength).effects;
  const added = addToMeter(meters, element, meterGain);
  return {
    effects: syncOverloadEffects(withPositive, added.meters),
    meters: added.meters,
    positiveName: getEffectDefinition(positive)?.name ?? null,
    overloadName: added.overloadStarted
      ? (getEffectDefinition(negative)?.name ?? null)
      : null,
  };
}
