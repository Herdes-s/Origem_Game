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
// Efeitos diferentes convivem lado a lado. Não muta o array recebido.
// `durationMultiplier` (v0.6): resistência do ESP — encurta a DURAÇÃO dos
// efeitos NEGATIVOS no momento em que são aplicados (1 = sem resistência);
// efeitos positivos ignoram.
export function applyEffect(
  effects: ActiveEffect[],
  effectId: string,
  durationMultiplier: number = 1,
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

  const next: ActiveEffect = { effectId, level, remainingMs };
  const rest = effects.filter((e) => e.effectId !== effectId);

  return { effects: [...rest, next], applied: { name: def.name, level } };
}

export type TickEffectsResult = {
  effects: ActiveEffect[];
  // Dano contínuo total a tirar do HP nesse tick (soma de todos os efeitos).
  damage: number;
  // true se algum efeito expirou nesse tick (a UI sincroniza na hora).
  expired: boolean;
};

// `damageMultiplier` (v0.6) escala só o dano dos efeitos NEGATIVOS — é
// por onde o ESP reduz queimadura/desidratação (1 = sem redução). A DURAÇÃO
// é encurtada no applyEffect.
export function tickEffects(
  effects: ActiveEffect[],
  dtMs: number,
  damageMultiplier: number = 1,
): TickEffectsResult {
  if (effects.length === 0) return { effects, damage: 0, expired: false };

  let damage = 0;
  let expired = false;
  const next: ActiveEffect[] = [];

  for (const effect of effects) {
    const def = getEffectDefinition(effect.effectId);
    if (!def) continue;

    const dps = def.levels[effect.level - 1]?.damagePerSecond ?? 0;
    damage +=
      ((dps * dtMs) / 1000) *
      (def.polarity === "negative" ? damageMultiplier : 1);

    const remainingMs = effect.remainingMs - dtMs;
    if (remainingMs <= 0) {
      expired = true;
      continue;
    }
    next.push({ ...effect, remainingMs });
  }

  return { effects: next, damage, expired };
}

// Produto de TODOS os `speedMultiplier` ativos (vários efeitos de
// lentidão ao mesmo tempo acumulam) — 1 = sem penalidade nenhuma.
export function getSpeedMultiplier(effects: ActiveEffect[]): number {
  let multiplier = 1;
  for (const effect of effects) {
    const def = getEffectDefinition(effect.effectId);
    const m = def?.levels[effect.level - 1]?.speedMultiplier;
    if (m !== undefined) multiplier *= m;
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
    if (m !== undefined) multiplier *= m;
  }
  return multiplier;
}

// Texto curto do que o efeito faz NO NÍVEL em que está (painel de efeitos)
// — vazio se o nível não tem número pra mostrar (overlays só visuais).
export function describeEffectLevel(effectId: string, level: number): string {
  const config = getEffectDefinition(effectId)?.levels[level - 1];
  if (!config) return "";
  const parts: string[] = [];
  if (config.damagePerSecond !== undefined)
    parts.push(`${config.damagePerSecond} de dano por segundo`);
  if (config.speedMultiplier !== undefined)
    parts.push(
      `velocidade −${Math.round((1 - config.speedMultiplier) * 100)}%`,
    );
  if (config.damageMultiplier !== undefined)
    parts.push(
      `dano causado −${Math.round((1 - config.damageMultiplier) * 100)}%`,
    );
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

// Efeito NEGATIVO no nível máximo da sua config (queimadura 5/5, cansaço
// 3/3...) — regra do jogo: enquanto existir um assim, TODAS as habilidades
// ATIVAS ficam travadas (passivas continuam valendo). Positivo nunca
// conta: os efeitos de núcleo têm 1 nível só e já nasceriam "no máximo".
export function isEffectAtMax(effect: ActiveEffect): boolean {
  const def = getEffectDefinition(effect.effectId);
  return def?.polarity === "negative" && effect.level >= def.levels.length;
}

export function areActiveSkillsLocked(effects: ActiveEffect[]): boolean {
  return effects.some(isEffectAtMax);
}
