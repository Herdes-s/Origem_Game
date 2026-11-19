import type { SkillElement } from "../skills/skillTypes";

// Os dois efeitos de cada elemento (v0.6, parte 5 do sistema de combate —
// doc "Sistema de Combate", tabela de elementos):
//  - positive: entra ao USAR uma habilidade do elemento, dura 4 s;
//  - negative: entra quando o medidor do elemento chega a 100 (excesso) e
//    dura até ele baixar (ver elementMeter.ts).
// Substitui o antigo ELEMENT_TO_EFFECT (backfire de habilidade em nível
// baixo, que saiu com o medidor).
export const ELEMENT_EFFECTS: Record<
  SkillElement,
  { positive: string; negative: string }
> = {
  luz: { positive: "clareza", negative: "cegueira" },
  trevas: { positive: "sombra", negative: "trevas" },
  fogo: { positive: "impeto", negative: "queimadura" },
  agua: { positive: "renovacao", negative: "desidratacao" },
  terra: { positive: "firmeza", negative: "fraqueza" },
  vento: { positive: "leveza", negative: "cansaco" },
};
