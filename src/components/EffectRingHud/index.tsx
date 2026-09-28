import type { ActiveEffect } from "../../entities/effects/effectTypes";
import { getEffectDefinition } from "../../entities/effects/effectRegistry";
import styles from "./EffectRingHud.module.scss";

type Props = {
  effects: ActiveEffect[];
  onOpen: () => void;
};

// Fileira de bolinhas SEMPRE visível (embaixo da ficha) — cada efeito
// ativo (positivo ou negativo, do player OU de núcleo de chefão) vira um
// círculo com borda colorida (verde positivo / vermelho negativo) e só
// a imagem dentro (sem texto), como pedido. Some sozinha quando não tem
// efeito nenhum ativo. Tocar em qualquer bolinha abre o detalhe
// completo (nome, descrição, duração) — ver EffectDetailPanel.
function EffectRingHud({ effects, onOpen }: Props) {
  if (effects.length === 0) return null;

  return (
    <button className={styles.wrapper} onClick={onOpen} type="button" aria-label="Ver efeitos ativos">
      {effects.map((effect) => {
        const def = getEffectDefinition(effect.effectId);
        if (!def) return null;

        return (
          <span
            key={effect.effectId}
            className={`${styles.bubble} ${def.polarity === "positive" ? styles.bubble_positive : styles.bubble_negative}`}
            title={`${def.name} ${effect.level}`}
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
