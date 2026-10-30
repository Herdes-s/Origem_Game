import type { PlayerAttributes, DerivedPlayerStats } from "./playerAttributes";
import { computeDerivedStats } from "./playerAttributes";
import type { PlayerSkills } from "./playerSkills";
import type { ActiveEffect } from "../effects/effectTypes";
import {
  getDamageMultiplier,
  getSpeedMultiplier,
} from "../effects/activeEffects";
import { applyPassiveBonuses } from "../skills/passiveBonuses";
import { getWeaponDamageBonus } from "../combat/weaponDamageBonus";
import type { FuriaMultipliers } from "../items/nucleo";

// FICHA TOTAL do player (v0.6) — UM lugar só que sabe somar todas as
// fontes de stat: atributos (FOR/DES/CON/RES/Precisão/Peso...), passivas
// equipadas, arma/ferramenta na mão, fúria do núcleo (só em combate) e
// efeitos de status (lentidão). Antes cada lugar refazia parte da conta
// (loop de combate de um jeito, painel de status de outro) e os números
// podiam divergir; agora o game loop e o painel chamam as MESMAS funções
// daqui. Mudou uma fonte de stat? Muda aqui e os dois acompanham.
export type { FuriaMultipliers };

// 1) Stats de BASE: atributos (já com a penalidade de peso) + passivas.
// É o que vale pra vida/mana máxima, defesa, redução de efeitos — coisas
// que a arma e a fúria NÃO mexem de propósito (vida máxima não pode mudar
// com um buff temporário).
export function computeBaseStats(
  attributes: PlayerAttributes,
  skills: PlayerSkills,
): DerivedPlayerStats {
  return applyPassiveBonuses(computeDerivedStats(attributes), skills);
}

// 2) Stats de COMBATE: base + bônus fixo da arma/ferramenta na mão direita
// (somado ANTES da fúria, então a fúria também potencializa esse bônus) +
// fúria do núcleo, se estiver ativa (só em combate). Devolve objeto novo.
export function applyCombatModifiers(
  stats: DerivedPlayerStats,
  handRightItemId: string | null | undefined,
  furia: FuriaMultipliers | null,
  // Fraqueza etc. (getDamageMultiplier) — multiplica o dano FINAL, depois da
  // arma e da fúria. 1 = sem penalidade.
  effectsDamageMultiplier = 1,
): DerivedPlayerStats {
  const weaponBonus = getWeaponDamageBonus(handRightItemId);
  const withWeapon =
    weaponBonus > 0 ? { ...stats, damage: stats.damage + weaponBonus } : stats;
  const withFuria = furia
    ? {
        ...withWeapon,
        damage: withWeapon.damage * furia.damageMultiplier,
        attackCooldown: withWeapon.attackCooldown / furia.attackSpeedMultiplier,
      }
    : withWeapon;
  if (effectsDamageMultiplier === 1) return withFuria;
  return { ...withFuria, damage: withFuria.damage * effectsDamageMultiplier };
}

export type TotalStatsSources = {
  attributes: PlayerAttributes;
  skills: PlayerSkills;
  handRightItemId: string | null | undefined;
  // null = fúria desligada (sem núcleo de fúria, ou fora de combate).
  furia: FuriaMultipliers | null;
  effects: ActiveEffect[];
};

export type TotalStats = {
  base: DerivedPlayerStats; // atributos + passivas
  combat: DerivedPlayerStats; // base + arma + fúria — o que o combate usa
  weaponBonus: number; // dano fixo da arma/ferramenta (já somado em combat.damage)
  furia: FuriaMultipliers | null;
  passiveCritChance: number; // quanto de chance de crítico as passivas ADICIONARAM (pontos, ex 0.005)
  passiveCritDamage: number; // quanto de multiplicador de crítico as passivas ADICIONARAM
  effectsSpeedMultiplier: number; // produto da lentidão dos efeitos ativos (1 = nenhuma)
  effectsDamageMultiplier: number; // produto da fraqueza dos efeitos ativos (1 = nenhuma)
  moveSpeed: number; // velocidade REAL andando: base.speed × lentidão dos efeitos
};

export function computeTotalStats(src: TotalStatsSources): TotalStats {
  const rawStats = computeDerivedStats(src.attributes);
  const base = applyPassiveBonuses(rawStats, src.skills);
  const effectsDamageMultiplier = getDamageMultiplier(src.effects);
  const combat = applyCombatModifiers(
    base,
    src.handRightItemId,
    src.furia,
    effectsDamageMultiplier,
  );
  const effectsSpeedMultiplier = getSpeedMultiplier(src.effects);
  return {
    base,
    combat,
    weaponBonus: getWeaponDamageBonus(src.handRightItemId),
    furia: src.furia,
    passiveCritChance: base.critChance - rawStats.critChance,
    passiveCritDamage:
      base.critDamageMultiplier - rawStats.critDamageMultiplier,
    effectsSpeedMultiplier,
    effectsDamageMultiplier,
    moveSpeed: base.speed * effectsSpeedMultiplier,
  };
}
