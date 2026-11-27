import type { SkillDefinition } from "../../skillTypes";

// IMPACTO (v0.6, parte 4) — habilidade comum de TIPO impacto: golpe forte em
// UM alvo que atordoa por 1 s. Exige mão vazia (punhos) ou arma de impacto.
// Leva o elemento escolhido pelo jogador (parte 14b, ver Corte). Doc: 180% de
// (jogador + arma), sem custo, recarga de 10 s.
export const IMPACTO: SkillDefinition = {
  id: "impacto",
  name: "Impacto",
  category: "impacto",
  description:
    "Golpe pesado que atordoa o inimigo por 1 segundo. Leva o elemento escolhido.",
  damage: 0, // só o MONSTRO usa dano fixo; o player usa damagePercent
  damagePercent: 180,
  cooldownMs: 10000,
  exhaustionGain: 35, // parte 7: soma ao medidor de Exaustão (provisório)
  meterGain: 35, // parte 14b: soma ao medidor do elemento em uso (igual à Exaustão, provisório)
  elementFollowsPlayer: true,
  elementSprites: {
    fogo: { spriteKey: "fx_impacto_fogo" },
    agua: { spriteKey: "fx_impacto_agua" },
    terra: { spriteKey: "fx_impacto_terra" },
    vento: { spriteKey: "fx_impacto_vento" },
  },
  requiredLevel: 1,
  color: "#92400e",
  spriteKey: "fx_impacto",
  iconSrc: "/assets/skills/icons/impacto.png",
  range: "curto",
  rangeDistance: 2,
  stunMs: 1000,
  pausesRegenMs: 3000, // parte 9: pausa a Regeneração do Slime por 3 s
  rarity: "comum",
  compatibleClasses: ["guerreiro"],
};
