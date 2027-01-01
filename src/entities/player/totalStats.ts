import { getStaffAttack } from "../items/staff";
import type { PlayerAttributes, DerivedPlayerStats } from "./playerAttributes";
import { computeDerivedStats } from "./playerAttributes";
import type { PlayerSkills } from "./playerSkills";
import type { ActiveEffect } from "../effects/effectTypes";
import {
  getDamageMultiplier,
  applyEffectAttributes,
  getDefenseMultiplier,
  getSpeedMultiplier,
} from "../effects/activeEffects";
import { applyPassiveBonuses } from "../skills/passiveBonuses";
import {
  MIN_ATTACK_COOLDOWN,
  SCALING,
} from "../combat/attributeFormulas";
import {
  getWeaponStats,
  weaponIntervalFrames,
} from "../items/weaponStats";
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
  // Efeitos ativos: a Exaustão (parte 7) tira % de FOR/DES enquanto dura. Sem
  // efeitos = atributos como estão. Atenção: quem lê `attributes.primary.des`
  // direto (intervalo de ataque) precisa passar pelo applyEffectAttributes
  // também — o loop e o painel já fazem.
  effects: ActiveEffect[] = [],
  // Defesa das peças de ARMADURA vestidas (items/armor.ts, getEquippedArmorDefense):
  // soma na defesa da RES, antes de qualquer multiplicador (Firmeza). 0 = sem armadura.
  armorDefense: number = 0,
): DerivedPlayerStats {
  const stats = applyPassiveBonuses(
    computeDerivedStats(applyEffectAttributes(attributes, effects)),
    skills,
  );
  return armorDefense === 0
    ? stats
    : { ...stats, defense: stats.defense + armorDefense };
}

// Frames entre ataques com a arma da mão direita: intervalo da arma (mão
// vazia = punhos) menos o bônus de DES, com o piso de sempre.
export function computeAttackCooldown(
  handRightItemId: string | null | undefined,
  des: number,
): number {
  return Math.max(
    MIN_ATTACK_COOLDOWN,
    weaponIntervalFrames(getWeaponStats(handRightItemId)) -
      des * SCALING.cooldownReductionPerDes,
  );
}

// 2) Stats de COMBATE: base + arma da mão direita (mão vazia = punhos) +
// fúria do núcleo, se estiver ativa (só em combate). Devolve objeto novo.
// Dano = dano do jogador (FOR) + dano da arma, e o intervalo entre ataques
// vem da arma (DES só encurta) — tabela em items/weaponStats.ts. A arma
// entra ANTES da fúria, então a fúria também potencializa o dano dela.
export function applyCombatModifiers(
  stats: DerivedPlayerStats,
  handRightItemId: string | null | undefined,
  furia: FuriaMultipliers | null,
  // DES do player (atributo) — o intervalo vem da arma, então o bônus de DES
  // é aplicado aqui, não mais em computeDerivedCombatStats.
  des: number,
  // Fraqueza etc. (getDamageMultiplier) — multiplica o dano FINAL, depois da
  // arma e da fúria. 1 = sem penalidade.
  effectsDamageMultiplier = 1,
): DerivedPlayerStats {
  const weapon = getWeaponStats(handRightItemId);
  const withWeapon = {
    ...stats,
    damage: stats.damage + weapon.damage,
    attackCooldown: computeAttackCooldown(handRightItemId, des),
  };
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
  // Defesa da armadura vestida (parte da armadura de ferro); ausente = 0.
  armorDefense?: number;
};

export type TotalStats = {
  base: DerivedPlayerStats; // atributos + passivas
  combat: DerivedPlayerStats; // base + arma + fúria — o que o combate usa
  weaponDamage: number; // dano da arma na mão (punhos se vazia), já somado em combat.damage
  // DANO TOTAL de cada tipo (parte 12), o que cada golpe leva de base ANTES do
  // % da habilidade, crítico e defesa do inimigo: físico = FOR × 1,5 + dano da
  // arma de corpo a corpo (cajado na mão: sem arma, o cajado é da magia);
  // mágico = INT × 1,5 + dano do cajado (0 sem cajado). Os dois já com a fúria
  // do núcleo e os efeitos (fraqueza, ímpeto, dividido).
  physicalDamageTotal: number;
  magicDamageTotal: number;
  holdingStaff: boolean; // cajado na mão direita
  weaponCooldown: number; // frames entre ataques com a arma atual e o DES, antes da fúria
  furia: FuriaMultipliers | null;
  passiveCritChance: number; // quanto de chance de crítico as passivas ADICIONARAM (pontos, ex 0.005)
  passiveCritDamage: number; // quanto de multiplicador de crítico as passivas ADICIONARAM
  effectsSpeedMultiplier: number; // produto da lentidão dos efeitos ativos (1 = nenhuma)
  effectsDamageMultiplier: number; // produto da fraqueza/ímpeto dos efeitos ativos (1 = nenhum)
  effectsDefenseMultiplier: number; // produto da firmeza dos efeitos ativos (1 = nenhum), já aplicado em combat.defense
  moveSpeed: number; // velocidade REAL andando: base.speed × lentidão dos efeitos
};

export function computeTotalStats(rawSrc: TotalStatsSources): TotalStats {
  // Atributos JÁ com a Exaustão (e o que mais mexer em atributo) — tudo
  // abaixo (dano de FOR, intervalo de DES, velocidade) usa estes.
  const src = {
    ...rawSrc,
    attributes: applyEffectAttributes(rawSrc.attributes, rawSrc.effects),
  };
  const rawStats = computeDerivedStats(src.attributes);
  const passiveBase = applyPassiveBonuses(rawStats, src.skills);
  // Armadura vestida: a defesa dela entra na defesa de base (e portanto na
  // Firmeza, que multiplica depois).
  const base = src.armorDefense
    ? { ...passiveBase, defense: passiveBase.defense + src.armorDefense }
    : passiveBase;
  const effectsDamageMultiplier = getDamageMultiplier(src.effects);
  const combat = applyCombatModifiers(
    base,
    src.handRightItemId,
    src.furia,
    src.attributes.primary.des,
    effectsDamageMultiplier,
  );
  const staff = getStaffAttack(src.handRightItemId);
  const effectsSpeedMultiplier = getSpeedMultiplier(src.effects);
  // Firmeza (e qualquer efeito com defenseMultiplier) soma na DEFESA total.
  const effectsDefenseMultiplier = getDefenseMultiplier(src.effects);
  return {
    base,
    combat: { ...combat, defense: combat.defense * effectsDefenseMultiplier },
    weaponDamage: getWeaponStats(src.handRightItemId).damage,
    physicalDamageTotal:
      (base.damage + (staff ? 0 : getWeaponStats(src.handRightItemId).damage)) *
      (src.furia?.damageMultiplier ?? 1) *
      effectsDamageMultiplier,
    magicDamageTotal:
      (base.magicDamage + (staff?.damage ?? 0)) *
      (src.furia?.damageMultiplier ?? 1) *
      effectsDamageMultiplier,
    holdingStaff: staff !== null,
    weaponCooldown: computeAttackCooldown(src.handRightItemId, src.attributes.primary.des),
    furia: src.furia,
    passiveCritChance: base.critChance - rawStats.critChance,
    passiveCritDamage:
      base.critDamageMultiplier - rawStats.critDamageMultiplier,
    effectsSpeedMultiplier,
    effectsDamageMultiplier,
    effectsDefenseMultiplier,
    moveSpeed: base.speed * effectsSpeedMultiplier,
  };
}

// ── ORIGEM DOS VALORES (v0.7) ────────────────────────────────────────────
// Mesma conta de computeTotalStats, mas devolvendo de ONDE vem cada parte do
// número (atributos, passivas, arma/cajado, armadura, fúria, efeitos) — pra
// janela de Status mostrar "Dano 25 = Atributos 15 + Arma 10" e dar pra
// depurar o balanceamento.
export type StatOrigin = { label: string; value: number };
export type StatBreakdownRow = {
  key: "damage" | "magicDamage" | "defense" | "speed" | "crit";
  label: string;
  unit: string;
  total: number;
  parts: StatOrigin[];
};

export function computeStatBreakdown(rawSrc: TotalStatsSources): StatBreakdownRow[] {
  const attrs = applyEffectAttributes(rawSrc.attributes, rawSrc.effects);
  const raw = computeDerivedStats(attrs);
  const total = computeTotalStats(rawSrc);
  const base = total.base;
  const weapon = getWeaponStats(rawSrc.handRightItemId).damage;
  const staff = getStaffAttack(rawSrc.handRightItemId);
  const furiaMult = rawSrc.furia?.damageMultiplier ?? 1;
  const effMult = total.effectsDamageMultiplier;
  const keep = (parts: StatOrigin[]) =>
    parts.filter((p, i) => i === 0 || Math.abs(p.value) > 0.0001);

  const physSub = base.damage + (staff ? 0 : weapon);
  const physFuria = physSub * furiaMult;
  const magSub = base.magicDamage + (staff?.damage ?? 0);
  const magFuria = magSub * furiaMult;

  return [
    {
      key: "damage",
      label: "Dano físico",
      unit: "",
      total: total.physicalDamageTotal,
      parts: keep([
        { label: "Atributos", value: raw.damage },
        { label: "Passivas", value: base.damage - raw.damage },
        { label: rawSrc.handRightItemId ? "Arma" : "Punhos", value: staff ? 0 : weapon },
        { label: "Fúria", value: physFuria - physSub },
        { label: "Efeitos", value: physFuria * effMult - physFuria },
      ]),
    },
    {
      key: "magicDamage",
      label: "Dano mágico",
      unit: "",
      total: total.magicDamageTotal,
      parts: keep([
        { label: "Atributos", value: raw.magicDamage },
        { label: "Passivas", value: base.magicDamage - raw.magicDamage },
        { label: "Cajado", value: staff?.damage ?? 0 },
        { label: "Fúria", value: magFuria - magSub },
        { label: "Efeitos", value: magFuria * effMult - magFuria },
      ]),
    },
    {
      key: "defense",
      label: "Defesa",
      unit: "",
      total: total.combat.defense,
      parts: keep([
        { label: "Atributos", value: raw.defense },
        { label: "Passivas", value: passiveDefense(base.defense, raw.defense, rawSrc.armorDefense ?? 0) },
        { label: "Armadura", value: rawSrc.armorDefense ?? 0 },
        { label: "Efeitos", value: total.combat.defense - base.defense },
      ]),
    },
    {
      key: "speed",
      label: "Velocidade",
      unit: "",
      total: total.moveSpeed,
      parts: keep([
        { label: "Atributos", value: raw.speed },
        { label: "Passivas", value: base.speed - raw.speed },
        { label: "Efeitos", value: total.moveSpeed - base.speed },
      ]),
    },
    {
      key: "crit",
      label: "Chance de crítico",
      unit: "%",
      total: base.critChance * 100,
      parts: keep([
        { label: "Atributos", value: raw.critChance * 100 },
        { label: "Passivas", value: total.passiveCritChance * 100 },
      ]),
    },
  ];
}

// A armadura já está somada em base.defense (ver computeTotalStats), então a
// parte das passivas é o que sobra depois de tirar atributos e armadura.
function passiveDefense(baseDefense: number, rawDefense: number, armor: number): number {
  return baseDefense - rawDefense - armor;
}
