import { getClassDefinition } from "../classes/classRegistry";
import type { SkillDefinition } from "./skillTypes";

// Quanto do poder de uma habilidade a classe ATUAL deixa passar (v0.6,
// parte 10) — null = BLOQUEADA, não pode nem usar (hoje só acontece com
// Aventureiro tentando usar habilidade não-comum, já que ele só aceita
// `allowedRarities: ["comum"]`, ver classRegistry.ts). 1 = 100% do poder
// (classe compatível, ver SkillDefinition.compatibleClasses). 0.5 = 50%
// (classe incompatível) — inclui o próprio Aventureiro usando uma
// comum, que SEMPRE fica em 70%, não importa a lista de compatíveis.
export function getSkillPowerMultiplier(classId: string, skill: SkillDefinition): number | null {
  const classDef = getClassDefinition(classId);

  if (classDef?.allowedRarities && !classDef.allowedRarities.includes(skill.rarity)) {
    return null;
  }

  if (classId === "aventureiro") return 0.7;

  return skill.compatibleClasses.includes(classId) ? 1 : 0.5;
}

// Se usar com a classe atual conta como "classe errada" pra fins de
// backfire dobrado (ver activateSkill.ts) — Aventureiro nunca dobra (a
// penalidade dele já é o 70%, não a troca 50/100).
export function isWrongClassForSkill(classId: string, skill: SkillDefinition): boolean {
  if (classId === "aventureiro") return false;
  return !skill.compatibleClasses.includes(classId);
}
