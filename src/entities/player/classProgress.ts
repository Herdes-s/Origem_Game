// Progresso da CLASSE (v0.6, parte 10) — separado de PlayerProgress de
// propósito: zera ao trocar de classe (ver GamePage → handleChooseClass),
// enquanto o level do PERSONAGEM nunca regride por isso. Ganha XP junto
// com o XP de personagem (mesma fonte, ver GamePage → handleXpGained),
// só que com o PRÓPRIO contador de level/pontos — é daqui que vêm os
// pontos de habilidade e quantos slots ativos já destravaram (ver
// playerSkills.ts → countUnlockedActiveSlots), não mais do level do
// personagem (isso era só o placeholder das partes 5-6).
import { xpRequiredForLevel } from "./playerProgress";

export type ClassProgress = {
  level: number;
  xp: number;
  xpToNextLevel: number;
  skillPoints: number;
};

export const DEFAULT_CLASS_PROGRESS: ClassProgress = {
  level: 1,
  xp: 0,
  xpToNextLevel: xpRequiredForLevel(1),
  skillPoints: 0,
};

// Mesmo ponto por level do personagem (SKILL_POINTS_PER_LEVEL, ver
// playerProgress.ts) — placeholder até um passe de balanceamento mudar.
const SKILL_POINTS_PER_CLASS_LEVEL = 1;

export function gainClassXp(progress: ClassProgress, amount: number): ClassProgress {
  let { level, xp, xpToNextLevel, skillPoints } = progress;
  xp += amount;

  while (xp >= xpToNextLevel) {
    xp -= xpToNextLevel;
    level += 1;
    skillPoints += SKILL_POINTS_PER_CLASS_LEVEL;
    xpToNextLevel = xpRequiredForLevel(level);
  }

  return { level, xp, xpToNextLevel, skillPoints };
}
