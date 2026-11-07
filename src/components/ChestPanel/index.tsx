import { useRef, useState } from "react";
import type { Inventory } from "../../entities/items/itemTypes";
import { getItemDefinition } from "../../entities/items/itemRegistry";
import styles from "./ChestPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  chestName: string;
  chestInventory: Inventory;
  playerInventory: Inventory;
  onMoveWithinChest: (from: number, to: number) => void;
  onMoveWithinPlayer: (from: number, to: number) => void;
  onTransferToChest: (fromPlayerIndex: number, toChestIndex: number) => void;
  onTransferToPlayer: (fromChestIndex: number, toPlayerIndex: number) => void;
};

type Side = "chest" | "player";
type SlotRef = { side: Side; index: number };

type DragState = {
  source: SlotRef;
  itemId: string;
  x: number;
  y: number;
  startX: number;
  startY: number;
} | null;

// Mesmo limiar de InventoryPanel — abaixo disso, em pixels, conta como
// TOQUE (não faz nada aqui, já que não existe ação de "usar"/"equipar"
// num baú), acima disso conta como arrasto de verdade.
const TAP_THRESHOLD = 8;

// Acha o slot (de qualquer um dos dois grids) que está embaixo do
// ponteiro AGORA — mesmo princípio de resolveDropTarget do
// InventoryPanel, só que distinguindo os dois lados via atributos
// `data-chest-index` / `data-player-index` em vez de um só.
function resolveDropTarget(clientX: number, clientY: number): SlotRef | null {
  const el = document.elementFromPoint(clientX, clientY);
  if (!el) return null;

  const chestEl = el.closest("[data-chest-index]");
  if (chestEl)
    return {
      side: "chest",
      index: Number(chestEl.getAttribute("data-chest-index")),
    };

  const playerEl = el.closest("[data-player-index]");
  if (playerEl)
    return {
      side: "player",
      index: Number(playerEl.getAttribute("data-player-index")),
    };

  return null;
}

// Painel de baú: dois grids (baú em cima, inventário do player embaixo)
// — arrastar move/empilha/troca DENTRO do mesmo grid (mesma lógica de
// moveItem) ou TRANSFERE entre os dois (transferItem), dependendo de
// onde o item é solto. Baú não tem peso nem ações de usar/equipar — só
// guardar e tirar (por isso não tem action_bar nem lixeira, diferente
// do InventoryPanel).
function ChestPanel({
  open,
  onClose,
  chestName,
  chestInventory,
  playerInventory,
  onMoveWithinChest,
  onMoveWithinPlayer,
  onTransferToChest,
  onTransferToPlayer,
}: Props) {
  const [drag, setDrag] = useState<DragState>(null);
  const [hoverTarget, setHoverTarget] = useState<SlotRef | null>(null);
  const dragRef = useRef<DragState>(null);

  if (!open) return null;

  const handlePointerDownOnSlot = (
    e: React.PointerEvent,
    source: SlotRef,
    itemId: string,
  ) => {
    e.preventDefault();

    const next: DragState = {
      source,
      itemId,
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
      setHoverTarget(resolveDropTarget(ev.clientX, ev.clientY));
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
      if (moved < TAP_THRESHOLD) return; // toque simples — sem ação própria aqui

      const target = resolveDropTarget(ev.clientX, ev.clientY);
      if (!target) return; // soltou fora de qualquer slot — não faz nada

      const { source } = current;
      if (source.side === target.side) {
        if (target.index === source.index) return;
        if (source.side === "chest") {
          onMoveWithinChest(source.index, target.index);
        } else {
          onMoveWithinPlayer(source.index, target.index);
        }
        return;
      }

      if (source.side === "player" && target.side === "chest") {
        onTransferToChest(source.index, target.index);
      } else if (source.side === "chest" && target.side === "player") {
        onTransferToPlayer(source.index, target.index);
      }
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const renderGrid = (inventory: Inventory, side: Side) => (
    <div className={styles.grid}>
      {inventory.map((slot, i) => {
        const def = slot ? getItemDefinition(slot.itemId) : undefined;
        const isDragSource =
          drag?.source.side === side && drag.source.index === i;
        const isHovered =
          hoverTarget?.side === side &&
          hoverTarget.index === i &&
          !isDragSource;

        return (
          <div
            key={i}
            data-chest-index={side === "chest" ? i : undefined}
            data-player-index={side === "player" ? i : undefined}
            className={[
              styles.slot,
              isHovered ? styles.slot_hover : "",
              isDragSource ? styles.slot_dragging : "",
            ].join(" ")}
            onPointerDown={(e) =>
              slot &&
              handlePointerDownOnSlot(e, { side, index: i }, slot.itemId)
            }
            title={def ? def.name : "Vazio"}
          >
            {def && slot && !isDragSource && (
              <>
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
                {slot.quantity > 1 && (
                  <span className={styles.qty}>{slot.quantity}</span>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <>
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
            <h2 className={styles.section_title}>{chestName}</h2>
            {renderGrid(chestInventory, "chest")}

            <h2 className={styles.section_title}>Inventário</h2>
            {renderGrid(playerInventory, "player")}

            <p className={styles.hint}>
              Arraste um item entre os dois pra guardar ou tirar do baú.
            </p>
          </div>
        </div>
      </div>

      {drag &&
        (() => {
          const dragDef = getItemDefinition(drag.itemId);
          return (
            <div
              className={styles.drag_ghost}
              style={{ left: drag.x, top: drag.y }}
            >
              {dragDef?.iconSrc ? (
                <img
                  src={dragDef.iconSrc}
                  alt={dragDef.name}
                  draggable={false}
                  className={styles.drag_ghost_img}
                />
              ) : (
                <span
                  className={styles.drag_ghost_fallback}
                  style={{ background: dragDef?.color }}
                >
                  {dragDef?.name.charAt(0)}
                </span>
              )}
            </div>
          );
        })()}
    </>
  );
}

export default ChestPanel;
