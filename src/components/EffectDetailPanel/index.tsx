import type { ActiveEffect } from "../../entities/effects/effectTypes";
import { getEffectDefinition } from "../../entities/effects/effectRegistry";
import {
  describeEffectLevel,
  sortEffectsForDisplay,
} from "../../entities/effects/activeEffects";
import {
  METER_COLOR,
  METER_LABEL,
  METER_OVERLOAD_END_BELOW,
  type MeterId,
  type Meters,
} from "../../entities/effects/elementMeter";
import type { EquippedPassive } from "../../entities/skills/passiveBonuses";
import { describePassiveBonus } from "../../entities/skills/passiveBonuses";
import styles from "./EffectDetailPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  effects: ActiveEffect[];
  passives: EquippedPassive[];
  meters: Meters;
};

// Aberto ao tocar no EffectRingHud — lista TODOS os efeitos ativos com
// nome, descrição e duração restante, como pedido ("ao clicar abre
// todos os efeitos"). Serve tanto pra efeito negativo (queimadura) quanto
// positivo (cura, fúria) e pra núcleo de chefão no futuro — é só mais um
// ActiveEffect pro anel, não sabe a origem.
function EffectDetailPanel({
  open,
  onClose,
  effects,
  passives,
  meters,
}: Props) {
  if (!open) return null;
  const meterIds = (Object.keys(meters) as MeterId[]).filter(
    (id) => meters[id],
  );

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
          <h2 className={styles.title}>Efeitos, medidores e passivas</h2>

          {effects.length === 0 &&
            passives.length === 0 &&
            meterIds.length === 0 && (
              <p className={styles.empty}>Nenhum efeito ativo agora.</p>
            )}

          <div className={styles.list}>
            {passives.map(({ skillId, level, def }) => (
              <div
                key={skillId}
                className={`${styles.row} ${styles.row_passive}`}
              >
                <span className={styles.bubble}>
                  {def.iconSrc ? (
                    <img src={def.iconSrc} alt="" className={styles.icon_img} />
                  ) : (
                    <span
                      className={styles.icon_fallback}
                      style={{ background: def.color }}
                    />
                  )}
                </span>
                <div className={styles.info}>
                  <p className={styles.name}>
                    {def.name} {level}
                  </p>
                  <p className={styles.description}>{def.description}</p>
                  <p className={styles.duration}>
                    Passiva · {describePassiveBonus(def, level)}
                  </p>
                </div>
              </div>
            ))}
            {sortEffectsForDisplay(effects).map((effect) => {
              const def = getEffectDefinition(effect.effectId);
              if (!def) return null;

              return (
                <div
                  key={effect.effectId}
                  className={`${styles.row} ${def.polarity === "positive" ? styles.row_positive : styles.row_negative}`}
                >
                  <span className={styles.bubble}>
                    {def.iconSrc ? (
                      <img
                        src={def.iconSrc}
                        alt=""
                        className={styles.icon_img}
                      />
                    ) : (
                      <span
                        className={styles.icon_fallback}
                        style={{ background: def.color }}
                      />
                    )}
                  </span>
                  <div className={styles.info}>
                    <p className={styles.name}>
                      {def.levels.length > 1
                        ? `${def.name} ${effect.level}`
                        : def.name}
                    </p>
                    <p className={styles.description}>{def.description}</p>
                    {effect.paused === undefined &&
                      describeEffectLevel(effect.effectId, effect.level, effect.strength) && (
                        <p className={styles.description}>
                          {describeEffectLevel(effect.effectId, effect.level, effect.strength)}
                        </p>
                      )}
                    <p className={styles.duration}>
                      {effect.sustained
                        ? `Dura até o medidor baixar de ${METER_OVERLOAD_END_BELOW}`
                        : effect.paused === undefined
                          ? `${Math.ceil(effect.remainingMs / 1000)}s restantes`
                          : effect.paused
                            ? `Pausado fora de combate — ${Math.ceil(effect.remainingMs / 1000)}s de carga`
                            : `${Math.ceil(effect.remainingMs / 1000)}s de carga restantes`}
                    </p>
                  </div>
                </div>
              );
            })}
            {meterIds.map((id) => {
              const state = meters[id];
              if (!state) return null;
              return (
                <div
                  key={id}
                  className={`${styles.row} ${state.overloaded ? styles.row_negative : ""}`}
                >
                  <div className={styles.info}>
                    <p className={styles.name}>
                      Medidor de {METER_LABEL[id]} — {Math.round(state.value)}
                      /100
                    </p>
                    <span className={styles.meter_bar}>
                      <span
                        className={styles.meter_fill}
                        style={{
                          width: `${state.value}%`,
                          background: METER_COLOR[id],
                        }}
                      />
                    </span>
                    <p className={styles.duration}>
                      {state.overloaded
                        ? `Sobrecarregado — o efeito negativo dura até baixar de ${METER_OVERLOAD_END_BELOW} (desce 5 por segundo fora de combate)`
                        : "Cada uso soma ao medidor; em 100 entra o efeito negativo. Desce 5 por segundo fora de combate."}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EffectDetailPanel;
