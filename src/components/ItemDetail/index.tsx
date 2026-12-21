import { buildItemTooltip } from "../../entities/items/itemTooltip";
import styles from "./ItemDetail.module.scss";

type Props = {
  itemId: string;
  // item já equipado na mesma peça — liga a comparação verde/vermelho
  equippedItemId?: string | null;
  compact?: boolean;
};

// Detalhe de item no formato padrão (ver itemTooltip.ts).
function ItemDetail({ itemId, equippedItemId, compact }: Props) {
  const tip = buildItemTooltip(itemId, equippedItemId);
  if (!tip) return null;

  return (
    <div className={`${styles.detail} ${compact ? styles.compact : ""}`}>
      <p className={styles.name}>{tip.name}</p>
      <p className={styles.type}>{tip.type}</p>
      {tip.main && <p className={styles.main}>{tip.main}</p>}
      {tip.deltas.length > 0 && (
        <p className={styles.deltas} aria-label="Comparação com o equipado">
          {tip.deltas.map((d) => (
            <span key={d.label} className={d.better ? styles.better : styles.worse}>
              {d.delta > 0 ? "+" : ""}
              {d.delta} {d.label}
            </span>
          ))}
        </p>
      )}
      {!compact && tip.secondary.length > 0 && (
        <ul className={styles.secondary}>
          {tip.secondary.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      {tip.description && <p className={styles.description}>{tip.description}</p>}
      {tip.sources.length > 0 && <p className={styles.sources}>Vem de: {tip.sources.join(", ")}</p>}
      {tip.value && <p className={styles.value}>{tip.value}</p>}
    </div>
  );
}

export default ItemDetail;
