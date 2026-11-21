import { SLIME_REGEN_PCT_PER_SECOND } from "../../../combat/regeneration";
import type { SkillDefinition } from "../../skillTypes";

// REGENERAÇÃO (v0.6, parte 10) — a versão do PLAYER da passiva do Slime: cura
// 2% da vida máxima por segundo (a mesma constante do Núcleo de Slime, ver
// combat/regeneration.ts), PAUSADA enquanto houver o efeito Queimadura (o doc
// do Slime pausa com queimadura ou Impacto; só a queimadura existe pro
// player). Efeito em gameLoopSteps.ts → tickPlayerPassives. O nível só rende
// XP por enquanto (ganha ao levar dano). Livro: livro_regeneracao, sem
// recompensa que o dê ainda.
export const REGENERACAO: SkillDefinition = {
  id: "regeneracao",
  name: "Regeneração",
  category: "passiva",
  description: "Passiva: cura 2% da vida máxima por segundo, exceto enquanto estiver queimando.",
  damage: 0,
  cooldownMs: 0,
  requiredLevel: 1,
  color: "#4ade80",
  iconSrc: "/assets/skills/icons/regeneracao.png",
  range: "curto",
  rangeDistance: 0,
  rarity: "comum",
  compatibleClasses: ["guerreiro", "mago"],
  passive: {
    xpTrigger: "damage_taken",
    regenPctPerSecond: SLIME_REGEN_PCT_PER_SECOND,
  },
};
