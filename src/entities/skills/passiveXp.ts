import type { PlayerSkills } from "../player/playerSkills";
import { SKILL_XP_PER_USE, gainSkillXp } from "../player/playerSkills";
import { getEquippedPassives } from "./passiveBonuses";
import type { PassiveXpTrigger } from "./skillTypes";

// Passiva não é "usada", então ganha XP por EVENTO (v0.6): cada passiva
// declara o seu `passive.xpTrigger` (padrão "kill") e este é o ponto único
// que distribui — o GamePage chama quando o evento acontece (crítico
// acertado, abate, dano recebido; ver PassiveXpTrigger em skillTypes.ts).
// Só as passivas EQUIPADAS ganham (mesma regra de valer o bônus). Cada
// evento vale o mesmo XP de um uso de habilidade ativa (SKILL_XP_PER_USE);
// subir de nível continua sendo manual no Livro de Habilidades (ponto +
// XP cheia), igual às ativas. `count` = quantos eventos aconteceram juntos
// (ex: 2 abates no mesmo frame). Devolve o MESMO objeto se ninguém ganhou.
export function grantPassiveXp(skills: PlayerSkills, trigger: PassiveXpTrigger, count = 1): PlayerSkills {
  if (count <= 0) return skills;
  let next = skills;
  for (const { skillId, def } of getEquippedPassives(skills)) {
    if ((def.passive?.xpTrigger ?? "kill") !== trigger) continue;
    next = gainSkillXp(next, skillId, SKILL_XP_PER_USE * count);
  }
  return next;
}
