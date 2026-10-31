import { getItemDefinition } from "../../entities/items/itemRegistry";
import type {
  EquipmentSlotKey,
  EquipmentState,
} from "../../entities/items/equipmentTypes";
import { CONSUMABLE_SLOT_KEYS } from "../../entities/items/equipmentTypes";
import { lightBarFraction } from "../../entities/items/stackMerge";
import styles from "./EquipmentHud.module.scss";

type Props = {
  equipment: EquipmentState;
  onConsume: (slotKey: EquipmentSlotKey) => void;
};

// Um slot individual — vazio mostra só a moldura tracejada; ocupado
// mostra ícone (ou cor+letra de fallback, mesmo padrão do
// InventoryPanel) + quantidade. Só os consumíveis (bolsos e mão
// esquerda) reagem a toque; mão direita (ferramenta) é só indicador
// visual aqui — equipar/desequipar continua sendo coisa do inventário.
function EquipmentSlotIcon({
  slotKey,
  equipment,
  onConsume,
}: {
  slotKey: EquipmentSlotKey;
  equipment: EquipmentState;
  onConsume: (slotKey: EquipmentSlotKey) => void;
}) {
  const slot = equipment[slotKey];
  const def = slot ? getItemDefinition(slot.itemId) : undefined;
  // Slot "consumível" só reage a toque de verdade se o item tiver
  // `effect` — mão esquerda também aceita item de luz (lanterna, v0.6),
  // que não consome ao tocar, então fica só indicador visual ali, igual
  // mão direita/núcleo.
  const isConsumable = CONSUMABLE_SLOT_KEYS.includes(slotKey) && !!def?.effect;

  return (
    <button
      type="button"
      className={`${styles.slot} ${!def ? styles.slot_empty : ""}`}
      disabled={!def || !isConsumable}
      onClick={() => onConsume(slotKey)}
      aria-label={def ? def.name : "Slot vazio"}
    >
      {def && slot && (
        <>
          {def.iconSrc ? (
            <img
              src={def.iconSrc}
              alt=""
              className={styles.icon_img}
              draggable={false}
            />
          ) : (
            <span
              className={styles.icon_fallback}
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
      )}
    </button>
  );
}

// HUD dos slots de equipamento (v0.5) — fica sempre visível durante o
// jogo, fora do InventoryPanel: 2 slots de bolso empilhados no canto
// inferior direito (acima do botão de coletar) e 3 no canto superior
// direito, abaixo do tempo/moedas desenhados no canvas (ver
// renderHud.ts) — as 2 mãos + o núcleo de chefão (se equipado, se
// gastando sozinho em combate, ver entities/items/nucleo.ts).
// Equipar/desequipar só pelo InventoryPanel — aqui só consome (bolsos e
// mão esquerda; núcleo e mão direita são só indicador visual).
function EquipmentHud({ equipment, onConsume }: Props) {
  return (
    <>
      <div className={styles.hand_group}>
        <EquipmentSlotIcon
          slotKey="handRight"
          equipment={equipment}
          onConsume={onConsume}
        />
        <EquipmentSlotIcon
          slotKey="handLeft"
          equipment={equipment}
          onConsume={onConsume}
        />
        <EquipmentSlotIcon
          slotKey="nucleo"
          equipment={equipment}
          onConsume={onConsume}
        />
      </div>

      <div className={styles.pocket_group}>
        <EquipmentSlotIcon
          slotKey="pocket1"
          equipment={equipment}
          onConsume={onConsume}
        />
        <EquipmentSlotIcon
          slotKey="pocket2"
          equipment={equipment}
          onConsume={onConsume}
        />
      </div>
    </>
  );
}

export default EquipmentHud;
