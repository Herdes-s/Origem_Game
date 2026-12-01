import type { BowHudState } from "../../entities/items/bow";
import styles from "./BowAmmoHud.module.scss";

// Flechas do ARCO (partes 18 e 19): uma bolinha por flecha que resta e, durante a
// recarga ou a troca de tipo de flecha, uma barra de progresso. Só aparece com o
// arco equipado.
//
// Fica DENTRO da coluna do canto esquerdo (LeftHudStack), a primeira linha logo
// abaixo do card do jogador, e não dentro do PlayerHud: o LeftHudStack tem posição
// fixa calculada pra altura do card, então uma linha a mais no card fazia as
// bolinhas de efeito passarem por cima dela. Na coluna o layout empilha sozinho
// (os efeitos e as missões descem).
function BowAmmoHud({ bow }: { bow: BowHudState }) {
  if (!bow.equipped) return null;
  return (
    <div
      className={styles.card}
      // só mostra, não recebe toque (a coluna inteira deixa os filhos receberem)
      style={{ pointerEvents: "none" }}
      title={
        bow.switchProgress !== null
          ? "Trocando de flecha"
          : bow.reloadProgress !== null
            ? "Recarregando as flechas"
            : `${bow.arrowsLeft} de ${bow.arrowsPerCycle} flechas (${bow.arrowType === "magica" ? "mágicas" : "físicas"})`
      }
    >
      {bow.switchProgress !== null ? (
        // Troca de flecha: barra azul de 1 s; o dano cancela
        <div className={styles.bar}>
          <div
            className={styles.bar_fill}
            style={{ width: `${bow.switchProgress * 100}%`, background: "#60a5fa" }}
          />
        </div>
      ) : bow.reloadProgress !== null ? (
        <div className={styles.bar}>
          <div
            className={styles.bar_fill}
            style={{ width: `${bow.reloadProgress * 100}%` }}
          />
        </div>
      ) : (
        Array.from({ length: bow.arrowsPerCycle }, (_, i) => (
          <span
            key={i}
            className={i < bow.arrowsLeft ? styles.arrow_full : styles.arrow_empty}
            // flecha mágica: a bolinha leva a cor do elemento
            style={
              i < bow.arrowsLeft && bow.arrowType === "magica"
                ? { background: bow.accent, boxShadow: `0 0 4px ${bow.accent}99`, borderColor: bow.accent }
                : undefined
            }
          />
        ))
      )}
    </div>
  );
}

export default BowAmmoHud;
