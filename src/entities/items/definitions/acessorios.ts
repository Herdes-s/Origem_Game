import type { ItemDefinition } from "../itemTypes";
import { SLIME_REGEN_PCT_PER_SECOND } from "../../combat/regeneration";

// Núcleos de chefão (v0.5) — dropados por bossGoblin/bossSlime (ver
// entities/enemies/goblin/goblin.ts e slime/slime.ts, campo `drop`).
// maxStack: 1 é proposital: cada núcleo carrega sua PRÓPRIA carga
// restante (campo `charge` no InventorySlot, ver itemTypes.ts) — dois
// núcleos do mesmo chefão NUNCA são a "mesma coisa" empilhável, cada um
// é uma instância independente com seu próprio desgaste.
//
// `raceId` aponta pra RACE_ATTRIBUTE_WEIGHTS (entities/enemies/
// raceConfigs.ts) — os 2 atributos primários com maior peso naquela
// raça são os que ganham o bônus permanente quando o núcleo quebra (ver
// entities/items/nucleo.ts). totalChargeMs e o efeito temporário foram
// decididos em conversa: 5 minutos de tempo de COMBATE (não tempo real
// ocioso — ver entities/combat/combatState.ts) até quebrar.
const NUCLEO_TOTAL_CHARGE_MS = 5 * 60 * 1000;

export const ACESSORIOS: Record<string, ItemDefinition> = {
  nucleo_goblin: {
    id: "nucleo_goblin",
    name: "Núcleo do Goblin",
    category: "acessorio",
    weight: 5,
    maxStack: 1,
    color: "#00ff00",
    iconSrc: "/assets/acessorios/nucleo_goblin.png",
    description:
      "Pulsa com fúria contida. Enquanto ativo, aumenta dano e velocidade de ataque em combate.",
    nucleo: {
      raceId: "goblin",
      totalChargeMs: NUCLEO_TOTAL_CHARGE_MS,
      temporaryEffect: {
        type: "furia",
        damageBonusPct: 20,
        attackSpeedBonusPct: 20,
      },
    },
  },

  nucleo_slime: {
    id: "nucleo_slime",
    name: "Núcleo do Slime",
    category: "acessorio",
    weight: 5,
    maxStack: 1,
    color: "#00ff00",
    iconSrc: "/assets/acessorios/nucleo_slime.png",
    description: `Gelatinoso e quente ao toque. Enquanto ativo, cura ${SLIME_REGEN_PCT_PER_SECOND}% da vida máxima por segundo em combate.`,
    nucleo: {
      raceId: "slime",
      totalChargeMs: NUCLEO_TOTAL_CHARGE_MS,
      temporaryEffect: {
        type: "healOverTime",
        hpMaxPctPerSecond: SLIME_REGEN_PCT_PER_SECOND,
      },
    },
  },

  // Lanterna (v0.6) — equipa na mão esquerda (ver equipment.ts →
  // canEquipInSlot) e ilumina ao redor do player enquanto estiver
  // equipada, sem gastar nada (sem óleo/carga). Raio em TILES.
  lanterna: {
    id: "lanterna",
    name: "Lanterna",
    category: "acessorio",
    weight: 3,
    maxStack: 1,
    color: "#fbbf24",
    iconSrc: "/assets/items/lanterna.png",
    description:
      "Ilumina uma área ao redor de quem a carrega. Equipe na mão esquerda.",
    lightSource: { radius: 4 },
  },
};
