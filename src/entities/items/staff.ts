import { TILE_SIZE } from "../../data/map";
import { getItemDefinition } from "./itemRegistry";
import { WEAPON_STATS, weaponReachPx } from "./weaponStats";
import { METER_COLOR } from "../effects/elementMeter";
import type { PrimaryElement } from "../affinity/affinity";

// ATAQUE BÁSICO DE CAJADO (v0.6) — arma de categoria "magia": em vez do
// golpe corpo a corpo, o ataque normal solta uma pequena bola de energia
// em linha reta (mesmo sistema de projétil das habilidades, ver
// updateProjectiles.ts) com DANO MÁGICO: (dano do jogador + dano do cajado)
// (o dano do jogador aqui é o MÁGICO, INT × 1,5, não o físico), sofre fraqueza, ganha a fúria do núcleo e
// pode critar. Usa a animação de soco por enquanto (o cajado não tem sprite
// de ataque próprio) e o intervalo de ataque do cajado (weaponStats.ts).
// Tabela por itemId (mesmo padrão de WEAPON_STATS): cajado novo = uma
// entrada aqui + uma em weaponStats.ts. Dano e alcance vêm de weaponStats.ts
// (números do documento de combate); aqui ficam só os do projétil.
export type StaffAttackConfig = {
  damage: number; // dano do CAJADO (vem de weaponStats.ts), somado ao dano do jogador antes de INT/fraqueza/fúria
  // Mana gasta por tiro (parte 15 — doc "Sistema de Combate: Decisões
  // Confirmadas": "toda magia gasta mana, inclusive o ataque básico do Mago").
  // Sem mana suficiente o tiro não sai. Valor provisório, a confirmar nos testes.
  manaCost: number;
  projectileSpeed: number; // px por frame de referência
  rangeTiles: number; // alcance máximo, em tiles
  color: string; // cor do projétil quando o sprite não carrega
  spriteKey: string; // ver SKILL_SPRITES (kind "projectile")
  impactSpriteKey: string; // ver SKILL_SPRITES (kind "effect") — explosão ao acertar
};

export const STAFF_ATTACK: Record<string, StaffAttackConfig> = {
  cajado: {
    damage: WEAPON_STATS.cajado.damage,
    manaCost: 2, // 1 tiro a cada 0,8 s = 2,5 mana/s (a regeneração inicial é 1,5/s)
    projectileSpeed: 7,
    rangeTiles: weaponReachPx(WEAPON_STATS.cajado) / TILE_SIZE,
    color: "#c4b5fd",
    spriteKey: "fx_energia_cajado",
    impactSpriteKey: "fx_explosao_energia",
  },
};

export function getStaffAttack(
  itemId: string | null | undefined,
): StaffAttackConfig | null {
  if (!itemId) return null;
  return STAFF_ATTACK[itemId] ?? null;
}

// Sprites do tiro pro elemento escolhido (parte 14): SÓ o visual muda — o tiro
// básico não aplica efeito do elemento nem sobe medidor. Chaves em skillSprites.ts.
export function getStaffShotLook(
  element: PrimaryElement,
): { spriteKey: string; impactSpriteKey: string; color: string } {
  return {
    spriteKey: `fx_energia_cajado_${element}`,
    impactSpriteKey: `fx_explosao_cajado_${element}`,
    color: METER_COLOR[element],
  };
}

export function staffRangePx(config: StaffAttackConfig): number {
  return config.rangeTiles * TILE_SIZE;
}

// Que tipo de arma estava na mão no momento de um ABATE — usado pelas
// missões de troca de classe (entities/quests/classChangeMission.ts).
// "staff" = arma de categoria "magia" (cajado); "other" = qualquer outra
// coisa, inclusive punho vazio.
// Parte 20: "bow" = arco na mão (categoria "projetil") — a missão do Arqueiro.
export type KillWeapon = "staff" | "bow" | "other";

export function getKillWeapon(
  handRightItemId: string | null | undefined,
): KillWeapon {
  if (!handRightItemId) return "other";
  const category = getItemDefinition(handRightItemId)?.weaponCategory;
  if (category === "magia") return "staff";
  if (category === "projetil") return "bow";
  return "other";
}
