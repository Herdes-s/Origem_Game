import type { SkillDefinition } from "../../skillTypes";

// PERFURAÇÃO (v0.6, parte 4) — habilidade comum de TIPO penetrante: estocada
// em linha que atravessa todos os alvos. Exige arma penetrante (picareta
// hoje; lança no futuro). Sem elemento por enquanto (ver Corte). Doc: 150%
// de (jogador + arma), sem custo, recarga de 8 s.
export const PERFURACAO: SkillDefinition = {
  id: "perfuracao",
  name: "Perfuração",
  category: "penetrante",
  description: "Estocada em linha que atravessa todos os inimigos à frente.",
  damage: 0, // só o MONSTRO usa dano fixo; o player usa damagePercent
  damagePercent: 150,
  cooldownMs: 8000,
  exhaustionGain: 30, // parte 7: soma ao medidor de Exaustão (provisório)
  requiredLevel: 1,
  color: "#334155",
  spriteKey: "fx_penetrante",
  iconSrc: "/assets/skills/icons/perfuracao.png",
  range: "curto",
  rangeDistance: 3, // comprimento da linha, provisório
  areaShape: "line",
  lineWidth: 1, // provisório
  rarity: "comum",
  compatibleClasses: ["guerreiro"],
};
