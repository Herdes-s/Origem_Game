import styles from "./PlayerHud.module.scss";

type Props = {
  name: string;
  level: number;
  hp: number;
  hpMax: number;
  mana: number;
  manaMax: number;
  onClick: () => void;
};

// Cópia das mesmas faixas de cor do HP no canvas (ver
// components/ScreenGame/utils/canvasHelpers.ts → getHpColor) — dois
// lugares porque um é canvas (precisa de string de cor pra fillStyle) e
// esse aqui é DOM (precisa de classe CSS). Se as faixas mudarem, mudar
// nos dois.
function hpFillClass(percent: number): string {
  if (percent > 0.6) return styles.hp_fill_high;
  if (percent > 0.3) return styles.hp_fill_mid;
  return styles.hp_fill_low;
}

// Card fixo no canto superior esquerdo: retrato do player, nome + nível
// ao lado, barra de HP embaixo dos dois e a barra de MANA (v0.6) logo
// abaixo do HP. Substitui a barra de HP que antes era desenhada no
// canvas (ver renderHud.ts) — não desenhar as duas ao mesmo tempo.
function PlayerHud({ name, level, hp, hpMax, mana, manaMax, onClick }: Props) {
  const percent = hpMax > 0 ? Math.max(0, Math.min(1, hp / hpMax)) : 0;
  const manaPercent = manaMax > 0 ? Math.max(0, Math.min(1, mana / manaMax)) : 0;

  return (
    <button className={styles.card} onClick={onClick} type="button" aria-label="Abrir ficha de aventureiro">
      <div className={styles.top_row}>
        <div className={styles.portrait} />
        <div className={styles.identity}>
          <p className={styles.name}>{name}</p>
          <p className={styles.level}>Nv. {level}</p>
        </div>
      </div>

      <div className={styles.bar_track}>
        {percent > 0 && (
          <div
            className={`${styles.bar_fill} ${hpFillClass(percent)}`}
            style={{ width: `${percent * 100}%` }}
          />
        )}
        <span className={styles.bar_label}>{hp} / {hpMax}</span>
      </div>

      <div className={styles.bar_track}>
        {manaPercent > 0 && (
          <div className={`${styles.bar_fill} ${styles.mana_fill}`} style={{ width: `${manaPercent * 100}%` }} />
        )}
        <span className={styles.bar_label}>{mana} / {manaMax}</span>
      </div>
    </button>
  );
}

export default PlayerHud;
