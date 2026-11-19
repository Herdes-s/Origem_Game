import type { SkillDefinition } from "../../skillTypes";

// BOLA DE ÁGUA (v0.6, parte 4) — habilidade comum de TIPO mágico: projétil
// de longo alcance que explode em área, elemento ÁGUA (fixo). Doc: 110% de
// (jogador + arma), 20 de mana, recarga de 7 s. O medidor de elemento
// (+15, Desidratação em 100) e o efeito positivo Renovação são da parte 5.
//
// O goblin chefão também usa esta habilidade (entities/enemies/goblin):
// monstro lê só `damage` (fixo), NÃO damagePercent, até a parte 9 trocar o
// dano de monstro por % do dano dele. Por isso `damage` continua 12 aqui — é
// o mesmo valor da antiga Bola de Teste, o chefão não muda.
export const BOLA_DE_AGUA: SkillDefinition = {
  id: "bola_de_agua",
  name: "Bola de Água",
  category: "magia",
  description: "Projétil de água que explode em área ao atingir o alvo.",
  damage: 12, // só o MONSTRO (ver acima)
  damagePercent: 110,
  cooldownMs: 7000,
  requiredLevel: 1,
  color: "#0ea5e9",
  spriteKey: "fx_magia_agua",
  impactSpriteKey: "fx_explosao_agua",
  iconSrc: "/assets/skills/icons/bola_de_agua.png",
  range: "longo",
  rangeDistance: 6,
  projectileSpeed: 6,
  explosionRadius: 1.5, // provisório, ajustar testando
  element: "agua",
  meterGain: 15, // +15 no medidor de Água (Desidratação em 100); aplica Renovação
  manaCost: 20,
  // Preparação de 0,6s (mesmo valor do padrão do monstro, então o goblin
  // chefão não muda) — o player precisa ficar parado carregando.
  telegraphMs: 600,
  rarity: "comum",
  compatibleClasses: ["mago"],
};
