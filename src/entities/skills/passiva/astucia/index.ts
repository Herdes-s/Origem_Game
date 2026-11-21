import type { SkillDefinition } from "../../skillTypes";

// ASTÚCIA (v0.6, parte 10) — a versão do PLAYER da passiva do Goblin: 15% de
// chance de ESQUIVAR de golpe FÍSICO DIRETO de inimigo (o toque do monstro e as
// habilidades de corpo a corpo dele, como o Combate). NÃO vale contra projétil
// nem magia. Ganha XP a cada esquiva (xpTrigger "dodge").
export const ASTUCIA: SkillDefinition = {
  id: "astucia",
  name: "Astúcia",
  category: "passiva",
  description: "Passiva: 15% de chance de esquivar de golpes físicos diretos de inimigos.",
  damage: 0,
  cooldownMs: 0,
  requiredLevel: 1,
  color: "#93c5fd",
  iconSrc: "/assets/skills/icons/astucia.png",
  range: "curto",
  rangeDistance: 0,
  rarity: "comum",
  compatibleClasses: ["guerreiro", "mago"],
  passive: {
    xpTrigger: "dodge",
    dodgeChance: 0.15,
  },
};
