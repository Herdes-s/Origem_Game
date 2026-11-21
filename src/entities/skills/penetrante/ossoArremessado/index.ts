import type { SkillDefinition } from "../../skillTypes";

// OSSO ARREMESSADO (v0.6, parte 9c do sistema de combate) — habilidade ATIVA
// do ESQUELETO, de TIPO penetrante e elemento TREVAS (escuridão): atira um osso
// à distância que causa 130% do dano do PRÓPRIO monstro e aplica o efeito de
// escuridão (a tela do alvo fica mais escura por 3 s — o efeito "trevas",
// com duração de 3 s). Recarga de 7 s. Sugestão do doc "Sistema de Combate"
// (ele ainda confirma).
//
// O PLAYER também aprende (livro_osso_arremessado, parte 10): 130% de (dano do
// jogador + dano da arma), e o inimigo atingido fica cego por 3 s (visão de
// perseguição reduzida). Exige arma penetrante, como a Perfuração. O MONSTRO
// usa o mesmo registro com monsterDamagePercent e escurece a tela do player.
// Sem lugar no jogo ainda (sem recompensa).
export const OSSO_ARREMESSADO: SkillDefinition = {
  id: "osso_arremessado",
  name: "Osso Arremessado",
  category: "penetrante",
  description: "Atira um osso afiado que fere e escurece a visão de quem for atingido.",
  damage: 0, // dano real é monsterDamagePercent
  damagePercent: 130, // player
  monsterDamagePercent: 130, // monstro
  appliesPlayerEffectOnLastHit: "trevas", // monstro: no projétil, aplicado quando o osso ACERTA o player
  blindsEnemyMs: 3000, // player: o inimigo atingido fica cego
  exhaustionGain: 20, // soma ao medidor de Exaustão (provisório)
  cooldownMs: 7000,
  requiredLevel: 1,
  color: "#e2e8f0",
  spriteKey: "fx_osso",
  impactSpriteKey: "fx_impacto_osso",
  iconSrc: "/assets/skills/icons/osso_arremessado.png",
  range: "longo",
  rangeDistance: 6, // provisório
  projectileSpeed: 5,
  element: "trevas",
  rarity: "comum",
  compatibleClasses: ["guerreiro"],
};
