// Coleta: fim do canal de colheita (o item entra no inventário), iniciar a
// colheita do nó mais próximo e recolher um item largado no chão.
import { useCallback, type RefObject, type Dispatch, type SetStateAction } from "react";
import type { HudState } from "../../../types/game";
import { type PlayerAttributes } from "../../../entities/player/playerAttributes";
import type { Inventory } from "../../../entities/items/itemTypes";
import { addItem } from "../../../entities/items/inventory";
import { computeCarryCapacity } from "../../../entities/items/weight";
import { type ItemPickup } from "../../../entities/items/world/itemPickup";
import { getActiveYield, rollHarvestDrop, depletedEventId, secondaryEventId, type ResourceNodeState } from "../../../entities/items/world/resourceNode";
import { startHarvestChannel, type HarvestChannel } from "../../../entities/items/world/harvestChannel";
import { recordEvent, type WorldEvents } from "../../../entities/world/worldEvents";

export function useHarvesting({
  resourceNodesRef,
  attributesRef,
  inventoryRef,
  setInventory,
  setAttributes,
  computeTotalWeight,
  handleItemObtained,
  totalPlayedMsRef,
  worldEventsRef,
  setNearbyNode,
  setNearbyNodeLabel,
  pickupsRef,
  nearbyPickupId,
  setNearbyPickupId,
  harvestChannelRef,
  nearbyNode,
  equippedToolIdRef,
  posRef,
  hudRef,
  setIsHarvesting,
}: {
  resourceNodesRef: RefObject<ResourceNodeState[]>;
  attributesRef: RefObject<PlayerAttributes>;
  inventoryRef: RefObject<Inventory>;
  setInventory: Dispatch<SetStateAction<Inventory>>;
  setAttributes: Dispatch<SetStateAction<PlayerAttributes>>;
  computeTotalWeight: (inv: Inventory) => number;
  handleItemObtained: (itemId: string) => void;
  totalPlayedMsRef: RefObject<number>;
  worldEventsRef: RefObject<WorldEvents>;
  setNearbyNode: Dispatch<SetStateAction<ResourceNodeState | null>>;
  setNearbyNodeLabel: Dispatch<SetStateAction<string | null>>;
  pickupsRef: RefObject<ItemPickup[]>;
  nearbyPickupId: number | null;
  setNearbyPickupId: Dispatch<SetStateAction<number | null>>;
  harvestChannelRef: RefObject<HarvestChannel | null>;
  nearbyNode: ResourceNodeState | null;
  equippedToolIdRef: RefObject<string | null>;
  posRef: RefObject<{ x: number; y: number }>;
  hudRef: RefObject<HudState>;
  setIsHarvesting: Dispatch<SetStateAction<boolean>>;
}) {
  // Chamado pelo game loop quando um canal de coleta termina SEM ser
  // cancelado (ver useGameLoop.ts) — é aqui que o item realmente entra no
  // inventário. Mesma lógica que já existia quando a coleta era
  // instantânea, só que disparada pelo fim do canal em vez do clique.
  // Precisa estar declarado ANTES do useGameLoop (é passado pra ele).
  // As deps abaixo são todas refs — identidade estável entre renders,
  // então isso nunca recria a função de verdade; só está aqui pra
  // silenciar o aviso do exhaustive-deps.
  const handleHarvestComplete = useCallback(
    (channel: HarvestChannel) => {
      const node = resourceNodesRef.current.find(
        (n) => n.id === channel.nodeId,
      );
      if (!node) return;

      const drop = rollHarvestDrop(channel.yieldConfig);
      const capacity = computeCarryCapacity(attributesRef.current.primary.for);
      const currentWeight = attributesRef.current.secondary.peso;
      const result = addItem(
        inventoryRef.current,
        drop.itemId,
        drop.quantity,
        currentWeight,
        capacity,
      );

      if (result.added <= 0) return; // inventário sem espaço — nó continua disponível
      handleItemObtained(drop.itemId);

      setInventory(result.inventory);
      setAttributes((prev) => ({
        ...prev,
        secondary: {
          ...prev.secondary,
          peso: computeTotalWeight(result.inventory),
        },
      }));

      if (channel.isSecondary) {
        node.secondaryHarvestedAtGameMs = totalPlayedMsRef.current;
        recordEvent(
          worldEventsRef.current,
          secondaryEventId(node.id),
          totalPlayedMsRef.current,
        );
      } else {
        node.depletedAtGameMs = totalPlayedMsRef.current;
        recordEvent(
          worldEventsRef.current,
          depletedEventId(node.id),
          totalPlayedMsRef.current,
        );
      }
      setNearbyNode(null);
      setNearbyNodeLabel(null);
    },
    [
      resourceNodesRef,
      attributesRef,
      inventoryRef,
      totalPlayedMsRef,
      worldEventsRef,
      handleItemObtained,
      computeTotalWeight,
      setAttributes,
      setInventory,
      setNearbyNode,
      setNearbyNodeLabel,
    ],
  );

  // Player confirmou coletar o pickup mais próximo (botão "Coletar" na
  // tela, só aparece quando nearbyPickupId != null). addItem() já
  // respeita capacidade de carga — se não couber tudo, o que sobrar
  // simplesmente continua largado no mundo com a quantidade restante.
  const handleCollectPickup = () => {
    const pickup = pickupsRef.current.find((p) => p.id === nearbyPickupId);
    if (!pickup) return;

    const capacity = computeCarryCapacity(attributesRef.current.primary.for);
    const currentWeight = attributesRef.current.secondary.peso;
    const result = addItem(
      inventoryRef.current,
      pickup.itemId,
      pickup.quantity,
      currentWeight,
      capacity,
    );

    if (result.added <= 0) return; // nada coube, não faz nada (nem remove o pickup)
    handleItemObtained(pickup.itemId);

    setInventory(result.inventory);
    setAttributes((prev) => ({
      ...prev,
      secondary: {
        ...prev.secondary,
        peso: computeTotalWeight(result.inventory),
      },
    }));

    if (result.added >= pickup.quantity) {
      // coletou tudo — remove o pickup do mundo
      pickupsRef.current = pickupsRef.current.filter((p) => p.id !== pickup.id);
      setNearbyPickupId(null);
    } else {
      // coube só uma parte — o resto continua largado ali
      pickup.quantity -= result.added;
    }
  };

  // Clique no botão "Coletar" — NÃO entrega o item na hora: só COMEÇA o
  // canal (ver entities/items/world/harvestChannel.ts). A entrega
  // acontece em handleHarvestComplete (acima, antes do useGameLoop),
  // chamado pelo game loop quando o canal termina sem ser cancelado.
  const handleStartHarvest = () => {
    if (harvestChannelRef.current) return; // já colhendo algo — ignora clique duplo
    const node = resourceNodesRef.current.find((n) => n.id === nearbyNode?.id);
    if (!node) return;

    const active = getActiveYield(
      node,
      totalPlayedMsRef.current,
      equippedToolIdRef.current,
    );
    if (!active) return; // sem nada colhível agora (recarregando, ou falta ferramenta)

    harvestChannelRef.current = startHarvestChannel(
      node.id,
      active.isSecondary,
      active.yieldConfig,
      posRef.current,
      hudRef.current.hp,
    );
    setIsHarvesting(true);
  };

  return {
    handleHarvestComplete,
    handleCollectPickup,
    handleStartHarvest,
  };
}
