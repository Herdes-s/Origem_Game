import { useState } from "react";
import ListDetailWindow, { type ListDetailItem } from "../ListDetailWindow";
import { buildBestiaryEntries, catComment, type BestiaryEntry, type BestiaryState } from "../../entities/fauna/bestiary";
import { isInWindow } from "../../entities/fauna/faunaClock";
import type { FaunaBehavior, FaunaSpecies } from "../../entities/fauna/faunaTypes";
import { getItemDefinition } from "../../entities/items/itemRegistry";
import styles from "./BestiaryPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  bestiary: BestiaryState;
};

const BEHAVIOR_LABEL: Record<FaunaBehavior, string> = {
  decorativo: "Decorativo — só passeia",
  passivo: "Passivo — foge de você",
  bando: "Hostil, em bando",
  investida: "Hostil, em investida",
  leve: "Hostil leve",
  neutro: "Neutro — só reage a abuso",
};

const WEAKNESS_LABEL: Record<string, string> = {
  fogo: "Fogo",
  agua: "Água",
  terra: "Terra",
  vento: "Vento",
  luz: "Luz",
  trevas: "Trevas",
  som: "Som",
};

function windowLabel(species: FaunaSpecies): string | null {
  if (species.window === "sempre") return null;
  const hours = Array.from({ length: 24 }, (_, h) => h);
  const first = hours.find((h) => isInWindow(species.window, h) && !isInWindow(species.window, (h + 23) % 24)) ?? 0;
  const end = hours.find((h) => !isInWindow(species.window, h) && isInWindow(species.window, (h + 23) % 24)) ?? 0;
  return `Ativo das ${first}h às ${end}h`;
}

// Silhueta (preta) ou sprite colorido do primeiro frame, virado pra frente.
function Portrait({ species, silhouette }: { species: FaunaSpecies; silhouette: boolean }) {
  return (
    <div
      className={`${styles.portrait} ${silhouette ? styles.silhouette : ""}`}
      style={{ backgroundImage: `url(/assets/sprites/fauna/${species.id}/${species.id}_idle.png)` }}
      role="img"
      aria-label={silhouette ? "Silhueta" : species.label}
    />
  );
}

function Detail({ entry }: { entry: BestiaryEntry }) {
  const { species, stage, kills } = entry;

  if (stage === "desconhecido") {
    return (
      <div className={styles.detail}>
        <Portrait species={species} silhouette />
        <h3 className={styles.name}>???</h3>
        <p className={styles.muted}>Você ainda não viu este animal. Explore para descobri-lo.</p>
      </div>
    );
  }

  const hunted = stage === "cacado" || stage === "estudado";
  const studied = stage === "estudado";
  const window = windowLabel(species);

  return (
    <div className={styles.detail}>
      <Portrait species={species} silhouette={stage === "visto"} />
      <h3 className={styles.name}>{species.label}</h3>
      <p className={styles.tag}>{BEHAVIOR_LABEL[species.behavior]}</p>
      <p>{species.bestiary.sighted}</p>

      {!hunted && <p className={styles.muted}>Cace este animal para ver vida e drops.</p>}

      {hunted && (
        <>
          <dl className={styles.stats}>
            <dt>Vida</dt>
            <dd>{species.hp}</dd>
            <dt>Dano</dt>
            <dd>{species.damage > 0 ? species.damage : "—"}</dd>
            <dt>Abates</dt>
            <dd>{kills}</dd>
          </dl>
          <p>{species.bestiary.hunted}</p>
          <h4 className={styles.section}>Drops</h4>
          {species.drops.length === 0 ? (
            <p className={styles.muted}>Nada de valor.</p>
          ) : (
            <ul className={styles.drops}>
              {species.drops.map((drop) => {
                const def = getItemDefinition(drop.itemId);
                return (
                  <li key={drop.itemId}>
                    {def?.iconSrc && <img src={def.iconSrc} alt="" className={styles.drop_icon} />}
                    {def?.name ?? drop.itemId}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      {hunted && !studied && <p className={styles.muted}>Estude este animal para descobrir fraquezas e hábitos.</p>}

      {studied && (
        <>
          <h4 className={styles.section}>Hábitos</h4>
          <p>{species.bestiary.studied}</p>
          {window && <p>{window}.</p>}
          {species.warning && <p>Sinal de aviso: {species.warning}.</p>}
          <h4 className={styles.section}>Fraquezas</h4>
          <p>
            {species.weaknesses && species.weaknesses.length > 0
              ? species.weaknesses.map((w) => WEAKNESS_LABEL[w] ?? w).join(", ")
              : "Nenhuma conhecida."}
          </p>
        </>
      )}

      <h4 className={styles.section}>O gato comenta</h4>
      <p className={styles.cat}>{catComment(species)}</p>
    </div>
  );
}

// Bestiário (v0.7) — usa a janela padrão lista + detalhes (ListDetailWindow).
function BestiaryPanel({ open, onClose, bestiary }: Props) {
  const entries = buildBestiaryEntries(bestiary);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const found = entries.filter((e) => e.stage !== "desconhecido").length;
  const selected = entries.find((e) => e.species.id === selectedId) ?? entries[0];

  const items: ListDetailItem[] = entries.map((e) => ({
    id: e.species.id,
    label: e.stage === "desconhecido" ? "???" : e.species.label,
    sublabel: e.stage === "desconhecido" ? "não descoberto" : e.stage,
    color: e.species.color,
    locked: e.stage === "desconhecido",
  }));

  return (
    <ListDetailWindow
      open={open}
      onClose={onClose}
      title="Bestiário"
      subtitle={`${found} de ${entries.length} animais descobertos`}
      items={items}
      selectedId={selected?.species.id ?? null}
      onSelect={setSelectedId}
    >
      {selected && <Detail entry={selected} />}
    </ListDetailWindow>
  );
}

export default BestiaryPanel;
