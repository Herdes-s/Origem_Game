import type { SkillDefinition } from "../../skillTypes";

// RECONSTRUÇÃO (v0.6, parte 10) — a versão do PLAYER da passiva do Esqueleto:
// ao morrer, em vez disso fica 3 s imóvel e invulnerável e volta com 25% da
// vida máxima, UMA vez por vida (reabilita depois de uma morte de verdade).
// Efeito em gameLoopSteps.ts (tickChannelsPortalAndDeath e tickPlayerPassives).
// Ganha XP ao levar dano.
export const RECONSTRUCAO: SkillDefinition = {
  id: "reconstrucao",
  name: "Reconstrução",
  category: "passiva",
  description: "Passiva: ao morrer, fica 3 s imóvel e invulnerável e volta com 25% da vida (uma vez por vida).",
  damage: 0,
  cooldownMs: 0,
  requiredLevel: 1,
  color: "#e2e8f0",
  iconSrc: "/assets/skills/icons/reconstrucao.png",
  range: "curto",
  rangeDistance: 0,
  rarity: "comum",
  compatibleClasses: ["guerreiro", "mago"],
  passive: {
    xpTrigger: "damage_taken",
    reviveHpFraction: 0.25,
    reviveDelayMs: 3000,
  },
};
