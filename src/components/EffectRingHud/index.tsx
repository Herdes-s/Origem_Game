import type { ActiveEffect } from "../../entities/effects/effectTypes";
import { getEffectDefinition } from "../../entities/effects/effectRegistry";
import { sortEffectsForDisplay } from "../../entities/effects/activeEffects";
import {
  METER_COLOR,
  METER_LABEL,
  type MeterId,
  type Meters,
} from "../../entities/effects/elementMeter";
import type { EquippedPassive } from "../../entities/skills/passiveBonuses";
import styles from "./EffectRingHud.module.scss";

type Props = {
  effects: ActiveEffect[];
  // Passivas equipadas (bolinhas fixas, sempre à esquerda).
  passives: EquippedPassive[];
  // Medidores de elemento (parte 5) — barrinhas embaixo das bolinhas.
  meters: Meters;
  onOpen: () => void;
};

// Fileira de bolinhas (embaixo da ficha, em linha, dentro do LeftHudStack)
// — cada efeito ativo (positivo ou negativo, do player OU de núcleo de
// chefão) vira um
// círculo com borda colorida (verde positivo / vermelho negativo) e só
// a imagem dentro (sem texto), como pedido. Some sozinha quando não tem
// efeito nenhum ativo. Tocar em qualquer bolinha abre o detalhe
// completo (nome, descrição, duração) — ver EffectDetailPanel.
// Ordem na fileira: PASSIVAS equipadas (fixas, borda dourada) → efeitos
// positivos (verde) → efeitos negativos (vermelho).
function EffectRingHud({ effects, passives, meters, onOpen }: Props) {
  const meterIds = (Object.keys(meters) as MeterId[]).filter(
    (id) => meters[id],
  );
  if (effects.length === 0 && passives.length === 0 && meterIds.length === 0)
    return null;

  return (
    <button
      className={styles.wrapper}
      onClick={onOpen}
      type="button"
      aria-label="Ver efeitos ativos"
    >
      {passives.map(({ skillId, level, def }) => (
        <span
          key={skillId}
          className={`${styles.bubble} ${styles.bubble_passive}`}
          title={`${def.name} ${level} (passiva)`}
        >
          {def.iconSrc ? (
            <img src={def.iconSrc} alt="" className={styles.icon_img} />
          ) : (
            <span
              className={styles.icon_fallback}
              style={{ background: def.color }}
            />
          )}
        </span>
      ))}
      {sortEffectsForDisplay(effects).map((effect) => {
        const def = getEffectDefinition(effect.effectId);
        if (!def) return null;

        // Barra de duração embaixo do ícone (só efeito com relógio: nem o
        // sustentado pelo medidor nem a carga do núcleo têm duração total).
        const levelDef = def.levels[Math.min(effect.level, def.levels.length) - 1] ?? def.levels[0];
        const totalMs = "durationMs" in levelDef ? (levelDef.durationMs as number) : 0;
        const timed = !effect.sustained && effect.paused === undefined && totalMs > 0;
        const percent = timed ? Math.max(0, Math.min(100, (effect.remainingMs / totalMs) * 100)) : 0;

        return (
          <span key={effect.effectId} className={styles.cell}>
          <span
            className={`${styles.bubble} ${def.polarity === "positive" ? styles.bubble_positive : styles.bubble_negative} ${effect.paused ? styles.bubble_paused : ""}`}
            title={
              effect.paused === undefined
                ? def.levels.length > 1
                  ? `${def.name} ${effect.level}`
                  : def.name
                : `${def.name}${effect.paused ? " (pausado)" : ""}`
            }
          >
            {def.iconSrc ? (
              <img src={def.iconSrc} alt="" className={styles.icon_img} />
            ) : (
              <span
                className={styles.icon_fallback}
                style={{ background: def.color }}
              />
            )}
          </span>
          {timed && (
            <span className={styles.duration_track}>
              <span
                className={`${styles.duration_fill} ${def.polarity === "positive" ? styles.duration_positive : styles.duration_negative}`}
                style={{ width: `${percent}%` }}
              />
            </span>
          )}
          </span>
        );
      })}
      {meterIds.length > 0 && (
        <span className={styles.meters}>
          {meterIds.map((id) => {
            const state = meters[id];
            if (!state) return null;
            return (
              <span
                key={id}
                className={`${styles.meter} ${state.overloaded ? styles.meter_overloaded : ""}`}
                title={`${METER_LABEL[id]} ${Math.round(state.value)}/100`}
              >
                <span
                  className={styles.meter_fill}
                  style={{
                    width: `${state.value}%`,
                    background: METER_COLOR[id],
                  }}
                />
              </span>
            );
          })}
        </span>
      )}
    </button>
  );
}

export default EffectRingHud;
