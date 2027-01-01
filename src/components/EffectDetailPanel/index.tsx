import { useState } from "react";
import ListDetailWindow, { type ListDetailItem } from "../ListDetailWindow";
import type { ActiveEffect } from "../../entities/effects/effectTypes";
import { getEffectDefinition } from "../../entities/effects/effectRegistry";
import { describeEffectLevel, sortEffectsForDisplay } from "../../entities/effects/activeEffects";
import {
  METER_COLOR,
  METER_LABEL,
  METER_OVERLOAD_END_BELOW,
  type MeterId,
  type Meters,
} from "../../entities/effects/elementMeter";
import { describePassiveBonus, type EquippedPassive } from "../../entities/skills/passiveBonuses";
import styles from "./EffectDetailPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  effects: ActiveEffect[];
  passives: EquippedPassive[];
  meters: Meters;
};

// Efeitos (v0.7) — a janela padrão lista + detalhes (ListDetailWindow). Aberta ao
// tocar nos ícones de efeito do HUD. Lista passivas equipadas, efeitos ativos
// (positivos e negativos, incluindo os do núcleo) e medidores de elemento.
// O detalhe mostra o que faz, a duração (com barra) e a fonte.
function EffectDetailPanel({ open, onClose, effects, passives, meters }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  if (!open) return null;

  const meterIds = (Object.keys(meters) as MeterId[]).filter((id) => meters[id]);

  type Entry = {
    item: ListDetailItem;
    detail: () => React.ReactNode;
  };
  const entries: Entry[] = [];

  for (const { skillId, level, def } of passives) {
    entries.push({
      item: { id: `passive:${skillId}`, label: `${def.name} ${level}`, sublabel: "Passiva", iconSrc: def.iconSrc, color: def.color },
      detail: () => (
        <>
          <Header name={`${def.name} ${level}`} tag="Passiva equipada" iconSrc={def.iconSrc} color={def.color} tone="passive" />
          <p>{def.description}</p>
          <p className={styles.effect_line}>{describePassiveBonus(def, level)}</p>
          <Meta label="Fonte" value="Habilidade passiva equipada" />
          <Meta label="Duração" value="Permanente enquanto equipada" />
        </>
      ),
    });
  }

  for (const effect of sortEffectsForDisplay(effects)) {
    const def = getEffectDefinition(effect.effectId);
    if (!def) continue;
    const name = def.levels.length > 1 ? `${def.name} ${effect.level}` : def.name;
    const positive = def.polarity === "positive";
    const levelDef = def.levels[Math.min(effect.level, def.levels.length) - 1] ?? def.levels[0];
    const totalMs = "durationMs" in levelDef ? (levelDef.durationMs as number) : 0;
    const fromCore = effect.paused !== undefined;
    const timed = !effect.sustained && !fromCore && totalMs > 0;
    const percent = timed ? Math.max(0, Math.min(100, (effect.remainingMs / totalMs) * 100)) : 0;
    const extra = !fromCore ? describeEffectLevel(effect.effectId, effect.level, effect.strength) : "";
    const source = effect.sustained ? "Medidor de elemento (sobrecarga)" : fromCore ? "Núcleo equipado" : "Efeito temporário";

    entries.push({
      item: {
        id: `effect:${effect.effectId}`,
        label: name,
        sublabel: positive ? "Positivo" : "Negativo",
        iconSrc: def.iconSrc,
        color: def.color,
      },
      detail: () => (
        <>
          <Header name={name} tag={positive ? "Efeito positivo" : "Efeito negativo"} iconSrc={def.iconSrc} color={def.color} tone={positive ? "positive" : "negative"} />
          <p>{def.description}</p>
          {extra && <p className={styles.effect_line}>{extra}</p>}
          <Meta label="Fonte" value={source} />
          {effect.sustained ? (
            <Meta label="Duração" value={`Até o medidor baixar de ${METER_OVERLOAD_END_BELOW}`} />
          ) : fromCore ? (
            <Meta
              label={effect.paused ? "Carga (pausado fora de combate)" : "Carga restante"}
              value={`${Math.ceil(effect.remainingMs / 1000)}s`}
            />
          ) : (
            <Meta label="Restante" value={`${Math.ceil(effect.remainingMs / 1000)}s de ${Math.round(totalMs / 1000)}s`} />
          )}
          {timed && (
            <div className={styles.bar} role="progressbar" aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100}>
              <span className={`${styles.bar_fill} ${positive ? styles.bar_positive : styles.bar_negative}`} style={{ width: `${percent}%` }} />
            </div>
          )}
        </>
      ),
    });
  }

  for (const id of meterIds) {
    const state = meters[id];
    if (!state) continue;
    entries.push({
      item: {
        id: `meter:${id}`,
        label: `Medidor de ${METER_LABEL[id]}`,
        sublabel: `${Math.round(state.value)}/100`,
        color: METER_COLOR[id],
      },
      detail: () => (
        <>
          <Header name={`Medidor de ${METER_LABEL[id]}`} tag={state.overloaded ? "Sobrecarregado" : "Medidor de elemento"} color={METER_COLOR[id]} tone={state.overloaded ? "negative" : "passive"} />
          <p>
            {state.overloaded
              ? `Sobrecarregado: o efeito negativo dura até o medidor baixar de ${METER_OVERLOAD_END_BELOW}.`
              : "Cada uso do elemento soma ao medidor; ao chegar em 100 entra um efeito negativo."}
          </p>
          <div className={styles.bar}>
            <span className={styles.bar_fill} style={{ width: `${state.value}%`, background: METER_COLOR[id] }} />
          </div>
          <Meta label="Valor" value={`${Math.round(state.value)} / 100`} />
          <Meta label="Recuperação" value="Desce 5 por segundo fora de combate" />
        </>
      ),
    });
  }

  const selected = entries.find((e) => e.item.id === selectedId) ?? entries[0];

  return (
    <ListDetailWindow
      open={open}
      onClose={onClose}
      title="Efeitos"
      subtitle={`${effects.length} efeito(s) · ${passives.length} passiva(s) · ${meterIds.length} medidor(es)`}
      items={entries.map((e) => e.item)}
      selectedId={selected?.item.id ?? null}
      onSelect={setSelectedId}
      emptyText="Nenhum efeito ativo agora."
    >
      {selected?.detail()}
    </ListDetailWindow>
  );
}

function Header({ name, tag, iconSrc, color, tone }: { name: string; tag: string; iconSrc?: string; color: string; tone: "positive" | "negative" | "passive" }) {
  return (
    <div className={styles.header}>
      <span className={`${styles.bubble} ${styles[`tone_${tone}`]}`}>
        {iconSrc ? <img src={iconSrc} alt="" className={styles.icon_img} /> : <span className={styles.icon_fallback} style={{ background: color }} />}
      </span>
      <div>
        <h3 className={styles.name}>{name}</h3>
        <p className={styles.tag}>{tag}</p>
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <p className={styles.meta}>
      <span className={styles.meta_label}>{label}: </span>
      {value}
    </p>
  );
}

export default EffectDetailPanel;
