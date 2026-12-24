import { useState } from "react";
import ListDetailWindow, { type ListDetailItem } from "../ListDetailWindow";
import ItemDetail from "../ItemDetail";
import AnimalDetail from "../BestiaryPanel";
import { SPRITE_SOURCES } from "../ScreenGame/hooks/useGameSprites";
import { buildBookCatalog, countDiscovered, type CatalogEntry } from "../../entities/discoveries/bookCatalog";
import type { DiscoveryState } from "../../entities/discoveries/discoveries";
import { buildBestiaryEntries, type BestiaryState } from "../../entities/fauna/bestiary";
import { RACE_TIERS, getEnemyElement } from "../../entities/enemies/raceConfigs";
import { elementCycleMultiplier } from "../../entities/combat/elementCycle";
import { getItemDefinition } from "../../entities/items/itemRegistry";
import { getSkillDefinition } from "../../entities/skills/skillRegistry";
import type { EnemyPassiveId } from "../../entities/enemies/enemyPassives";
import type { EnemyTierConfig } from "../../entities/enemies/enemyTypes";
import type { SkillElement } from "../../entities/skills/skillTypes";
import styles from "./AchievementBookPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  discoveries: DiscoveryState;
  bestiary: BestiaryState;
};

const ELEMENT_LABEL: Record<string, string> = {
  fogo: "Fogo",
  agua: "Água",
  terra: "Terra",
  vento: "Vento",
  luz: "Luz",
  trevas: "Trevas",
};
const ELEMENTS: SkillElement[] = ["fogo", "agua", "terra", "vento", "luz", "trevas"];

const PASSIVE_LABEL: Record<EnemyPassiveId, string> = {
  regeneracao: "Regeneração",
  divisao: "Divisão",
  astucia: "Astúcia",
  reconstrucao: "Reconstrução",
};

const BEHAVIOR_LABEL: Record<EnemyTierConfig["behavior"], string> = {
  wander: "Vaga solto pelo mapa",
  patrol: "Patrulha um caminho fixo",
  stationary: "Fica parado até você chegar perto",
};

function findTier(tierId: string): EnemyTierConfig | undefined {
  return Object.values(RACE_TIERS)
    .flatMap((tiers) => Object.values(tiers))
    .find((t) => t.tier === tierId);
}

function spriteFor(entry: CatalogEntry): string | undefined {
  if (entry.spriteSrc) return entry.spriteSrc;
  if (entry.spriteKey) return SPRITE_SOURCES[`${entry.spriteKey}_idle`];
  return undefined;
}

function Portrait({ src, silhouette }: { src: string; silhouette: boolean }) {
  return (
    <div
      className={`${styles.portrait} ${silhouette ? styles.silhouette : ""}`}
      style={{ backgroundImage: `url(${src})` }}
      role="img"
      aria-label={silhouette ? "Silhueta" : "Retrato"}
    />
  );
}

// Ficha bloqueada: tudo preto, sem nome e sem informação.
function LockedDetail({ entry }: { entry: CatalogEntry }) {
  const sprite = spriteFor(entry);
  return (
    <div className={styles.detail}>
      {sprite ? (
        <Portrait src={sprite} silhouette />
      ) : entry.iconSrc ? (
        <img src={entry.iconSrc} alt="" className={`${styles.big_icon} ${styles.silhouette}`} />
      ) : (
        <div className={`${styles.big_fallback} ${styles.silhouette}`} style={{ background: entry.color }}>
          ?
        </div>
      )}
      <h3 className={styles.name}>???</h3>
      <p className={styles.muted}>
        {entry.kind === "item"
          ? "Você ainda não encontrou este item."
          : entry.kind === "monster"
            ? "Você ainda não derrotou este monstro."
            : "Você ainda não viu este animal."}
      </p>
    </div>
  );
}

function MonsterDetail({ entry }: { entry: CatalogEntry }) {
  const tier = findTier(entry.id);
  if (!tier) return <LockedDetail entry={entry} />;
  const element = getEnemyElement(tier.race);
  const sprite = spriteFor(entry);
  const weak = ELEMENTS.filter((el) => elementCycleMultiplier(el, element) > 1);
  const resists = ELEMENTS.filter((el) => elementCycleMultiplier(el, element) < 1);
  const drop = tier.drop ? getItemDefinition(tier.drop.itemId) : undefined;

  return (
    <div className={styles.detail}>
      {sprite && <Portrait src={sprite} silhouette={false} />}
      <h3 className={styles.name}>{tier.label}</h3>
      <p className={styles.tag}>
        Elemento: {ELEMENT_LABEL[element] ?? element} · {BEHAVIOR_LABEL[tier.behavior]}
      </p>
      {tier.description && <p>{tier.description}</p>}

      <h4 className={styles.section}>Fraquezas e resistências</h4>
      <p>
        {weak.length > 0 ? `Sofre mais com: ${weak.map((e) => ELEMENT_LABEL[e]).join(", ")}.` : "Nenhuma fraqueza elemental."}
        {resists.length > 0 ? ` Resiste a: ${resists.map((e) => ELEMENT_LABEL[e]).join(", ")}.` : ""}
      </p>

      {tier.skills && tier.skills.length > 0 && (
        <>
          <h4 className={styles.section}>Habilidades</h4>
          <p>{tier.skills.map((id) => getSkillDefinition(id)?.name ?? id).join(", ")}</p>
        </>
      )}
      {tier.passives && tier.passives.length > 0 && (
        <>
          <h4 className={styles.section}>Passivas</h4>
          <p>{tier.passives.map((id) => PASSIVE_LABEL[id] ?? id).join(", ")}</p>
        </>
      )}

      <h4 className={styles.section}>Drops</h4>
      {drop ? (
        <p className={styles.drop_line}>
          {drop.iconSrc && <img src={drop.iconSrc} alt="" className={styles.drop_icon} />}
          {drop.name}
        </p>
      ) : (
        <p className={styles.muted}>Nada de valor.</p>
      )}
    </div>
  );
}

// Livro de Descobertas (v0.7): o catálogo COMPLETO do jogo — monstros, animais
// e todas as categorias de item — na janela padrão lista + detalhes. O que
// ainda não foi descoberto aparece como silhueta preta "???", sem informação;
// ao descobrir, a ficha detalhada abre. Os animais seguem o progresso do
// bestiário (ver, caçar, estudar).
function AchievementBookPanel({ open, onClose, discoveries, bestiary }: Props) {
  const sections = buildBookCatalog(discoveries, bestiary);
  const [tabId, setTabId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (!open) return null;

  const { found, total } = countDiscovered(sections);
  const section = sections.find((s) => s.key === tabId) ?? sections[0];
  const selected = section?.entries.find((e) => e.id === selectedId) ?? section?.entries[0];
  const animalEntries = buildBestiaryEntries(bestiary);

  const items: ListDetailItem[] = (section?.entries ?? []).map((e) => ({
    id: e.id,
    label: e.discovered ? e.name : "???",
    sublabel: e.discovered ? undefined : "não descoberto",
    color: e.color,
    iconSrc: e.iconSrc,
    spriteSrc: e.kind === "item" ? undefined : spriteFor(e),
    locked: !e.discovered,
    silhouette: !e.discovered,
  }));

  const renderDetail = () => {
    if (!selected) return null;
    if (!selected.discovered) return <LockedDetail entry={selected} />;
    if (selected.kind === "monster") return <MonsterDetail entry={selected} />;
    if (selected.kind === "animal") {
      const entry = animalEntries.find((a) => a.species.id === selected.id);
      return entry ? <AnimalDetail entry={entry} /> : null;
    }
    const def = getItemDefinition(selected.id);
    return (
      <div className={styles.detail}>
        {def?.iconSrc && <img src={def.iconSrc} alt="" className={styles.big_icon} />}
        <ItemDetail itemId={selected.id} />
      </div>
    );
  };

  return (
    <ListDetailWindow
      open={open}
      onClose={onClose}
      title="Livro de Descobertas"
      subtitle={`${found} de ${total} descobertos`}
      tabs={sections.map((s) => ({
        id: s.key,
        label: s.label,
        count: `${s.entries.filter((e) => e.discovered).length}/${s.entries.length}`,
      }))}
      activeTab={section?.key}
      onTab={(id) => {
        setTabId(id);
        setSelectedId(null);
      }}
      items={items}
      selectedId={selected?.id ?? null}
      onSelect={setSelectedId}
      emptyText="O livro está vazio."
    >
      {renderDetail()}
    </ListDetailWindow>
  );
}

export default AchievementBookPanel;
