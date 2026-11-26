import type { SkillDefinition } from "../../skillTypes";

// BOLA ELEMENTAL (v0.6, parte 14 — doc "Sistema de Combate: Decisões
// Confirmadas") — substitui a Bola de Água. Habilidade comum de TIPO mágico:
// projétil de longo alcance que explode em área, com o ELEMENTO que o jogador
// escolheu no seletor (Fogo, Água, Terra ou Vento — só os que ele tem mais de
// 10% de afinidade). O elemento muda o sprite, o efeito positivo (Ímpeto,
// Renovação, Firmeza, Leveza) e o medidor que sobe (e a sobrecarga dele).
// Dano, custo, recarga e área são iguais pra todo elemento e todo Mago: os
// mesmos números da antiga Bola de Água (110% de jogador + cajado, 20 de mana,
// recarga de 7 s). Só o player usa (o Goblin Chefão não usa mais).
//
// A força do efeito e o ganho de medidor por AFINIDADE (secundário mais fraco)
// entram na parte 14b; por enquanto todo elemento vale com força cheia.
export const BOLA_ELEMENTAL: SkillDefinition = {
  id: "bola_elemental",
  name: "Bola Elemental",
  category: "magia",
  description:
    "Projétil do elemento escolhido que explode em área ao atingir o alvo.",
  damage: 0, // só o MONSTRO usa dano fixo; o player usa damagePercent
  damagePercent: 110,
  cooldownMs: 7000,
  requiredLevel: 1,
  color: "#cbd5e1",
  // Padrão (Água) — o que vale de verdade vem de elementSprites, pelo elemento
  // escolhido.
  spriteKey: "fx_magia_agua",
  impactSpriteKey: "fx_explosao_agua",
  iconSrc: "/assets/skills/icons/bola_elemental.png",
  range: "longo",
  rangeDistance: 6,
  projectileSpeed: 6,
  explosionRadius: 1.5, // provisório, ajustar testando
  element: "agua",
  elementFollowsPlayer: true,
  elementSprites: {
    fogo: { spriteKey: "fx_magia_fogo", impactSpriteKey: "fx_explosao_fogo" },
    agua: { spriteKey: "fx_magia_agua", impactSpriteKey: "fx_explosao_agua" },
    terra: { spriteKey: "fx_magia_terra", impactSpriteKey: "fx_explosao_terra" },
    vento: { spriteKey: "fx_magia_vento", impactSpriteKey: "fx_explosao_vento" },
  },
  meterGain: 15, // +15 no medidor do elemento usado; aplica o efeito positivo dele
  manaCost: 20,
  // Preparação de 0,6 s — o player precisa ficar parado carregando.
  telegraphMs: 600,
  rarity: "comum",
  compatibleClasses: ["mago"],
};
