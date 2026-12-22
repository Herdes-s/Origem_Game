// Fazenda (v0.7): liga as regras de entities/farm/farm.ts ao jogo — inventário,
// moedas, relógio e o desenho dos canteiros. Mensagens de feedback vão pro painel.
import { useCallback, useEffect, useRef, useState, type Dispatch, type RefObject, type SetStateAction } from "react";
import {
  FARM_PLOT_IDS,
  clearPlot,
  createEmptyFarm,
  farmLevel,
  fertilize,
  harvest,
  isWatered,
  plant,
  plotStage,
  plow,
  teachCrops,
  updateFarm,
  waterPlot,
  type ActionResult,
  type FarmState,
  type Plot,
} from "../../../entities/farm/farm";
import { CROPS } from "../../../entities/farm/crops";
import { FARM_BUYS, FARM_SELLS } from "../../../entities/farm/farmTrade";
import { setFarmRenderState } from "../../../entities/farm/farmRender";
import { addItem, countItem, computeInventoryWeight, removeItemById } from "../../../entities/items/inventory";
import { computeCarryCapacity } from "../../../entities/items/weight";
import type { Inventory } from "../../../entities/items/itemTypes";
import type { PlayerAttributes } from "../../../entities/player/playerAttributes";
import type { SaveData } from "../../../entities/save/saveGame";

type Args = {
  savedGame: SaveData | null;
  totalPlayedMs: number;
  totalPlayedMsRef: RefObject<number>;
  inventoryRef: RefObject<Inventory>;
  setInventory: Dispatch<SetStateAction<Inventory>>;
  attributes: PlayerAttributes;
  setAttributes: Dispatch<SetStateAction<PlayerAttributes>>;
  moedas: number;
  setMoedas: Dispatch<SetStateAction<number>>;
  handleItemObtained: (itemId: string) => void;
};

export function useFarm({
  savedGame,
  totalPlayedMs,
  totalPlayedMsRef,
  inventoryRef,
  setInventory,
  attributes,
  setAttributes,
  moedas,
  setMoedas,
  handleItemObtained,
}: Args) {
  const [farm, setFarm] = useState<FarmState>(() => {
    const saved = savedGame?.farm;
    const empty = createEmptyFarm(FARM_PLOT_IDS);
    return saved ? { ...empty, ...saved, taught: saved.taught ?? {}, plots: { ...empty.plots, ...saved.plots } } : empty;
  });
  const farmRef = useRef(farm);
  const [message, setMessage] = useState<string | null>(null);

  const commit = useCallback((next: FarmState) => {
    farmRef.current = next;
    setFarm(next);
  }, []);

  // Relógio: avança as plantas a cada tick de 1s do tempo de jogo.
  useEffect(() => {
    commit(updateFarm(farmRef.current, totalPlayedMs));
  }, [totalPlayedMs, commit]);

  // Desenho dos canteiros no mapa
  useEffect(() => {
    const snap: Record<string, { stage: ReturnType<typeof plotStage>; watered: boolean; cropId?: string }> = {};
    for (const plot of Object.values(farm.plots)) {
      snap[plot.id] = { stage: plotStage(plot), watered: isWatered(plot, totalPlayedMs), cropId: plot.cropId };
    }
    setFarmRenderState(snap);
  }, [farm, totalPlayedMs]);

  const setInv = useCallback(
    (next: Inventory) => {
      inventoryRef.current = next;
      setInventory(next);
      setAttributes((prev) => ({ ...prev, secondary: { ...prev.secondary, peso: computeInventoryWeight(next) } }));
    },
    [inventoryRef, setInventory, setAttributes],
  );

  const apply = (plotId: string, result: ActionResult<Plot>): boolean => {
    if (!result.ok) {
      setMessage(result.reason);
      return false;
    }
    commit({ ...farmRef.current, plots: { ...farmRef.current.plots, [plotId]: result.value } });
    setMessage(null);
    return true;
  };

  const current = (plotId: string) => farmRef.current.plots[plotId];

  const handlePlow = (plotId: string) => apply(plotId, plow(current(plotId)));

  const handlePlant = (plotId: string, cropId: string) => {
    if (countItem(inventoryRef.current, cropId) < 1) return setMessage("Você não tem esse fruto para plantar.");
    const result = plant(current(plotId), cropId, totalPlayedMsRef.current);
    if (!apply(plotId, result)) return;
    setInv(removeItemById(inventoryRef.current, cropId, 1));
    // lendárias entram no livro na primeira vez que são plantadas
    commit(teachCrops(farmRef.current, [cropId]));
  };

  const handleWater = (plotId: string) => apply(plotId, waterPlot(current(plotId), totalPlayedMsRef.current));

  const handleFertilize = (plotId: string, itemId: string) => {
    if (countItem(inventoryRef.current, itemId) < 1) return setMessage("Você não tem esse adubo.");
    if (apply(plotId, fertilize(current(plotId), itemId))) setInv(removeItemById(inventoryRef.current, itemId, 1));
  };

  const handleClear = (plotId: string) => apply(plotId, clearPlot(current(plotId)));

  const handleHarvest = (plotId: string) => {
    const result = harvest(updateFarm(farmRef.current, totalPlayedMsRef.current).plots[plotId]);
    if (!result.ok) return setMessage(result.reason);
    const { plot, cropId, quantity } = result.value;
    const capacity = computeCarryCapacity(attributes.primary.for);
    const added = addItem(inventoryRef.current, cropId, quantity, attributes.secondary.peso, capacity);
    if (added.added < quantity) return setMessage("Sem espaço ou peso sobrando na mochila para colher.");
    setInv(added.inventory);
    handleItemObtained(cropId);
    commit({ ...farmRef.current, plots: { ...farmRef.current.plots, [plotId]: plot } });
    setMessage(`Colheu ${quantity} ${CROPS[cropId]?.label ?? cropId}.`);
  };

  // Comerciante ──────────────────────────────────────────────
  // Vende TODO o excedente de um fruto (sobe o nível da fazenda).
  const handleSellCrop = (itemId: string) => {
    const price = FARM_BUYS[itemId];
    const qty = countItem(inventoryRef.current, itemId);
    if (price === undefined || qty < 1) return;
    setInv(removeItemById(inventoryRef.current, itemId, qty));
    setMoedas((m) => m + price * qty);
    commit({ ...farmRef.current, delivered: farmRef.current.delivered + qty });
    setMessage(`Vendeu ${qty} por ${price * qty} moedas.`);
  };

  const handleBuySeed = (itemId: string) => {
    const offer = FARM_SELLS.find((s) => s.itemId === itemId);
    if (!offer || moedas < offer.price) return setMessage("Moedas insuficientes.");
    const capacity = computeCarryCapacity(attributes.primary.for);
    const added = addItem(inventoryRef.current, itemId, 1, attributes.secondary.peso, capacity);
    if (added.added < 1) return setMessage("Sem espaço ou peso sobrando na mochila.");
    setInv(added.inventory);
    setMoedas((m) => m - offer.price);
    handleItemObtained(itemId);
    setMessage(null);
  };

  const handleTeachCrops = () => commit(teachCrops(farmRef.current, Object.values(CROPS).filter((c) => !c.legendary).map((c) => c.id)));

  // Dormir: o tempo passou dormindo (plantas contam o tempo seco pela metade).
  const syncAfterSleep = (beforeMs: number, afterMs: number) => {
    commit(updateFarm(updateFarm(farmRef.current, beforeMs, false), afterMs, true));
  };

  return {
    farm,
    farmRef,
    farmLevelNow: farmLevel(farm.delivered),
    message,
    clearMessage: () => setMessage(null),
    handlePlow,
    handlePlant,
    handleWater,
    handleFertilize,
    handleClear,
    handleHarvest,
    handleSellCrop,
    handleBuySeed,
    handleTeachCrops,
    syncAfterSleep,
  };
}
