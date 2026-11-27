import type { PlayerAttributes } from "../player/playerAttributes";
import type { ActiveEffect } from "./effectTypes";
import { getEffectDefinition } from "./effectRegistry";

export type ApplyEffectResult = {
  effects: ActiveEffect[];
  // Preenchido quando algo foi aplicado — usado pro nome subir na tela
  // ("Queimadura 2!"). null se o efeito não existe.
  applied: { name: string; level: number } | null;
};

// Aplica um efeito: se já está ativo, sobe 1 nível (até o teto da
// config) e renova a duração pra do novo nível; senão entra no nível 1.
// Efeitos diferentes convivem lado a lado. Não muta o array recebido. Os
// efeitos de elemento (parte 5) têm um nível só: reaplicar o positivo só
// RENOVA os 4 s (os negativos de excesso não passam por aqui — entram
// sustentados pelo medidor, ver elementMeter.ts).
// `durationMultiplier` (v0.6): resistência do ESP — encurta a DURAÇÃO dos
// efeitos NEGATIVOS no momento em que são aplicados (1 = sem resistência);
// efeitos positivos ignoram.
export function applyEffect(
  effects: ActiveEffect[],
  effectId: string,
  durationMultiplier: number = 1,
  // Força do efeito (0 a 1, parte 14b) — só o positivo de elemento usa; ver
  // ActiveEffect.strength. 1 = cheia (não é gravada).
  strength: number = 1,
): ApplyEffectResult {
  const def = getEffectDefinition(effectId);
  if (!def) return { effects, applied: null };

  const existing = effects.find((e) => e.effectId === effectId);
  const level = existing ? Math.min(def.levels.length, existing.level + 1) : 1;
  const levelDurationMs = def.levels[level - 1].durationMs;
  const remainingMs =
    def.polarity === "negative"
      ? Math.max(1, Math.round(levelDurationMs * durationMultiplier))
      : levelDurationMs;

  const next: ActiveEffect = {
    effectId,
    level,
    remainingMs,
    ...(strength < 1 ? { strength } : {}),
  };
  const rest = effects.filter((e) => e.effectId !== effectId);

  return { effects: [...rest, next], applied: { name: def.name, level } };
}

export type TickEffectsResult = {
  effects: ActiveEffect[];
  // Dano contínuo total a tirar do HP nesse tick (soma de todos os efeitos).
  damage: number;
  // true se algum efeito expirou nesse tick (a UI sincroniza na hora).
  expired: boolean;
  // Cura total a somar ao HP nesse tick (renovação) — 0 se nenhum efeito cura.
  heal: number;
};

// `damageMultiplier` (v0.6) escala só o dano dos efeitos NEGATIVOS — é
// por onde o ESP reduz queimadura/desidratação (1 = sem redução). A DURAÇÃO
// é encurtada no applyEffect.
export function tickEffects(
  effects: ActiveEffect[],
  dtMs: number,
  damageMultiplier: number = 1,
  hpMax: number = 0, // vida máxima do player — base da cura em % (renovação)
): TickEffectsResult {
  if (effects.length === 0)
    return { effects, damage: 0, expired: false, heal: 0 };

  let damage = 0;
  let heal = 0;
  let expired = false;
  const next: ActiveEffect[] = [];

  for (const effect of effects) {
    const def = getEffectDefinition(effect.effectId);
    if (!def) continue;

    const levelConfig = def.levels[effect.level - 1];
    const dps =
      (levelConfig?.damagePerSecond ?? 0) +
      (hpMax * (levelConfig?.damageMaxHpPctPerSecond ?? 0)) / 100; // sangramento: % da vida máxima
    damage +=
      ((dps * dtMs) / 1000) *
      (def.polarity === "negative" ? damageMultiplier : 1);
    heal +=
      (hpMax *
        ((levelConfig?.healMaxHpPctPerSecond ?? 0) / 100) *
        (effect.strength ?? 1) *
        dtMs) /
      1000;

    // Sustentado (excesso de medidor): sem relógio, quem tira é o medidor.
    if (effect.sustained) {
      next.push(effect);
      continue;
    }

    const remainingMs = effect.remainingMs - dtMs;
    if (remainingMs <= 0) {
      expired = true;
      continue;
    }
    next.push({ ...effect, remainingMs });
  }

  return { effects: next, damage, expired, heal };
}

// Bônus de um multiplicador escalado pela FORÇA do efeito (parte 14b): 1,1 com
// força 0,5 vira 1,05. Sem `strength` (a maioria) devolve o multiplicador como é.
function scaleBonus(multiplier: number, effect: ActiveEffect): number {
  const strength = effect.strength ?? 1;
  return strength === 1 ? multiplier : 1 + (multiplier - 1) * strength;
}

// Produto de TODOS os `speedMultiplier` ativos (vários efeitos de
// lentidão ao mesmo tempo acumulam) — 1 = sem penalidade nenhuma.
export function getSpeedMultiplier(effects: ActiveEffect[]): number {
  let multiplier = 1;
  for (const effect of effects) {
    const def = getEffectDefinition(effect.effectId);
    const m = def?.levels[effect.level - 1]?.speedMultiplier;
    if (m !== undefined) multiplier *= scaleBonus(m, effect);
  }
  return multiplier;
}

// Produto de TODOS os `damageMultiplier` ativos (fraqueza) — o quanto do
// dano normal o player ainda causa; 1 = sem penalidade. Aplicado no
// ataque normal (totalStats.applyCombatModifiers) e nas habilidades
// (activateSkill).
export function getDamageMultiplier(effects: ActiveEffect[]): number {
  let multiplier = 1;
  for (const effect of effects) {
    const def = getEffectDefinition(effect.effectId);
    const m = def?.levels[effect.level - 1]?.damageMultiplier;
    if (m !== undefined) multiplier *= scaleBonus(m, effect);
  }
  return multiplier;
}

// Produto de TODOS os `defenseMultiplier` ativos (firmeza) — 1 = sem bônus.
// Multiplica a DEFESA do player no dano que ele recebe dos inimigos.
export function getDefenseMultiplier(effects: ActiveEffect[]): number {
  let multiplier = 1;
  for (const effect of effects) {
    const def = getEffectDefinition(effect.effectId);
    const m = def?.levels[effect.level - 1]?.defenseMultiplier;
    if (m !== undefined) multiplier *= scaleBonus(m, effect);
  }
  return multiplier;
}

// 0.7 → "−30%", 1.15 → "+15%".
function signedPercent(multiplier: number): string {
  const pct = Math.round((multiplier - 1) * 100);
  return `${pct >= 0 ? "+" : "−"}${Math.abs(pct)}%`;
}

// Soma de TODOS os `lifestealPct` ativos (sombra) — 0 = sem roubo de vida.
export function getLifestealPct(effects: ActiveEffect[]): number {
  let pct = 0;
  for (const effect of effects) {
    const def = getEffectDefinition(effect.effectId);
    pct += def?.levels[effect.level - 1]?.lifestealPct ?? 0;
  }
  return pct;
}

// Produto de TODOS os `visionMultiplier` ativos (clareza amplia, cegueira
// encolhe) — 1 = visão normal. Multiplica o raio da luz do player em mapa
// escuro (ScreenGame).
export function getVisionMultiplier(effects: ActiveEffect[]): number {
  let multiplier = 1;
  for (const effect of effects) {
    const def = getEffectDefinition(effect.effectId);
    const m = def?.levels[effect.level - 1]?.visionMultiplier;
    if (m !== undefined) multiplier *= m;
  }
  return multiplier;
}

// Atributos primários do player com os efeitos ativos aplicados (exaustão
// tira % de FOR/DES enquanto durar). Devolve o MESMO objeto se nenhum efeito
// mexe em atributo (o caso comum, sem alocar); senão um novo, sem mutar. Os
// valores ficam fracionados (4,5 de FOR) de propósito: arredondar comeria o
// penalty com poucos pontos.
export function applyEffectAttributes(
  attributes: PlayerAttributes,
  effects: ActiveEffect[],
): PlayerAttributes {
  let primary: PlayerAttributes["primary"] | null = null;
  for (const effect of effects) {
    const mult = getEffectDefinition(effect.effectId)?.levels[effect.level - 1]
      ?.attributeMultipliers;
    if (!mult) continue;
    primary ??= { ...attributes.primary };
    for (const key of Object.keys(mult) as (keyof typeof mult)[]) {
      const m = mult[key];
      if (m !== undefined) primary[key] *= m;
    }
  }
  return primary ? { ...attributes, primary } : attributes;
}

// Texto curto do que o efeito faz NO NÍVEL em que está (painel de efeitos)
// — vazio se o nível não tem número pra mostrar (overlays só visuais).
export function describeEffectLevel(
  effectId: string,
  level: number,
  strength: number = 1, // força do efeito (parte 14b): escala os números do bônus
): string {
  const base = getEffectDefinition(effectId)?.levels[level - 1];
  if (!base) return "";
  const scale = (m: number | undefined) =>
    m === undefined ? undefined : 1 + (m - 1) * strength;
  const config = {
    ...base,
    speedMultiplier: scale(base.speedMultiplier),
    damageMultiplier: scale(base.damageMultiplier),
    defenseMultiplier: scale(base.defenseMultiplier),
    healMaxHpPctPerSecond:
      base.healMaxHpPctPerSecond === undefined
        ? undefined
        : Math.round(base.healMaxHpPctPerSecond * strength * 100) / 100,
  };
  const parts: string[] = [];
  if (config.damagePerSecond !== undefined)
    parts.push(`${config.damagePerSecond} de dano por segundo`);
  if (config.speedMultiplier !== undefined)
    parts.push(`velocidade ${signedPercent(config.speedMultiplier)}`);
  if (config.damageMultiplier !== undefined)
    parts.push(`dano causado ${signedPercent(config.damageMultiplier)}`);
  if (config.defenseMultiplier !== undefined)
    parts.push(`defesa ${signedPercent(config.defenseMultiplier)}`);
  if (config.attributeMultipliers) {
    const label = { for: "FOR", des: "DES", con: "CON", res: "RES" } as const;
    for (const [key, m] of Object.entries(config.attributeMultipliers)) {
      parts.push(`${label[key as keyof typeof label]} ${signedPercent(m)}`);
    }
  }
  if (config.damageMaxHpPctPerSecond !== undefined)
    parts.push(`perde ${config.damageMaxHpPctPerSecond}% da vida máxima por segundo`);
  if (config.lifestealPct !== undefined)
    parts.push(`rouba ${config.lifestealPct}% do dano causado como vida`);
  if (config.visionMultiplier !== undefined)
    parts.push(`visão ${signedPercent(config.visionMultiplier)}`);
  if (config.healMaxHpPctPerSecond !== undefined)
    parts.push(`cura ${config.healMaxHpPctPerSecond}% da vida máxima por segundo`);
  if (strength < 1) parts.push(`força do elemento ${Math.round(strength * 100)}%`);
  return parts.join(" · ");
}

// O overlay de tela mais FORTE entre todos os efeitos ativos (cegueira,
// escuridão...) — null se nenhum efeito ativo tiver overlay visual.
export function getScreenOverlay(
  effects: ActiveEffect[],
): { color: string; alpha: number } | null {
  let strongest: { color: string; alpha: number } | null = null;
  for (const effect of effects) {
    const def = getEffectDefinition(effect.effectId);
    const overlay = def?.levels[effect.level - 1]?.screenOverlay;
    if (overlay && (!strongest || overlay.alpha > strongest.alpha))
      strongest = overlay;
  }
  return strongest;
}

// Ordem de exibição (anel e painel): POSITIVOS primeiro, depois os
// negativos — a fileira não "pula" quando um efeito ruim entra no meio.
// Estável: dentro de cada grupo mantém a ordem original. Não muta.
export function sortEffectsForDisplay(effects: ActiveEffect[]): ActiveEffect[] {
  const positive: ActiveEffect[] = [];
  const rest: ActiveEffect[] = [];
  for (const effect of effects) {
    (getEffectDefinition(effect.effectId)?.polarity === "positive"
      ? positive
      : rest
    ).push(effect);
  }
  return [...positive, ...rest];
}
