import type { SkillDefinition } from "../../skillTypes";

// CORTE (v0.6, parte 4 do sistema de combate) — habilidade comum de TIPO
// cortante: golpe em arco à frente, acerta todos no arco. Ligada ao tipo de
// arma, não à arma (espada e machado usam o mesmo Corte). Parte 14b: leva o
// ELEMENTO que o jogador escolheu no seletor (muda o sprite do golpe e soma ao
// medidor do elemento, além da Exaustão — o Guerreiro acumula os dois).
// Números do doc "Sistema de Combate": 120% de (dano do jogador + dano da
// arma), sem custo, recarga de 4 s.
export const CORTE: SkillDefinition = {
  id: "corte",
  name: "Corte",
  category: "cortante",
  description:
    "Golpe em arco à frente que atinge todos os inimigos no alcance. Leva o elemento escolhido.",
  damage: 0, // só o MONSTRO usa dano fixo (enemySkillAI.ts); o player usa damagePercent
  damagePercent: 120,
  cooldownMs: 4000,
  exhaustionGain: 20, // parte 7: soma ao medidor de Exaustão (provisório)
  meterGain: 20, // parte 14b: soma ao medidor do elemento em uso (igual à Exaustão, provisório)
  elementFollowsPlayer: true,
  elementSprites: {
    fogo: { spriteKey: "fx_corte_fogo" },
    agua: { spriteKey: "fx_corte_agua" },
    terra: { spriteKey: "fx_corte_terra" },
    vento: { spriteKey: "fx_corte_vento" },
  },
  requiredLevel: 1,
  color: "#dc2626",
  spriteKey: "fx_corte",
  iconSrc: "/assets/skills/icons/corte.png",
  range: "curto",
  rangeDistance: 2,
  areaShape: "arc",
  arcDegrees: 120, // provisório, ajustar testando
  rarity: "comum",
  compatibleClasses: ["guerreiro"],
};
