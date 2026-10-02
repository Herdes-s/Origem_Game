import type { SkillElement } from "../skills/skillTypes";

// Qual efeito de status (ver effectRegistry.ts) cada elemento aplica —
// usado pelo backfire de habilidade em nível baixo (ver
// activateSkill.ts) e, no futuro, por qualquer ataque elemental que
// precise aplicar status em alguém.
export const ELEMENT_TO_EFFECT: Record<SkillElement, string> = {
  fogo: "queimadura",
  agua: "desidratacao",
  vento: "cansaco",
  terra: "fraqueza",
  luz: "cegueira",
  trevas: "escuridao",
};
