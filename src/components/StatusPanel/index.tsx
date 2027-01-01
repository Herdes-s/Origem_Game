import { useState } from "react";
import type {
  AllocatableAttributeKey,
  PlayerAttributes,
} from "../../entities/player/playerAttributes";
import type { PlayerSkills } from "../../entities/player/playerSkills";
import {
  computeStatBreakdown,
  computeTotalStats,
  type FuriaMultipliers,
} from "../../entities/player/totalStats";
import type { ActiveEffect } from "../../entities/effects/effectTypes";
import type { PlayerProgress } from "../../entities/player/playerProgress";
import {
  computeCarryCapacity,
  computeSpeedMultiplier,
  computeKnockbackMultiplier,
} from "../../entities/items/weight";
import {
  ADVENTURER_CLASS_ID,
  AFFINITY_LABEL,
  AFFINITY_USE_THRESHOLD,
  PRIMARY_ELEMENTS,
  canUseElement,
  getEffectiveAffinity,
  getMainElement,
  type ElementAffinity,
} from "../../entities/affinity/affinity";
import { METER_COLOR } from "../../entities/effects/elementMeter";
import {
  LIGHT_AXIS_MAX_BONUS,
  LIGHT_AXIS_MIN_TO_USE,
  axisAffinity,
  axisDamageMultiplier,
  canUseAxisElement,
} from "../../entities/affinity/lightAxis";
import WindowTabs, { type WindowTabId } from "../WindowTabs";
import styles from "./StatusPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  // Abas Status | Mochila | Habilidades (v0.7) — troca de janela sem passar pelo menu.
  onSwitchTab?: (tab: WindowTabId) => void;
  attributes: PlayerAttributes;
  progress: PlayerProgress;
  // Habilidades equipadas — só pra mostrar o crítico JÁ com o bônus das
  // passivas (mesma conta do combate, ver passiveBonuses.ts).
  skills: PlayerSkills;
  // Fontes que entram na FICHA TOTAL (aba "Total") além dos atributos e
  // das passivas: item na mão direita (bônus de arma), fúria do núcleo
  // (null fora de combate) e efeitos de status ativos (lentidão).
  handRightItemId: string | null;
  // Defesa da armadura vestida (items/armor.ts); a ficha total soma na Defesa.
  armorDefense?: number;
  furia: FuriaMultipliers | null;
  effects: ActiveEffect[];
  // Aba "Afinidade" (parte 13): classe atual + afinidade SORTEADA guardada (null
  // = ainda não sorteou). O que vale agora sai de getEffectiveAffinity.
  classId: string;
  affinity: ElementAffinity | null;
  // Luz do eixo Luz/Trevas (parte 17, 0 a 100; Trevas = 100 − Luz).
  lightAxis: number;
  onAllocate: (key: AllocatableAttributeKey) => void;
};

type Tab = "primary" | "secondary" | "total" | "affinity";

type AttributeRow = {
  key: AllocatableAttributeKey;
  label: string;
  detail: string;
  value: number;
};

// Painel de status do player: level/XP no topo, aba "Atributos" (FOR/DES/
// CON/RES/Mana/Espírito/INT, todos juntos na mesma lista — com botão de
// alocar ponto quando houver pontos sobrando) e aba "Secundários"
// (Precisão e Peso) e aba "Total" (a ficha final que o combate de fato usa:
// atributos + passivas + arma + fúria + efeitos). Controlado de fora (open/onClose) — quem abre é o
// GameMenu, não um botão próprio.
function StatusPanel({
  open,
  onClose,
  onSwitchTab,
  attributes,
  progress,
  skills,
  handRightItemId,
  armorDefense,
  furia,
  effects,
  classId,
  affinity,
  lightAxis,
  onAllocate,
}: Props) {
  const [tab, setTab] = useState<Tab>("primary");

  // Tira o foco do botão logo depois do clique — sem isso, o navegador
  // mantém o foco de teclado nele, e apertar Espaço (pra atacar, não pra
  // "clicar" o botão) reaciona o próprio botão em vez de só atacar.
  const clickAndBlur = (
    e: React.MouseEvent<HTMLButtonElement>,
    action: () => void,
  ) => {
    action();
    e.currentTarget.blur();
  };

  if (!open) return null;

  // Afinidade que vale agora (Aventureiro = 25% em cada; outra classe = sorteio).
  const affinityNow = getEffectiveAffinity(classId, affinity);

  // Ficha total: mesma conta do combate (ver entities/player/totalStats.ts).
  // `stats` = base (atributos + passivas), que as outras abas usam; `total`
  // tem o resto (arma, fúria, lentidão) pra aba "Total".
  const total = computeTotalStats({
    attributes,
    skills,
    handRightItemId,
    furia,
    effects,
    armorDefense,
  });
  const stats = total.base;
  const xpPercent = Math.min(100, (progress.xp / progress.xpToNextLevel) * 100);

  const attributeRows: AttributeRow[] = [
    {
      key: "for",
      label: "Força (FOR)",
      value: attributes.primary.for,
      detail: `${Math.round(stats.damage)} de dano FÍSICO do jogador (FOR × 1,5, soma ao dano da arma) · ${stats.knockbackForce.toFixed(1)} de knockback · ${computeCarryCapacity(attributes.primary.for).toFixed(1)} de carga máxima`,
    },
    {
      key: "des",
      label: "Destreza (DES)",
      value: attributes.primary.des,
      detail: `${stats.speed.toFixed(2)} px/frame · ${Math.round(total.weaponCooldown)} frames entre ataques (arma atual)`,
    },
    {
      key: "con",
      label: "Constituição (CON)",
      value: attributes.primary.con,
      detail: `${Math.round(stats.hpMax)} HP máximo`,
    },
    {
      key: "res",
      label: "Resistência (RES)",
      value: attributes.primary.res,
      detail: `${stats.defense.toFixed(1)} de redução de dano recebido`,
    },
    // Mágicos (v0.6) — fórmulas em combat/magicFormulas.ts, aparecem aqui
    // junto com os outros, na mesma lista.
    {
      key: "mana",
      label: "Mana",
      value: attributes.magic.mana,
      detail: `${Math.round(stats.manaMax)} de mana máxima · regenera ${Number(stats.manaRegenPerSecond.toFixed(2))}/s`,
    },
    {
      key: "espirito",
      label: "Espírito (ESP)",
      value: attributes.magic.espirito,
      detail: `-${Math.round(stats.effectDamageReduction * 100)}% de dano e de duração dos efeitos negativos`,
    },
    {
      key: "int",
      label: "Inteligência (INT)",
      value: attributes.magic.int,
      detail: `${stats.magicDamage.toFixed(1)} de dano MÁGICO do jogador (INT × 1,5, soma ao dano do cajado nas magias e no tiro do cajado)`,
    },
  ];

  const fmt = (n: number) => String(Number(n.toFixed(2)));
  const combat = total.combat;
  // Os DOIS danos totais, cada um com o seu contador: físico (FOR × 1,5 + arma)
  // e mágico (INT × 1,5 + cajado). Mesma fúria e mesmos efeitos nos dois.
  const damageParts = [`${fmt(total.base.damage)} do jogador (FOR × 1,5)`];
  damageParts.push(
    total.holdingStaff
      ? "+0 de arma (o cajado é da magia)"
      : `+${total.weaponDamage} da arma`,
  );
  const magicParts = [`${fmt(total.base.magicDamage)} do jogador (INT × 1,5)`];
  magicParts.push(
    total.holdingStaff
      ? `+${fmt(total.magicDamageTotal / (total.furia?.damageMultiplier ?? 1) / total.effectsDamageMultiplier - total.base.magicDamage)} do cajado`
      : "+0 sem cajado na mão",
  );
  if (total.furia) {
    damageParts.push(`× ${fmt(total.furia.damageMultiplier)} de fúria`);
    magicParts.push(`× ${fmt(total.furia.damageMultiplier)} de fúria`);
  }
  if (total.effectsDamageMultiplier !== 1) {
    damageParts.push(`× ${fmt(total.effectsDamageMultiplier)} de efeitos`);
    magicParts.push(`× ${fmt(total.effectsDamageMultiplier)} de efeitos`);
  }
  const cooldownParts = [
    `${Math.round(total.weaponCooldown)} frames base (arma + DES)`,
  ];
  if (total.furia)
    cooldownParts.push(`÷ ${fmt(total.furia.attackSpeedMultiplier)} de fúria`);
  const speedParts = [`${total.base.speed.toFixed(2)} base (DES e carga)`];
  if (total.effectsSpeedMultiplier !== 1)
    speedParts.push(`× ${fmt(total.effectsSpeedMultiplier)} de efeitos`);
  const baseCritChance = combat.critChance - total.passiveCritChance;
  const critChanceDetail =
    total.passiveCritChance > 0
      ? `${fmt(baseCritChance * 100)}% de Precisão + ${fmt(total.passiveCritChance * 100)}% de passivas`
      : `${fmt(baseCritChance * 100)}% de Precisão`;
  const critDamageDetail =
    total.passiveCritDamage > 0
      ? `x${fmt(combat.critDamageMultiplier - total.passiveCritDamage)} base + x${fmt(total.passiveCritDamage)} de passivas`
      : "sem bônus de passivas";

  const totalRows: {
    key: string;
    label: string;
    value: string;
    detail: string;
  }[] = [
    {
      key: "hp",
      label: "Vida máxima",
      value: String(Math.round(total.base.hpMax)),
      detail: "CON",
    },
    {
      key: "mana",
      label: "Mana máxima",
      value: String(Math.round(total.base.manaMax)),
      detail: "atributo Mana",
    },
    {
      key: "manaRegen",
      label: "Regeneração de mana",
      value: `${fmt(total.base.manaRegenPerSecond)}/s`,
      detail: "1,2 base, +5% da base por ponto de Mana",
    },
    {
      key: "damage",
      label: "Dano físico (total)",
      value: fmt(total.physicalDamageTotal),
      detail: damageParts.join(" "),
    },
    {
      key: "cooldown",
      label: "Velocidade de ataque",
      value: `${(60 / combat.attackCooldown).toFixed(2)}/s`,
      detail: cooldownParts.join(" "),
    },
    {
      key: "speed",
      label: "Velocidade",
      value: `${total.moveSpeed.toFixed(2)} px/frame`,
      detail: speedParts.join(" "),
    },
    {
      key: "defense",
      label: "Defesa",
      value: total.base.defense.toFixed(1),
      detail: "RES",
    },
    {
      key: "critChance",
      label: "Chance de crítico",
      value: `${fmt(combat.critChance * 100)}%`,
      detail: critChanceDetail,
    },
    {
      key: "critDamage",
      label: "Dano crítico",
      value: `x${fmt(combat.critDamageMultiplier)}`,
      detail: critDamageDetail,
    },
    {
      key: "knockback",
      label: "Knockback",
      value: combat.knockbackForce.toFixed(1),
      detail: "FOR e carga",
    },
    {
      key: "magic",
      label: "Dano mágico (total)",
      value: fmt(total.magicDamageTotal),
      detail: magicParts.join(" "),
    },
    {
      key: "effects",
      label: "Resistência a efeitos",
      value: `${Math.round(total.base.effectDamageReduction * 100)}%`,
      detail: "Espírito — dano e duração dos efeitos negativos (sem teto)",
    },
  ];

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={`${styles.panel} panel-frame`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className={styles.close_button}
          onClick={onClose}
          type="button"
          aria-label="Fechar"
        >
          <img
            src="/assets/icons/fechar.png"
            alt=""
            className={styles.close_icon}
          />
        </button>
        <div className="panel-scroll">
          <WindowTabs active="status" onSelect={onSwitchTab} />
          <div className={styles.level_row}>
            <span className={styles.level_label}>Level {progress.level}</span>
            {progress.unallocatedPoints > 0 && (
              <span className={styles.points_badge}>
                {progress.unallocatedPoints} pontos pra alocar
              </span>
            )}
          </div>

          <div className={styles.xp_bar}>
            <div
              className={styles.xp_bar_fill}
              style={{ width: `${xpPercent}%` }}
            />
          </div>
          <div className={styles.xp_label}>
            {progress.xp} / {progress.xpToNextLevel} XP
          </div>

          <div className={styles.tabs}>
            <button
              className={tab === "primary" ? styles.tab_active : styles.tab}
              onClick={(e) => clickAndBlur(e, () => setTab("primary"))}
              type="button"
            >
              Atributos
            </button>
            <button
              className={tab === "secondary" ? styles.tab_active : styles.tab}
              onClick={(e) => clickAndBlur(e, () => setTab("secondary"))}
              type="button"
            >
              Secundários
            </button>
            <button
              className={tab === "total" ? styles.tab_active : styles.tab}
              onClick={(e) => clickAndBlur(e, () => setTab("total"))}
              type="button"
            >
              Total
            </button>
            <button
              className={tab === "affinity" ? styles.tab_active : styles.tab}
              onClick={(e) => clickAndBlur(e, () => setTab("affinity"))}
              type="button"
            >
              Afinidade
            </button>
          </div>

          {tab === "primary" && (
            <ul className={styles.stat_list}>
              {attributeRows.map((row) => (
                <li key={row.key}>
                  <div className={styles.stat_header}>
                    <span>{row.label}</span>
                    {progress.unallocatedPoints > 0 && (
                      <button
                        className={styles.allocate_button}
                        onClick={(e) =>
                          clickAndBlur(e, () => onAllocate(row.key))
                        }
                        type="button"
                        aria-label={`Alocar ponto em ${row.label}`}
                      >
                        +
                      </button>
                    )}
                  </div>
                  <strong>{row.value}</strong>
                  <small>{row.detail}</small>
                </li>
              ))}
            </ul>
          )}

          {tab === "secondary" && (
            <ul className={styles.stat_list}>
              <li>
                <span>Precisão</span>
                <strong>{attributes.secondary.precisao}</strong>
                <small>
                  {Math.round(stats.critChance * 100)}% chance de crítico · x
                  {Number(stats.critDamageMultiplier.toFixed(2))} de dano
                </small>
              </li>
              <li>
                <span>Peso</span>
                <strong>
                  {attributes.secondary.peso.toFixed(1)} /{" "}
                  {computeCarryCapacity(attributes.primary.for).toFixed(1)}
                </strong>
                <small>
                  {Math.round(
                    computeSpeedMultiplier(
                      attributes.secondary.peso,
                      computeCarryCapacity(attributes.primary.for),
                    ) * 100,
                  )}
                  % de velocidade ·{" "}
                  {Math.round(
                    computeKnockbackMultiplier(
                      attributes.secondary.peso,
                      computeCarryCapacity(attributes.primary.for),
                    ) * 100,
                  )}
                  % de knockback (dado e recebido)
                </small>
              </li>
            </ul>
          )}

          {tab === "total" && (
            <ul className={styles.stat_list}>
              {totalRows.map((row) => (
                <li key={row.key}>
                  <span>{row.label}</span>
                  <strong>{row.value}</strong>
                  <small>{row.detail}</small>
                </li>
              ))}
            </ul>
          )}
          {tab === "total" && (
            // Origem dos valores: de onde vem cada parte do número final.
            <div className={styles.origin}>
              <h3 className={styles.origin_title}>De onde vem cada valor</h3>
              <ul className={styles.origin_list}>
                {computeStatBreakdown({
                  attributes,
                  skills,
                  handRightItemId,
                  furia,
                  effects,
                  armorDefense,
                }).map((row) => (
                  <li key={row.key}>
                    <span className={styles.origin_label}>{row.label}</span>
                    <strong>
                      {Math.round(row.total * 100) / 100}
                      {row.unit}
                    </strong>
                    <small>
                      {row.parts
                        .map((p) => `${p.label} ${p.value >= 0 && p !== row.parts[0] ? "+" : ""}${Math.round(p.value * 100) / 100}${row.unit}`)
                        .join(" · ")}
                    </small>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === "affinity" && (
            <>
              <p className={styles.affinity_note}>
                {classId === ADVENTURER_CLASS_ID
                  ? affinity
                    ? "Aventureiro: 25% em cada elemento. Seu sorteio fica guardado e volta quando você assumir outra classe."
                    : "Aventureiro: 25% em cada elemento. O sorteio acontece uma vez, quando você assumir uma classe, e depois nunca muda."
                  : "Afinidade sorteada ao assumir sua primeira classe. Não muda ao trocar de classe."}{" "}
                Só dá pra usar elementos com mais de {AFFINITY_USE_THRESHOLD}%.
              </p>
              {affinityNow ? (
                <ul className={styles.stat_list}>
                  {PRIMARY_ELEMENTS.map((element) => {
                    const value = affinityNow[element];
                    const usable = canUseElement(affinityNow, element);
                    const isMain =
                      classId !== ADVENTURER_CLASS_ID &&
                      element === getMainElement(affinityNow);
                    return (
                      <li key={element}>
                        <span>
                          {AFFINITY_LABEL[element]}
                          {isMain ? " (principal)" : ""}
                        </span>
                        <strong>{value}%</strong>
                        <div className={styles.affinity_bar}>
                          <div
                            className={styles.affinity_fill}
                            style={{
                              width: `${Math.min(100, value)}%`,
                              background: METER_COLOR[element],
                            }}
                          />
                        </div>
                        <small>
                          {usable
                            ? "Disponível pra usar"
                            : `Indisponível (precisa de mais de ${AFFINITY_USE_THRESHOLD}%)`}
                        </small>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className={styles.affinity_note}>
                  Afinidade ainda não sorteada.
                </p>
              )}

              {/* Eixo Luz/Trevas (parte 17): fora do sorteio, todo jogador começa
                  50/50 e a soma é sempre 100%. */}
              <p className={styles.affinity_note}>
                Eixo Luz/Trevas: cada uso da Bola de Luz ou da Área de Trevas
                desloca 5 pontos pro lado dela. Só dá pra usá-las com pelo menos{" "}
                {LIGHT_AXIS_MIN_TO_USE}%, e o dano vai de ×1,0 (50%) a ×
                {(1 + LIGHT_AXIS_MAX_BONUS).toFixed(1).replace(".", ",")} (100%).
              </p>
              <ul className={styles.stat_list}>
                {(["luz", "trevas"] as const).map((element) => {
                  const value = axisAffinity(lightAxis, element);
                  const usable = canUseAxisElement(lightAxis, element);
                  const mult = axisDamageMultiplier(value);
                  return (
                    <li key={element}>
                      <span>{element === "luz" ? "Luz" : "Trevas"}</span>
                      <strong>{Math.round(value)}%</strong>
                      <div className={styles.affinity_bar}>
                        <div
                          className={styles.affinity_fill}
                          style={{
                            width: `${Math.min(100, value)}%`,
                            background: METER_COLOR[element],
                          }}
                        />
                      </div>
                      <small>
                        {usable
                          ? `Disponível pra usar · dano ×${mult.toFixed(2).replace(".", ",")}`
                          : `Indisponível (precisa de ${LIGHT_AXIS_MIN_TO_USE}%)`}
                      </small>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default StatusPanel;
