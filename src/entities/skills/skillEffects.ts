import { SKILL_SPRITES } from "./skillSprites";

// Efeito visual de habilidade corpo a corpo tocando agora (v0.6) — corte,
// impacto, estocada... Só visual, nenhuma colisão/dano (isso é do
// castSkill.ts / enemySkillAI.ts, que só SPAWNAM o efeito no alvo).
export type SkillEffectInstance = {
  id: number;
  spriteKey: string;
  x: number; // mundo
  y: number;
  angle: number; // radianos, direção do golpe (só usado se o sprite rotaciona)
  elapsedMs: number;
};

let nextId = 0;

// Muta `effects` (é o `.current` de uma ref, mesmo padrão dos projéteis).
export function spawnSkillEffect(
  effects: SkillEffectInstance[],
  spriteKey: string | undefined,
  x: number,
  y: number,
  angle: number,
): void {
  if (!spriteKey || !SKILL_SPRITES[spriteKey]) return;
  effects.push({ id: nextId++, spriteKey, x, y, angle, elapsedMs: 0 });
}

// Avança o relógio de cada efeito e descarta os que já tocaram todos os
// frames. Devolve o MESMO array se nada mudou de tamanho — o loop só
// reatribui quando precisa.
export function tickSkillEffects(effects: SkillEffectInstance[], dtMs: number): SkillEffectInstance[] {
  if (effects.length === 0) return effects;
  const next: SkillEffectInstance[] = [];
  for (const effect of effects) {
    const cfg = SKILL_SPRITES[effect.spriteKey];
    if (!cfg) continue;
    const elapsedMs = effect.elapsedMs + dtMs;
    if (elapsedMs >= cfg.frames * cfg.frameMs) continue;
    next.push({ ...effect, elapsedMs });
  }
  return next;
}
