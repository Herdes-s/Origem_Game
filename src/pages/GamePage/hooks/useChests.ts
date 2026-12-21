// Baús: o mais próximo, conteúdo de cada baú, versão do loot já entregue,
// baú aberto e as transferências entre baú e inventário.
import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { type PlayerAttributes } from "../../../entities/player/playerAttributes";
import { getCurrentMapId } from "../../../data/maps";
import type { Inventory } from "../../../entities/items/itemTypes";
import { getItemDefinition } from "../../../entities/items/itemRegistry";
import { findTransferSlot, moveItem, transferItem } from "../../../entities/items/inventory";
import { computeCarryCapacity } from "../../../entities/items/weight";
import { createEmptyChestInventory, chestKey, applyChestLoot, CHEST_SIZE } from "../../../entities/items/world/chest";
import type { ChestConfig } from "../../../data/maps/types";
import type { SaveData } from "../../../entities/save/saveGame";
import type { ActivePanel } from "../types";

export function useChests({
  savedGame,
  inventory,
  setInventory,
  attributes,
  setActivePanel,
}: {
  savedGame: SaveData | null;
  inventory: Inventory;
  setInventory: Dispatch<SetStateAction<Inventory>>;
  attributes: PlayerAttributes;
  setActivePanel: Dispatch<SetStateAction<ActivePanel | null>>;
}) {
  // Baú mais próximo agora (ou null) — mesmo padrão de nearbyNpc/
  // nearbyNode (ver entities/items/world/chest.ts). Guarda o CONFIG do
  // mapa (tx/ty/name/size), não o conteúdo — o conteúdo vem de `chests`
  // abaixo, indexado por chestKey.
  const [nearbyChest, setNearbyChest] = useState<ChestConfig | null>(null);
  const handleNearChestChange = useCallback((chest: ChestConfig | null) => {
    setNearbyChest(chest);
  }, []);

  // Conteúdo de TODOS os baús já abertos ao menos uma vez, indexado por
  // chestKey(mapId, tx, ty) — cada chave é um Inventory PRÓPRIO, nunca
  // compartilhado entre baús (ver entities/items/world/chest.ts). Baú
  // que nunca foi aberto simplesmente não tem entrada aqui ainda (nasce
  // vazio na hora, não precisa inicializar todo baú do jogo de antemão).
  const [chests, setChests] = useState<Record<string, Inventory>>(
    savedGame?.chests ?? {},
  );
  const chestsRef = useRef<Record<string, Inventory>>(chests);
  useEffect(() => {
    chestsRef.current = chests;
  }, [chests]);

  // Qual versão do LOOT de cada baú já foi entregue (ver applyChestLoot e
  // ChestConfig.loot) — por chestKey. Ref-espelho pro save ler sem closure
  // velha, mesmo padrão de `chests` acima.
  const [chestLootVersions, setChestLootVersions] = useState<
    Record<string, number>
  >(savedGame?.chestLootVersions ?? {});
  const chestLootVersionsRef =
    useRef<Record<string, number>>(chestLootVersions);
  useEffect(() => {
    chestLootVersionsRef.current = chestLootVersions;
  }, [chestLootVersions]);

  // Qual baú está com o ChestPanel aberto agora (ou null) — guarda a
  // chave/nome/tamanho JÁ resolvidos no momento de abrir (não fica
  // reagindo a nearbyChest depois de aberto, então não fecha sozinho se
  // o player se afastar um pouco enquanto olha o conteúdo).
  const [openChest, setOpenChest] = useState<{
    key: string;
    name: string;
    size: number;
  } | null>(null);
  const currentChestInventory = openChest
    ? (chests[openChest.key] ?? createEmptyChestInventory(openChest.size))
    : createEmptyChestInventory();

  // Abre o ChestPanel do baú mais próximo agora — resolve a chave/nome/
  // tamanho NA HORA de abrir (ver comentário de `openChest` acima).
  const handleOpenChest = () => {
    if (!nearbyChest) return;
    const key = chestKey(getCurrentMapId(), nearbyChest.tx, nearbyChest.ty);
    const size = nearbyChest.size ?? CHEST_SIZE;

    // Loot escrito no mapa (ChestConfig.loot): só ADICIONA o que ainda não
    // foi entregue, nos slots livres — nunca mexe no que o player guardou.
    const delivery = applyChestLoot(
      chestsRef.current[key] ?? createEmptyChestInventory(size),
      nearbyChest,
      chestLootVersionsRef.current[key] ?? 0,
    );
    if (delivery.changed) {
      chestsRef.current = { ...chestsRef.current, [key]: delivery.inventory };
      chestLootVersionsRef.current = {
        ...chestLootVersionsRef.current,
        [key]: delivery.version,
      };
      setChests(chestsRef.current);
      setChestLootVersions(chestLootVersionsRef.current);
    }

    setOpenChest({
      key,
      name: nearbyChest.name ?? "Baú",
      size,
    });
    setActivePanel("chest");
  };

  const handleCloseChest = () => {
    setActivePanel(null);
    setOpenChest(null);
  };

  // Reorganizar slots DENTRO do baú aberto agora (arrastar) — mesmo
  // princípio de handleMoveItem, só que no Inventory do baú em vez do
  // do player.
  const handleMoveWithinChest = (from: number, to: number) => {
    if (!openChest) return;
    const key = openChest.key;
    setChests((prev) => ({
      ...prev,
      [key]: moveItem(
        prev[key] ?? createEmptyChestInventory(openChest.size),
        from,
        to,
      ),
    }));
  };

  // Player → baú: baú não tem peso/capacidade, então não precisa checar
  // nada além de ter item na origem (transferItem já cuida disso).
  const handleTransferToChest = (
    fromPlayerIndex: number,
    toChestIndex: number,
  ) => {
    if (!openChest) return;
    const key = openChest.key;
    const chestInv = chests[key] ?? createEmptyChestInventory(openChest.size);
    const result = transferItem(
      inventory,
      chestInv,
      fromPlayerIndex,
      toChestIndex,
    );
    setInventory(result.from);
    setChests((prev) => ({ ...prev, [key]: result.to }));
  };

  // Baú → player: aqui SIM precisa checar a capacidade de carga do
  // player antes — baú não pesa nada guardado, mas o item pesa assim
  // que volta pro inventário (mesma checagem de addItem, só que pra
  // transferência de slot fixo em vez de empilhamento livre). Bloqueia
  // a transferência inteira se não couber (sem transferência parcial).
  const handleTransferToPlayer = (
    fromChestIndex: number,
    toPlayerIndex: number,
  ) => {
    if (!openChest) return;
    const key = openChest.key;
    const chestInv = chests[key] ?? createEmptyChestInventory(openChest.size);
    const movingSlot = chestInv[fromChestIndex];
    if (!movingSlot) return;

    const def = getItemDefinition(movingSlot.itemId);
    if (def) {
      const currentWeight = attributes.secondary.peso;
      const capacity = computeCarryCapacity(attributes.primary.for);
      const addedWeight = def.weight * movingSlot.quantity;
      if (currentWeight + addedWeight > capacity) return; // não cabe no peso do player
    }

    const result = transferItem(
      chestInv,
      inventory,
      fromChestIndex,
      toPlayerIndex,
    );
    setChests((prev) => ({ ...prev, [key]: result.from }));
    setInventory(result.to);
  };

  // "Pegar tudo": leva o que couber (peso e espaço) do baú pro inventário numa
  // atualização só — o que não couber fica no baú.
  const handleTakeAll = () => {
    if (!openChest) return;
    const key = openChest.key;
    let chestInv = chests[key] ?? createEmptyChestInventory(openChest.size);
    let playerInv = inventory;
    const capacity = computeCarryCapacity(attributes.primary.for);
    let weight = attributes.secondary.peso;

    for (let i = 0; i < chestInv.length; i++) {
      const slot = chestInv[i];
      if (!slot) continue;
      const def = getItemDefinition(slot.itemId);
      const added = (def?.weight ?? 0) * slot.quantity;
      if (weight + added > capacity) continue;
      const target = findTransferSlot(playerInv, slot.itemId);
      if (target === null) continue;
      const result = transferItem(chestInv, playerInv, i, target);
      chestInv = result.from;
      playerInv = result.to;
      weight += added;
    }

    setChests((prev) => ({ ...prev, [key]: chestInv }));
    setInventory(playerInv);
  };

  return {
    nearbyChest,
    openChest,
    handleNearChestChange,
    chestsRef,
    chestLootVersionsRef,
    currentChestInventory,
    handleOpenChest,
    handleCloseChest,
    handleMoveWithinChest,
    handleTransferToChest,
    handleTransferToPlayer,
    handleTakeAll,
  };
}
