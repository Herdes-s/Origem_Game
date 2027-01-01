import { Fragment, useRef, useState } from "react";
import type {
  PlayerSkills,
  SkillSlotType,
} from "../../entities/player/playerSkills";
import {
  ACTIVE_SKILL_SLOT_COUNT,
  PASSIVE_SKILL_SLOT_COUNT,
  canLevelUpSkill,
  isSkillLearned,
  isSkillDiscovered,
  xpRequiredForSkillLevel,
} from "../../entities/player/playerSkills";
import type { ClassProgress } from "../../entities/player/classProgress";
import {
  SKILLS,
  getSkillDefinition,
} from "../../entities/skills/skillRegistry";
import {
  SKILL_RARITY_COLOR,
  SKILL_RARITY_COST,
  SKILL_RARITY_LABEL,
} from "../../entities/skills/skillRarity";
import { canLearnSkillWithClass } from "../../entities/skills/getSkillPowerMultiplier";
import {
  describeSkillLevelBonuses,
  getMaxSkillLevel,
  getEffectiveManaCost,
  getEffectiveCooldownMs,
} from "../../entities/skills/skillProgression";
import type { SkillDefinition } from "../../entities/skills/skillTypes";
import WindowTabs, { type WindowTabId } from "../WindowTabs";
import styles from "./SkillBookPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  // Abas Status | Mochila | Habilidades (v0.7) — troca de janela sem passar pelo menu.
  onSwitchTab?: (tab: WindowTabId) => void;
  skills: PlayerSkills;
  classProgress: ClassProgress;
  classId: string; // classe ATUAL — decide se dá pra aprender (ver canLearnSkillWithClass)
  unlockedActiveSlots: number;
  onEquipSkill: (
    skillId: string,
    slotType: SkillSlotType,
    slotIndex: number,
  ) => void;
  onUnequipSkill: (slotType: SkillSlotType, slotIndex: number) => void;
  onLearnSkill: (skillId: string) => void;
  onLevelUpSkill: (skillId: string) => void;
};

type DragSource =
  | { type: "known"; skillId: string }
  | { type: "slot"; slotType: SkillSlotType; index: number; skillId: string };

type DragState = {
  source: DragSource;
  x: number; // clientX atual do ponteiro (tela, não mundo)
  y: number;
  startX: number; // onde o toque começou — mede se foi arrasto ou só um toque
  startY: number;
} | null;

type DropTarget = { slotType: SkillSlotType; index: number } | null;

// Abaixo disso, em pixels, pointerdown+up conta como TOQUE (não faz
// nada ainda — parte 5/6 não têm ação de toque simples nos slots, só
// arrasto), mesmo padrão/limiar do InventoryPanel.
const TAP_THRESHOLD = 8;

function resolveSkillSlotTarget(clientX: number, clientY: number): DropTarget {
  const el = document.elementFromPoint(clientX, clientY);
  if (!el) return null;

  const slotEl = el.closest("[data-skill-slot]");
  if (!slotEl) return null;

  const raw = slotEl.getAttribute("data-skill-slot"); // "active-0" / "passive-2"
  if (!raw) return null;

  const [slotType, indexStr] = raw.split("-");
  if (slotType !== "active" && slotType !== "passive") return null;

  return { slotType, index: Number(indexStr) };
}

const ELEMENT_LABEL: Record<string, string> = {
  fogo: "Fogo",
  agua: "Água",
  terra: "Terra",
  vento: "Vento",
  luz: "Luz",
  trevas: "Trevas",
};

// Detalhes (v0.7, 2º nível): a lista mostra só ícone, nome e nível; o botão
// "Detalhes" abre custo, alcance, recarga, escalonamento e afinidade.
function SkillDetails({ def, level }: { def: SkillDefinition; level: number }) {
  const mana = getEffectiveManaCost(def, level);
  const cooldown = getEffectiveCooldownMs(def, level) / 1000;
  const bonus = describeSkillLevelBonuses(def, level);
  const element = def.elementFollowsPlayer
    ? "o elemento que você escolheu"
    : def.element
      ? (ELEMENT_LABEL[def.element] ?? def.element)
      : null;
  return (
    <div className={styles.details}>
      <p className={styles.details_desc}>{def.description}</p>
      <dl className={styles.details_grid}>
        <dt>Custo</dt>
        <dd>{mana > 0 ? `${mana} de mana` : "Sem custo"}</dd>
        <dt>Alcance</dt>
        <dd>{def.range === "longo" ? `Longo (projétil até ${def.rangeDistance} tiles)` : "Curto (dispara na hora)"}</dd>
        <dt>Recarga</dt>
        <dd>{cooldown.toFixed(1)}s</dd>
        {def.damagePercent !== undefined && (
          <>
            <dt>Poder</dt>
            <dd>{def.damagePercent}% do seu dano</dd>
          </>
        )}
        {element && (
          <>
            <dt>Afinidade</dt>
            <dd>{element}</dd>
          </>
        )}
        <dt>Nível mínimo</dt>
        <dd>{def.requiredLevel}</dd>
      </dl>
      {bonus && <p className={styles.details_bonus}>Neste nível: {bonus}</p>}
      <p className={styles.details_scaling}>
        Evolui até o nível {getMaxSkillLevel(def)}: cada nível melhora o que a habilidade faz (veja “Neste nível”).
      </p>
    </div>
  );
}

// Livro de habilidades (v0.6) — parte 5 deu os slots (arrastar), parte 6
// dá o aprendizado de verdade: uma habilidade só pode ser arrastada pro
// slot depois de APRENDIDA (gasta 1 ponto de habilidade + nível mínimo,
// ver playerSkills.ts), e cada habilidade aprendida acumula XP sozinha
// ao ser usada — quando a XP enche, mais 1 ponto evolui ela de nível
// (deliberado, não automático, como decidido em conversa).
function SkillBookPanel({
  open,
  onClose,
  onSwitchTab,
  skills,
  classProgress,
  classId,
  unlockedActiveSlots,
  onEquipSkill,
  onUnequipSkill,
  onLearnSkill,
  onLevelUpSkill,
}: Props) {
  const [drag, setDrag] = useState<DragState>(null);
  const [hoverTarget, setHoverTarget] = useState<DropTarget>(null);
  const dragRef = useRef<DragState>(null);
  // 2º nível (v0.7): qual habilidade está com os detalhes abertos
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const toggleDetails = (id: string) => setExpandedId((cur) => (cur === id ? null : id));

  if (!open) return null;

  const allSkillIds = Object.keys(SKILLS);
  const learnedIds = allSkillIds.filter((id) => isSkillLearned(skills, id));
  // "Disponíveis pra aprender" = só as que o jogador DESCOBRIU lendo o livro
  // (PlayerSkills.discovered) e ainda não aprendeu.
  const learnableIds = allSkillIds.filter(
    (id) => !isSkillLearned(skills, id) && isSkillDiscovered(skills, id),
  );

  const isSlotUnlocked = (slotType: SkillSlotType, index: number) =>
    slotType === "passive" || index < unlockedActiveSlots;

  const startDrag = (e: React.PointerEvent, source: DragSource) => {
    e.preventDefault();

    const next: DragState = {
      source,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
    };
    dragRef.current = next;
    setDrag(next);

    const handleMove = (ev: PointerEvent) => {
      const current = dragRef.current;
      if (!current) return;
      const updated = { ...current, x: ev.clientX, y: ev.clientY };
      dragRef.current = updated;
      setDrag(updated);
      setHoverTarget(resolveSkillSlotTarget(ev.clientX, ev.clientY));
    };

    const handleUp = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);

      const current = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      setHoverTarget(null);
      if (!current) return;

      const moved = Math.hypot(
        ev.clientX - current.startX,
        ev.clientY - current.startY,
      );
      if (moved < TAP_THRESHOLD) return; // toque simples — sem ação nenhuma por enquanto

      const target = resolveSkillSlotTarget(ev.clientX, ev.clientY);

      if (current.source.type === "known") {
        if (target && isSlotUnlocked(target.slotType, target.index)) {
          onEquipSkill(current.source.skillId, target.slotType, target.index);
        }
        return;
      }

      const { slotType, index, skillId } = current.source;
      const droppedOnDifferentSlot =
        target && (target.slotType !== slotType || target.index !== index);

      if (
        droppedOnDifferentSlot &&
        target &&
        isSlotUnlocked(target.slotType, target.index)
      ) {
        onEquipSkill(skillId, target.slotType, target.index); // move
      } else if (!target) {
        onUnequipSkill(slotType, index); // arrastado pra fora — desequipa
      }
      // solto no MESMO slot de onde saiu → não faz nada
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const renderSlot = (slotType: SkillSlotType, index: number) => {
    const locked = !isSlotUnlocked(slotType, index);
    const skillId = skills[slotType][index];
    const def = skillId ? getSkillDefinition(skillId) : undefined;
    const isDragSource =
      drag?.source.type === "slot" &&
      drag.source.slotType === slotType &&
      drag.source.index === index;
    const isHovered =
      hoverTarget?.slotType === slotType &&
      hoverTarget.index === index &&
      !locked;

    return (
      <div
        key={`${slotType}-${index}`}
        data-skill-slot={`${slotType}-${index}`}
        className={[
          styles.slot,
          locked ? styles.slot_locked : "",
          isHovered ? styles.slot_hover : "",
          isDragSource ? styles.slot_dragging : "",
        ].join(" ")}
        onPointerDown={(e) => {
          if (locked || !def) return;
          startDrag(e, { type: "slot", slotType, index, skillId: def.id });
        }}
        title={locked ? "Travado" : def ? def.name : "Vazio"}
      >
        {locked ? (
          <img
            src="/assets/icons/cadeado.png"
            alt=""
            className={styles.lock_icon}
          />
        ) : (
          def &&
          !isDragSource &&
          (def.iconSrc ? (
            <img
              src={def.iconSrc}
              alt={def.name}
              draggable={false}
              className={styles.icon_img}
            />
          ) : (
            <span className={styles.icon} style={{ background: def.color }}>
              {def.name.charAt(0)}
            </span>
          ))
        )}
      </div>
    );
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={`${styles.panel} panel-frame`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className={styles.close_button}
          onClick={onClose}
          type="button"
          aria-label="Fechar"
        >
          <img
            src="/assets/icons/fechar.png"
            alt=""
            className={styles.close_icon}
          />
        </button>
        <div className="panel-scroll">
          <WindowTabs active="skills" onSelect={onSwitchTab} />
          <h2 className={styles.title}>Livro de Habilidades</h2>
          <p className={styles.points_row}>
            Pontos de habilidade: <strong>{classProgress.skillPoints}</strong>
          </p>

          <p className={styles.section_label}>
            Ativas ({unlockedActiveSlots}/{ACTIVE_SKILL_SLOT_COUNT})
          </p>
          <div className={styles.slot_grid}>
            {Array.from({ length: ACTIVE_SKILL_SLOT_COUNT }).map((_, i) =>
              renderSlot("active", i),
            )}
          </div>

          <p className={styles.section_label}>Passivas</p>
          <div className={styles.slot_grid}>
            {Array.from({ length: PASSIVE_SKILL_SLOT_COUNT }).map((_, i) =>
              renderSlot("passive", i),
            )}
          </div>

          <p className={styles.section_label}>Conhecidas</p>
          <div className={styles.known_list}>
            {learnedIds.length === 0 && (
              <p className={styles.empty}>
                Nenhuma habilidade aprendida ainda.
              </p>
            )}
            {learnedIds.map((skillId) => {
              const def = getSkillDefinition(skillId);
              const skillProgress = skills.learned[skillId];
              if (!def || !skillProgress) return null;

              const isDragSource =
                drag?.source.type === "known" &&
                drag.source.skillId === skillId;
              const required = xpRequiredForSkillLevel(skillProgress.level, classId);
              const maxLevel = getMaxSkillLevel(def);
              const atMaxLevel = skillProgress.level >= maxLevel;
              const xpPercent = atMaxLevel
                ? 100
                : Math.min(100, (skillProgress.xp / required) * 100);
              const readyToLevelUp = canLevelUpSkill(skills, skillId, classId);

              return (
                <Fragment key={skillId}>
                <div className={styles.known_card}>
                  <div
                    className={styles.known_drag_area}
                    onPointerDown={(e) =>
                      startDrag(e, { type: "known", skillId })
                    }
                    title={def.description}
                  >
                    {!isDragSource &&
                      (def.iconSrc ? (
                        <img
                          src={def.iconSrc}
                          alt={def.name}
                          draggable={false}
                          className={styles.icon_img}
                        />
                      ) : (
                        <span
                          className={styles.icon}
                          style={{ background: def.color }}
                        >
                          {def.name.charAt(0)}
                        </span>
                      ))}
                    <span className={styles.known_name}>{def.name}</span>
                    <span
                      className={styles.rarity_label}
                      style={{ color: SKILL_RARITY_COLOR[def.rarity] }}
                    >
                      {SKILL_RARITY_LABEL[def.rarity]}
                    </span>
                    <span className={styles.skill_level}>
                      Nv. {skillProgress.level}/{maxLevel}
                      {atMaxLevel ? " (máx.)" : ""}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={styles.details_button}
                    aria-expanded={expandedId === skillId}
                    onClick={() => toggleDetails(skillId)}
                  >
                    {expandedId === skillId ? "Fechar detalhes" : "Detalhes"}
                  </button>
                
                  <div
                    className={styles.xp_bar}
                    title={
                      atMaxLevel
                        ? "Nível máximo"
                        : `${skillProgress.xp} / ${required} XP`
                    }
                  >
                    <div
                      className={styles.xp_bar_fill}
                      style={{ width: `${xpPercent}%` }}
                    />
                  </div>
                  {readyToLevelUp && (
                    <button
                      type="button"
                      className={styles.level_up_button}
                      disabled={
                        classProgress.skillPoints <
                        SKILL_RARITY_COST[def.rarity]
                      }
                      onClick={() => onLevelUpSkill(skillId)}
                    >
                      Evoluir ({SKILL_RARITY_COST[def.rarity]}{" "}
                      {SKILL_RARITY_COST[def.rarity] === 1 ? "ponto" : "pontos"}
                      )
                    </button>
                  )}
                </div>
                {expandedId === skillId && <SkillDetails def={def} level={skillProgress.level} />}
                </Fragment>
              );
            })}
          </div>

          <p className={styles.section_label}>Disponíveis pra aprender</p>
          <div className={styles.known_list}>
            {learnableIds.length === 0 && (
              <p className={styles.empty}>
                Nada novo por aqui. Leia livros de habilidade pra descobrir
                novas.
              </p>
            )}
            {learnableIds.map((skillId) => {
              const def = getSkillDefinition(skillId);
              if (!def) return null;

              const cost = SKILL_RARITY_COST[def.rarity];
              const meetsLevel = classProgress.level >= def.requiredLevel;
              const classAllows = canLearnSkillWithClass(classId, def);
              const canLearn =
                classAllows && meetsLevel && classProgress.skillPoints >= cost;

              return (
                <Fragment key={skillId}>
                <div className={`${styles.known_card} ${styles.learnable_card}`}>
                  {def.iconSrc ? (
                    <img
                      src={def.iconSrc}
                      alt={def.name}
                      draggable={false}
                      className={styles.icon_img}
                    />
                  ) : (
                    <span
                      className={styles.icon}
                      style={{ background: def.color }}
                    >
                      {def.name.charAt(0)}
                    </span>
                  )}
                  <span className={styles.known_name}>{def.name}</span>
                  <span
                    className={styles.rarity_label}
                    style={{ color: SKILL_RARITY_COLOR[def.rarity] }}
                  >
                    {SKILL_RARITY_LABEL[def.rarity]}
                  </span>
                  <span className={styles.requirement_label}>
                    {classAllows
                      ? `Requer nível ${def.requiredLevel}`
                      : "Indisponível pra sua classe"}
                  </span>
                  <button
                    type="button"
                    className={styles.details_button}
                    aria-expanded={expandedId === skillId}
                    onClick={() => toggleDetails(skillId)}
                  >
                    {expandedId === skillId ? "Fechar detalhes" : "Detalhes"}
                  </button>
                  <button
                    type="button"
                    className={styles.learn_button}
                    disabled={!canLearn}
                    onClick={() => onLearnSkill(skillId)}
                  >
                    Aprender ({cost} {cost === 1 ? "ponto" : "pontos"})
                  </button>
                </div>
                {expandedId === skillId && <SkillDetails def={def} level={1} />}
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {drag &&
        (() => {
          const def = getSkillDefinition(drag.source.skillId);
          return (
            <div
              className={styles.drag_ghost}
              style={{ left: drag.x, top: drag.y }}
            >
              {def?.iconSrc ? (
                <img
                  src={def.iconSrc}
                  alt={def.name}
                  draggable={false}
                  className={styles.drag_ghost_img}
                />
              ) : (
                <span
                  className={styles.drag_ghost_fallback}
                  style={{ background: def?.color }}
                >
                  {def?.name.charAt(0)}
                </span>
              )}
            </div>
          );
        })()}
    </div>
  );
}

export default SkillBookPanel;
