import type { SkillDefinition } from "../../skillTypes";

// OSSO ARREMESSADO (v0.6, parte 9c do sistema de combate) — habilidade ATIVA
// do ESQUELETO, de TIPO penetrante e elemento TREVAS (escuridão): atira um osso
// à distância que causa 130% do dano do PRÓPRIO monstro e aplica o efeito de
// escuridão (a tela do alvo fica mais escura por 3 s — o efeito "trevas",
// com duração de 3 s). Recarga de 7 s. Sugestão do doc "Sistema de Combate"
// (ele ainda confirma).
//
// SÓ de monstro (monsterOnly), sem livro. Dano em % do dano do monstro
// (monsterDamagePercent); como as outras habilidades de monstro, ignora a
// defesa do player. A arte do osso não existe: o projétil usa o sprite de
// perfuração (placeholder).
export const OSSO_ARREMESSADO: SkillDefinition = {
  id: "osso_arremessado",
  name: "Osso Arremessado",
  category: "penetrante",
  description: "Atira um osso afiado que fere e escurece a visão de quem for atingido.",
  damage: 0, // dano real é monsterDamagePercent
  monsterOnly: true,
  monsterDamagePercent: 130,
  appliesPlayerEffectOnLastHit: "trevas", // no projétil: aplicado quando o osso ACERTA
  cooldownMs: 7000,
  requiredLevel: 1,
  color: "#e2e8f0",
  spriteKey: "fx_penetrante",
  impactSpriteKey: "fx_penetrante",
  iconSrc: "/assets/skills/icons/perfuracao.png",
  range: "longo",
  rangeDistance: 6, // provisório
  projectileSpeed: 5,
  element: "trevas",
  rarity: "comum",
  compatibleClasses: [], // ninguém aprende
};
