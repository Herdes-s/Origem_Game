import { useRef, useState } from "react";
import type { PlayerSkills, SkillSlotType } from "../../entities/player/playerSkills";
import { ACTIVE_SKILL_SLOT_COUNT, PASSIVE_SKILL_SLOT_COUNT } from "../../entities/player/playerSkills";
import { SKILLS, getSkillDefinition } from "../../entities/skills/skillRegistry";
import styles from "./SkillBookPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  skills: PlayerSkills;
  unlockedActiveSlots: number;
  onEquipSkill: (skillId: string, slotType: SkillSlotType, slotIndex: number) => void;
  onUnequipSkill: (slotType: SkillSlotType, slotIndex: number) => void;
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
// nada ainda — parte 5 não tem ação de toque simples, só arrasto),
// mesmo padrão/limiar do InventoryPanel.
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

// Livro de habilidades (v0.6, parte 5) — lista as habilidades
// "conhecidas" (por enquanto, TODAS as do registro — aprendizado de
// verdade com ponto de habilidade é a parte 6) e os slots pra equipar:
// 6 ativos (destravando com o nível — placeholder até "nível de classe"
// existir, ver countUnlockedActiveSlots) + 3 passivos (sempre
// destravados). Arrastar da lista pra um slot equipa; arrastar de um
// slot pra outro move; arrastar de um slot pra FORA desequipa — mesmo
// princípio de arrasto do InventoryPanel.
function SkillBookPanel({
  open,
  onClose,
  skills,
  unlockedActiveSlots,
  onEquipSkill,
  onUnequipSkill,
}: Props) {
  const [drag, setDrag] = useState<DragState>(null);
  const [hoverTarget, setHoverTarget] = useState<DropTarget>(null);
  const dragRef = useRef<DragState>(null);

  if (!open) return null;

  const knownSkillIds = Object.keys(SKILLS);

  const isSlotUnlocked = (slotType: SkillSlotType, index: number) =>
    slotType === "passive" || index < unlockedActiveSlots;

  const startDrag = (e: React.PointerEvent, source: DragSource) => {
    e.preventDefault();

    const next: DragState = { source, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY };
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

      const moved = Math.hypot(ev.clientX - current.startX, ev.clientY - current.startY);
      if (moved < TAP_THRESHOLD) return; // toque simples — sem ação nenhuma por enquanto

      const target = resolveSkillSlotTarget(ev.clientX, ev.clientY);

      if (current.source.type === "known") {
        if (target && isSlotUnlocked(target.slotType, target.index)) {
          onEquipSkill(current.source.skillId, target.slotType, target.index);
        }
        return;
      }

      const { slotType, index, skillId } = current.source;
      const droppedOnDifferentSlot = target && (target.slotType !== slotType || target.index !== index);

      if (droppedOnDifferentSlot && target && isSlotUnlocked(target.slotType, target.index)) {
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
      drag?.source.type === "slot" && drag.source.slotType === slotType && drag.source.index === index;
    const isHovered = hoverTarget?.slotType === slotType && hoverTarget.index === index && !locked;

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
          <img src="/assets/icons/cadeado.png" alt="" className={styles.lock_icon} />
        ) : (
          def &&
          !isDragSource &&
          (def.iconSrc ? (
            <img src={def.iconSrc} alt={def.name} draggable={false} className={styles.icon_img} />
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
      <div className={`${styles.panel} panel-frame`} onClick={(e) => e.stopPropagation()}>
        <button className={styles.close_button} onClick={onClose} type="button" aria-label="Fechar">
          <img src="/assets/icons/fechar.png" alt="" className={styles.close_icon} />
        </button>

        <h2 className={styles.title}>Livro de Habilidades</h2>

        <p className={styles.section_label}>
          Ativas ({unlockedActiveSlots}/{ACTIVE_SKILL_SLOT_COUNT})
        </p>
        <div className={styles.slot_grid}>
          {Array.from({ length: ACTIVE_SKILL_SLOT_COUNT }).map((_, i) => renderSlot("active", i))}
        </div>

        <p className={styles.section_label}>Passivas</p>
        <div className={styles.slot_grid}>
          {Array.from({ length: PASSIVE_SKILL_SLOT_COUNT }).map((_, i) => renderSlot("passive", i))}
        </div>

        <p className={styles.section_label}>Conhecidas</p>
        <div className={styles.known_list}>
          {knownSkillIds.length === 0 && <p className={styles.empty}>Nenhuma habilidade conhecida ainda.</p>}
          {knownSkillIds.map((skillId) => {
            const def = getSkillDefinition(skillId);
            if (!def) return null;
            const isDragSource = drag?.source.type === "known" && drag.source.skillId === skillId;

            return (
              <div
                key={skillId}
                className={styles.known_card}
                onPointerDown={(e) => startDrag(e, { type: "known", skillId })}
                title={def.description}
              >
                {!isDragSource &&
                  (def.iconSrc ? (
                    <img src={def.iconSrc} alt={def.name} draggable={false} className={styles.icon_img} />
                  ) : (
                    <span className={styles.icon} style={{ background: def.color }}>
                      {def.name.charAt(0)}
                    </span>
                  ))}
                <span className={styles.known_name}>{def.name}</span>
              </div>
            );
          })}
        </div>
      </div>

      {drag &&
        (() => {
          const def = getSkillDefinition(drag.source.skillId);
          return (
            <div className={styles.drag_ghost} style={{ left: drag.x, top: drag.y }}>
              {def?.iconSrc ? (
                <img src={def.iconSrc} alt={def.name} draggable={false} className={styles.drag_ghost_img} />
              ) : (
                <span className={styles.drag_ghost_fallback} style={{ background: def?.color }}>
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
