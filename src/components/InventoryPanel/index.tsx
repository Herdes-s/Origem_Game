import { useRef, useState } from "react";
import type { Inventory } from "../../entities/items/itemTypes";
import { getItemDefinition } from "../../entities/items/itemRegistry";
import {
  ARMOR_SLOT_KEYS,
  type EquipmentSlotKey,
  type EquipmentState,
} from "../../entities/items/equipmentTypes";
import { canEquipInSlot } from "../../entities/items/equipment";
import { ARMOR_PIECE_SLOT, armorLayerSrc, getEquippedArmorLayers } from "../../entities/items/armor";
import ItemDetail from "../ItemDetail";
import {
  formatLightTime,
  lightBarFraction,
  remainingLightMs,
} from "../../entities/items/stackMerge";
import WindowTabs, { type WindowTabId } from "../WindowTabs";
import styles from "./InventoryPanel.module.scss";

// Ícone "fantasma" de cada slot vazio (v0.7): mostra o TIPO de item que o slot
// aceita, em silhueta clara — usa o ícone de um item representativo.
const EQUIP_SLOT_GHOST: Record<EquipmentSlotKey, string> = {
  handRight: "/assets/items/espada_de_ferro.png",
  handLeft: "/assets/items/lanterna.png",
  pocket1: "/assets/items/pocao_cura_fraca.png",
  pocket2: "/assets/items/pocao_cura_fraca.png",
  nucleo: "/assets/items/fragmento.png",
  armor1: "/assets/items/capacete_de_ferro.png",
  armor2: "/assets/items/peitoral_de_ferro.png",
  armor3: "/assets/items/calca_de_ferro.png",
  armor4: "/assets/items/botas_de_ferro.png",
};

// Rótulo curto de cada slot de equipamento — usado nos botões de
// "Equipar" (action bar) e no title/aria-label de cada slot.
const EQUIP_SLOT_LABEL: Record<EquipmentSlotKey, string> = {
  handRight: "Mão Direita",
  handLeft: "Mão Esquerda",
  pocket1: "Bolso 1",
  pocket2: "Bolso 2",
  nucleo: "Núcleo",
  // Armadura (v0.6): cada slot é de UMA peça (ver items/armor.ts)
  armor1: "Capacete",
  armor2: "Peitoral",
  armor3: "Calça",
  armor4: "Botas",
};

// Mão, bolsos e núcleo: o grupo da direita da seção de equipamento.
const HAND_POCKET_SLOT_KEYS: EquipmentSlotKey[] = [
  "handRight",
  "handLeft",
  "pocket1",
  "pocket2",
  "nucleo",
];

// TODOS os slots que aceitam alguma coisa (agora incluindo os 4 de armadura, que
// cada um só aceita a sua peça — ver canEquipInSlot) — é a lista usada pra montar
// os botões "Equipar" (filtrada por canEquipInSlot) e os alvos de arrastar.
const EQUIPPABLE_SLOT_KEYS: EquipmentSlotKey[] = [
  ...HAND_POCKET_SLOT_KEYS,
  ...ARMOR_SLOT_KEYS,
];

type Props = {
  open: boolean;
  onClose: () => void;
  // Abas Status | Mochila | Habilidades (v0.7) — troca de janela sem passar pelo menu.
  onSwitchTab?: (tab: WindowTabId) => void;
  inventory: Inventory;
  equipment: EquipmentState;
  currentWeight: number;
  carryCapacity: number;
  onMoveItem: (from: number, to: number) => void;
  onConfirmDiscard: (slotIndex: number) => void;
  onUseItem: (slotIndex: number) => void;
  onEquipItem: (fromIndex: number, slotKey: EquipmentSlotKey) => void;
  onUnequipItem: (slotKey: EquipmentSlotKey) => void;
  onConsumeEquipped: (slotKey: EquipmentSlotKey) => void;
};

type DragSource =
  | { type: "grid"; index: number }
  | { type: "equip"; slotKey: EquipmentSlotKey };

type DragState = {
  source: DragSource;
  itemId: string;
  x: number; // clientX atual do ponteiro (tela, não mundo)
  y: number; // clientY atual do ponteiro
  startX: number; // posição onde o toque começou — mede se foi arrasto ou só um toque
  startY: number;
} | null;

// Abaixo disso, em pixels, o pointerdown+up conta como TOQUE (seleciona
// o slot), não arrasto (mover/trocar/lixeira). Generoso o bastante pra
// não confundir um toque tremido no celular com início de arrasto.
const TAP_THRESHOLD = 8;

type DropTarget = number | "trash" | EquipmentSlotKey | null;

// Acha o que está embaixo do ponteiro AGORA (elemento real do DOM), em
// vez de calcular retângulos de cada slot manualmente — mais robusto a
// mudanças de layout/zoom/scroll, e funciona igual pra mouse e toque
// (Pointer Events unificam os dois).
function resolveDropTarget(clientX: number, clientY: number): DropTarget {
  const el = document.elementFromPoint(clientX, clientY);
  if (!el) return null;

  if (el.closest('[data-trash="true"]')) return "trash";

  const equipEl = el.closest("[data-equip-slot]");
  if (equipEl)
    return equipEl.getAttribute("data-equip-slot") as EquipmentSlotKey;

  const slotEl = el.closest("[data-slot-index]");
  if (slotEl) return Number(slotEl.getAttribute("data-slot-index"));

  return null;
}

// Painel de inventário: 10 slots (item igual empilha, item diferente
// ocupa slot próprio), barra de peso/capacidade (capacidade escala com
// FOR — ver entities/items/weight.ts), arrastar pra mover/trocar/empilhar
// entre slots, e uma lixeira (com confirmação) que devolve o item pro
// mundo.
function InventoryPanel({
  open,
  onClose,
  onSwitchTab,
  inventory,
  equipment,
  currentWeight,
  carryCapacity,
  onMoveItem,
  onConfirmDiscard,
  onUseItem,
  onEquipItem,
  onUnequipItem,
  onConsumeEquipped,
}: Props) {
  const [drag, setDrag] = useState<DragState>(null);
  const [hoverTarget, setHoverTarget] = useState<DropTarget>(null);
  const [pendingDiscard, setPendingDiscard] = useState<number | null>(null);
  // Toque simples (sem arrastar) num slot com item seleciona ele — mostra
  // o botão "Usar" se for consumível. Arrastar continua servendo pra
  // mover/trocar/lixeira, sem conflito (ver TAP_THRESHOLD abaixo).
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  // Mesma ideia, mas pra um slot de EQUIPAMENTO selecionado (toque, sem
  // arrastar) — mostra "Usar"/"Desequipar" na action bar. Nunca os dois
  // selecionados ao mesmo tempo (selecionar um limpa o outro).
  const [selectedEquipSlot, setSelectedEquipSlot] =
    useState<EquipmentSlotKey | null>(null);

  // Fecha e já limpa a seleção — sem isso, ela ficaria presa pra próxima
  // vez que abrir (o componente não desmonta ao "fechar", só retorna
  // null aqui embaixo). Usado nos dois gestos de fechar que o próprio
  // componente controla (fundo escurecido e botão ×).
  const handleClose = () => {
    setSelectedSlot(null);
    setSelectedEquipSlot(null);
    onClose();
  };

  // Espelho síncrono do `drag` — o listener de pointerup é criado uma vez
  // no pointerdown e precisa ler o valor MAIS RECENTE, não o que estava
  // em vigor quando ele foi criado (closure presa no state antigo).
  const dragRef = useRef<DragState>(null);

  const weightPercent = Math.min(100, (currentWeight / carryCapacity) * 100);
  const isFull = currentWeight >= carryCapacity;

  const handlePointerDownOnSource = (
    e: React.PointerEvent,
    source: DragSource,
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

      if (moved < TAP_THRESHOLD) {
        // toque simples, sem arrastar de verdade — seleciona/deseleciona
        if (current.source.type === "grid") {
          const index = current.source.index;
          setSelectedEquipSlot(null);
          setSelectedSlot((prev) => (prev === index ? null : index));
        } else {
          const key = current.source.slotKey;
          setSelectedSlot(null);
          setSelectedEquipSlot((prev) => (prev === key ? null : key));
        }
        return;
      }

      setSelectedSlot(null); // qualquer arrasto de verdade cancela a seleção
      setSelectedEquipSlot(null);

      const target = resolveDropTarget(ev.clientX, ev.clientY);

      if (current.source.type === "grid") {
        const fromIndex = current.source.index;
        if (target === "trash") {
          setPendingDiscard(fromIndex);
        } else if (typeof target === "number" && target !== fromIndex) {
          onMoveItem(fromIndex, target);
        } else if (typeof target === "string") {
          onEquipItem(fromIndex, target);
        }
      } else {
        // Arrastado PRA FORA de um slot de equipamento — tira ele de lá,
        // não importa muito onde exatamente foi solto (no grid, na
        // lixeira, ou até fora de qualquer slot): o gesto de "puxar" já
        // significa "não quero mais isso equipado". Só ignora se soltar
        // de volta no MESMO slot de onde saiu (não fez nada de fato).
        if (target !== current.source.slotKey) {
          onUnequipItem(current.source.slotKey);
        }
      }
      // solto em qualquer outro lugar (fora de um slot/equip/lixeira) → não faz nada
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const handleSlotPointerDown = (e: React.PointerEvent, index: number) => {
    const slot = inventory[index];
    if (!slot) return;
    handlePointerDownOnSource(e, { type: "grid", index }, slot.itemId);
  };

  const handleEquipSlotPointerDown = (
    e: React.PointerEvent,
    slotKey: EquipmentSlotKey,
  ) => {
    const slot = equipment[slotKey];
    if (!slot) return;
    handlePointerDownOnSource(e, { type: "equip", slotKey }, slot.itemId);
  };

  const pendingSlot =
    pendingDiscard !== null ? inventory[pendingDiscard] : null;
  const pendingDef = pendingSlot
    ? getItemDefinition(pendingSlot.itemId)
    : undefined;

  if (!open) return null;


  // Um slot de equipamento (mão, bolso, núcleo OU armadura): o mesmo desenho e o
  // mesmo tratamento de toque/arrastar pra todos.
  const renderEquipSlot = (key: EquipmentSlotKey) => {
                  const slot = equipment[key];
                  const def = slot ? getItemDefinition(slot.itemId) : undefined;
                  const isDragSource =
                    drag?.source.type === "equip" &&
                    drag.source.slotKey === key;
                  const isHovered = hoverTarget === key && !isDragSource;
                  const isSelected = selectedEquipSlot === key;

                  return (
                    <div
                      key={key}
                      data-equip-slot={key}
                      className={[
                        styles.slot,
                        isHovered ? styles.slot_hover : "",
                        isDragSource ? styles.slot_dragging : "",
                        isSelected ? styles.slot_selected : "",
                      ].join(" ")}
                      onPointerDown={(e) => handleEquipSlotPointerDown(e, key)}
                      title={def ? def.name : EQUIP_SLOT_LABEL[key]}
                    >
                      {def && slot ? (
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
                          {def.nucleo && (
                            <span className={styles.charge_bar}>
                              <span
                                className={styles.charge_bar_fill}
                                style={{
                                  width: `${((slot.charge ?? def.nucleo.totalChargeMs) / def.nucleo.totalChargeMs) * 100}%`,
                                }}
                              />
                            </span>
                          )}
                          {def.lightSource?.unitDurationMs && (
                            <span className={styles.charge_bar}>
                              <span
                                className={styles.charge_bar_fill}
                                style={{
                                  width: `${lightBarFraction(slot, def.lightSource.unitDurationMs, def.maxStack) * 100}%`,
                                }}
                              />
                            </span>
                          )}
                        </>
                      ) : (
                        <span className={styles.slot_placeholder}>
                          <img
                            src={EQUIP_SLOT_GHOST[key]}
                            alt=""
                            className={styles.slot_ghost}
                            draggable={false}
                          />
                          <span className={styles.slot_placeholder_text}>{EQUIP_SLOT_LABEL[key]}</span>
                        </span>
                      )}
                    </div>
                  );
  };

  return (
    <>
      <div className={styles.backdrop} onClick={handleClose}>
        <div
          className={`${styles.panel} panel-frame`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className={styles.close_button}
            onClick={handleClose}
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
          <WindowTabs active="inventory" onSelect={onSwitchTab} />
            <div className={styles.pages}>
              <section className={styles.page_left} aria-label="Equipamento">
                <h3 className={styles.page_title}>Equipamento</h3>
            <div className={styles.equip_section}>
              <div className={styles.armor_column}>
                {/* O boneco mostra a ARMADURA vestida: as camadas da sheet de idle por
                    cima, na mesma ordem de desenho do mapa (calça, botas, peitoral,
                    capacete — ver ARMOR_DRAW_ORDER). */}
                <div className={styles.player_skin}>
                  {getEquippedArmorLayers(equipment).map((layer) => (
                    <div
                      key={layer.piece}
                      className={styles.player_skin_layer}
                      style={{
                        backgroundImage: `url("${armorLayerSrc(layer.set, layer.piece, "player_idle")}")`,
                      }}
                    />
                  ))}
                </div>
                <div className={styles.armor_grid}>
                  {ARMOR_SLOT_KEYS.map(renderEquipSlot)}
                </div>
              </div>

              <div className={styles.hand_pocket_grid}>
                {HAND_POCKET_SLOT_KEYS.map(renderEquipSlot)}
              </div>
            </div>

              </section>
              <section className={styles.page_right} aria-label="Mochila">
                <h3 className={styles.page_title}>Mochila</h3>
            <div className={styles.weight_row}>
              <span>
                Carga: {currentWeight.toFixed(1)} / {carryCapacity.toFixed(1)}
              </span>
              {isFull && <span className={styles.full_badge}>CHEIO</span>}
            </div>
            <div className={styles.weight_bar}>
              <div
                className={
                  isFull ? styles.weight_bar_fill_full : styles.weight_bar_fill
                }
                style={{ width: `${weightPercent}%` }}
              />
            </div>

            <div className={styles.grid}>
              {inventory.map((slot, i) => {
                const def = slot ? getItemDefinition(slot.itemId) : undefined;
                const isDragSource =
                  drag?.source.type === "grid" && drag.source.index === i;
                const isHovered = hoverTarget === i && !isDragSource;
                const isSelected = selectedSlot === i;

                return (
                  <div
                    key={i}
                    data-slot-index={i}
                    className={[
                      styles.slot,
                      isHovered ? styles.slot_hover : "",
                      isDragSource ? styles.slot_dragging : "",
                      isSelected ? styles.slot_selected : "",
                    ].join(" ")}
                    onPointerDown={(e) => handleSlotPointerDown(e, i)}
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

              </section>
            </div>

            {(() => {
              if (selectedSlot !== null) {
                const selected = inventory[selectedSlot];
                const selectedDef = selected
                  ? getItemDefinition(selected.itemId)
                  : undefined;
                if (!selected || !selectedDef) return null;

                const equipTargets = EQUIPPABLE_SLOT_KEYS.filter((key) =>
                  canEquipInSlot(selected.itemId, key),
                );

                const equippedSameSlot = selectedDef.armor
                  ? (equipment[ARMOR_PIECE_SLOT[selectedDef.armor.piece]]?.itemId ?? null)
                  : null;

                return (
                  <>
                  <div className={styles.detail_box}>
                    <ItemDetail itemId={selected.itemId} equippedItemId={equippedSameSlot} compact />
                  </div>
                  <div className={styles.action_bar}>
                    <span>
                      {selectedDef.name}
                      {selectedDef.lightSource?.unitDurationMs
                        ? ` — luz: ${formatLightTime(remainingLightMs(selected, selectedDef.lightSource.unitDurationMs))}`
                        : ""}
                    </span>
                    <div className={styles.action_buttons}>
                      {(selectedDef.effect || selectedDef.teachesSkillId) && (
                        <button
                          type="button"
                          className={styles.use_button}
                          onClick={() => {
                            onUseItem(selectedSlot);
                            setSelectedSlot(null);
                          }}
                        >
                          {selectedDef.teachesSkillId ? "Ler" : "Usar"}
                        </button>
                      )}
                      {equipTargets.map((key) => (
                        <button
                          key={key}
                          type="button"
                          className={styles.equip_button}
                          onClick={() => {
                            onEquipItem(selectedSlot, key);
                            setSelectedSlot(null);
                          }}
                        >
                          Equipar ({EQUIP_SLOT_LABEL[key]})
                        </button>
                      ))}
                    </div>
                  </div>
                  </>
                );
              }

              if (selectedEquipSlot !== null) {
                const selected = equipment[selectedEquipSlot];
                const selectedDef = selected
                  ? getItemDefinition(selected.itemId)
                  : undefined;
                if (!selected || !selectedDef) return null;

                return (
                  <div className={styles.action_bar}>
                    <span>{selectedDef.name}</span>
                    <div className={styles.action_buttons}>
                      {selectedDef.effect && (
                        <button
                          type="button"
                          className={styles.use_button}
                          onClick={() => {
                            onConsumeEquipped(selectedEquipSlot);
                            setSelectedEquipSlot(null);
                          }}
                        >
                          Usar
                        </button>
                      )}
                      <button
                        type="button"
                        className={styles.equip_button}
                        onClick={() => {
                          onUnequipItem(selectedEquipSlot);
                          setSelectedEquipSlot(null);
                        }}
                      >
                        Desequipar
                      </button>
                    </div>
                  </div>
                );
              }

              return null;
            })()}

            <div
              data-trash="true"
              className={[
                styles.trash,
                hoverTarget === "trash" ? styles.trash_hover : "",
              ].join(" ")}
            >
              <img
                src="/assets/icons/descartar.png"
                alt=""
                className={styles.trash_icon}
              />
              Arraste um item aqui pra descartar
            </div>
          </div>
        </div>
      </div>

      {/* Ícone fantasma seguindo o dedo/cursor durante o arrasto */}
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

      {/* Confirmação de descarte — evita perder item por soltar sem querer na lixeira */}
      {pendingDiscard !== null && pendingSlot && (
        <div className={styles.confirm_overlay}>
          <div className={styles.confirm_box}>
            <p>
              Descartar {pendingSlot.quantity}x {pendingDef?.name ?? "item"}?
            </p>
            <div className={styles.confirm_buttons}>
              <button
                type="button"
                className={styles.confirm_button_discard}
                onClick={() => {
                  onConfirmDiscard(pendingDiscard);
                  setPendingDiscard(null);
                }}
              >
                Descartar
              </button>
              <button
                type="button"
                className={styles.confirm_button_cancel}
                onClick={() => setPendingDiscard(null)}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default InventoryPanel;
