import type { SkillDefinition } from "../../skillTypes";

// CORTE (v0.6, parte 4 do sistema de combate) — habilidade comum de TIPO
// cortante: golpe em arco à frente, acerta todos no arco. Ligada ao tipo de
// arma, não à arma (espada e machado usam o mesmo Corte). Sem elemento por
// enquanto: o elemento do Guerreiro ainda não foi definido (então sem
// backfire elemental). Números do doc "Sistema de Combate": 120% de
// (dano do jogador + dano da arma), sem custo, recarga de 4 s.
export const CORTE: SkillDefinition = {
  id: "corte",
  name: "Corte",
  category: "cortante",
  description: "Golpe em arco à frente que atinge todos os inimigos no alcance.",
  damage: 0, // só o MONSTRO usa dano fixo (enemySkillAI.ts); o player usa damagePercent
  damagePercent: 120,
  cooldownMs: 4000,
  exhaustionGain: 20, // parte 7: soma ao medidor de Exaustão (provisório)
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
