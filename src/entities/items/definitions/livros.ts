import type { ItemDefinition } from "../itemTypes";
import { SKILLS } from "../../skills/skillRegistry";

// LIVROS DE HABILIDADE (v0.6) — um livro pra CADA habilidade do registro
// (entities/skills/skillRegistry.ts), gerados daqui mesmo: habilidade nova
// ganha o livro dela sozinha, sem ninguém lembrar de criar o item. Ler o
// livro (botão "Ler" no inventário, ver GamePage → handleUseItem) consome
// ele e DESCOBRE a habilidade: só então ela aparece no Livro de
// Habilidades pra ser aprendida (ver PlayerSkills.discovered). A cor da
// capa/ícone segue a categoria da habilidade.
const BOOK_COLOR_BY_CATEGORY: Record<string, string> = {
  cortante: "#64748b",
  impacto: "#ea580c",
  penetrante: "#16a34a",
  magia: "#7c3aed",
  passiva: "#ca8a04",
};

export function bookIdForSkill(skillId: string): string {
  return `livro_${skillId}`;
}

export const LIVROS: Record<string, ItemDefinition> = Object.fromEntries(
  Object.values(SKILLS)
    .filter((skill) => !skill.monsterOnly) // habilidade só de monstro não tem livro
    .map((skill) => {
    const id = bookIdForSkill(skill.id);
    const def: ItemDefinition = {
      id,
      name: `Livro: ${skill.name}`,
      category: "livro",
      weight: 1,
      maxStack: 1,
      color: BOOK_COLOR_BY_CATEGORY[skill.category] ?? "#94a3b8",
      iconSrc: `/assets/items/livro_${skill.category}.png`,
      description: `Ler ensina a descobrir a habilidade ${skill.name}.`,
      teachesSkillId: skill.id,
    };
    return [id, def];
  }),
);
