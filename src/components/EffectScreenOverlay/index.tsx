import type { ActiveEffect } from "../../entities/effects/effectTypes";
import { getScreenOverlay } from "../../entities/effects/activeEffects";
import styles from "./EffectScreenOverlay.module.scss";

type Props = {
  effects: ActiveEffect[];
};

// Tingimento de tela puramente visual (v0.6, parte 9) — cegueira
// (clarão branco) e escuridão (tela escurece) não têm efeito mecânico
// nenhum, só esse overlay por cima de tudo. Pega o mais FORTE entre os
// efeitos ativos (ver getScreenOverlay) — não soma vários ao mesmo
// tempo, pra não ficar ilegível.
function EffectScreenOverlay({ effects }: Props) {
  const overlay = getScreenOverlay(effects);
  if (!overlay) return null;

  return (
    <div
      className={styles.overlay}
      style={{ background: `rgba(${overlay.color}, ${overlay.alpha})` }}
    />
  );
}

export default EffectScreenOverlay;
