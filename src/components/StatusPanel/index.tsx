import { useState } from "react";
import type {
  AllocatableAttributeKey,
  PlayerAttributes,
} from "../../entities/player/playerAttributes";
import { computeDerivedStats } from "../../entities/player/playerAttributes";
import type { PlayerSkills } from "../../entities/player/playerSkills";
import { applyPassiveBonuses } from "../../entities/skills/passiveBonuses";
import { MAGIC_SCALING } from "../../entities/combat/magicFormulas";
import type { PlayerProgress } from "../../entities/player/playerProgress";
import {
  computeCarryCapacity,
  computeSpeedMultiplier,
  computeKnockbackMultiplier,
} from "../../entities/items/weight";
import styles from "./StatusPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  attributes: PlayerAttributes;
  progress: PlayerProgress;
  // Habilidades equipadas — só pra mostrar o crítico JÁ com o bônus das
  // passivas (mesma conta do combate, ver passiveBonuses.ts).
  skills: PlayerSkills;
  onAllocate: (key: AllocatableAttributeKey) => void;
};

type Tab = "primary" | "secondary";

type AttributeRow = {
  key: AllocatableAttributeKey;
  label: string;
  detail: string;
  value: number;
};

// Painel de status do player: level/XP no topo, aba "Atributos" (FOR/DES/
// CON/RES/Mana/Espírito/INT, todos juntos na mesma lista — com botão de
// alocar ponto quando houver pontos sobrando) e aba "Secundários"
// (Precisão e Peso). Controlado de fora (open/onClose) — quem abre é o
// GameMenu, não um botão próprio.
function StatusPanel({ open, onClose, attributes, progress, skills, onAllocate }: Props) {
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

  const stats = applyPassiveBonuses(computeDerivedStats(attributes), skills);
  const xpPercent = Math.min(100, (progress.xp / progress.xpToNextLevel) * 100);

  const attributeRows: AttributeRow[] = [
    {
      key: "for",
      label: "Força (FOR)",
      value: attributes.primary.for,
      detail: `${Math.round(stats.damage)} dano do soco · ${stats.knockbackForce.toFixed(1)} de knockback · ${computeCarryCapacity(attributes.primary.for).toFixed(1)} de carga máxima`,
    },
    {
      key: "des",
      label: "Destreza (DES)",
      value: attributes.primary.des,
      detail: `${stats.speed.toFixed(2)} px/frame · ${Math.round(stats.attackCooldown)} frames de cooldown`,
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
      detail: `${Math.round(stats.manaMax)} de mana máxima · regenera ${MAGIC_SCALING.manaRegenPerSecond}/s`,
    },
    {
      key: "espirito",
      label: "Espírito (ESP)",
      value: attributes.magic.espirito,
      detail: `-${Math.round(stats.effectDamageReduction * 100)}% de dano dos efeitos negativos (queimadura, desidratação...)`,
    },
    {
      key: "int",
      label: "Inteligência (INT)",
      value: attributes.magic.int,
      detail: `+${Math.round((stats.magicDamageMultiplier - 1) * 100)}% de dano das habilidades de magia`,
    },
  ];

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={`${styles.panel} panel-frame`} onClick={(e) => e.stopPropagation()}>
        <button className={styles.close_button} onClick={onClose} type="button" aria-label="Fechar">
          <img src="/assets/icons/fechar.png" alt="" className={styles.close_icon} />
        </button>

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
                {attributes.secondary.peso.toFixed(1)} / {computeCarryCapacity(attributes.primary.for).toFixed(1)}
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
      </div>
    </div>
  );
}

export default StatusPanel;
