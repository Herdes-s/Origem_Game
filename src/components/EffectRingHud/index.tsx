import type { ActiveEffect } from "../../entities/effects/effectTypes";
import { getEffectDefinition } from "../../entities/effects/effectRegistry";
import { sortEffectsForDisplay } from "../../entities/effects/activeEffects";
import type { EquippedPassive } from "../../entities/skills/passiveBonuses";
import styles from "./EffectRingHud.module.scss";

type Props = {
  effects: ActiveEffect[];
  // Passivas equipadas (bolinhas fixas, sempre à esquerda).
  passives: EquippedPassive[];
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
function EffectRingHud({ effects, passives, onOpen }: Props) {
  if (effects.length === 0 && passives.length === 0) return null;

  return (
    <button className={styles.wrapper} onClick={onOpen} type="button" aria-label="Ver efeitos ativos">
      {passives.map(({ skillId, level, def }) => (
        <span key={skillId} className={`${styles.bubble} ${styles.bubble_passive}`} title={`${def.name} ${level} (passiva)`}>
          {def.iconSrc ? (
            <img src={def.iconSrc} alt="" className={styles.icon_img} />
          ) : (
            <span className={styles.icon_fallback} style={{ background: def.color }} />
          )}
        </span>
      ))}
      {sortEffectsForDisplay(effects).map((effect) => {
        const def = getEffectDefinition(effect.effectId);
        if (!def) return null;

        return (
          <span
            key={effect.effectId}
            className={`${styles.bubble} ${def.polarity === "positive" ? styles.bubble_positive : styles.bubble_negative} ${effect.paused ? styles.bubble_paused : ""}`}
            title={effect.paused === undefined ? `${def.name} ${effect.level}` : `${def.name}${effect.paused ? " (pausado)" : ""}`}
          >
            {def.iconSrc ? (
              <img src={def.iconSrc} alt="" className={styles.icon_img} />
            ) : (
              <span className={styles.icon_fallback} style={{ background: def.color }} />
            )}
          </span>
        );
      })}
    </button>
  );
}

export default EffectRingHud;
