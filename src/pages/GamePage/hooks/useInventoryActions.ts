// Ações sobre itens: mover, craft e coleta de pedidos, venda, missões do mural,
// usar/equipar/desequipar/consumir e descartar. Todas ajustam o peso do
// player na hora (por isso computeTotalWeight vem de fora).
import { type RefObject, type Dispatch, type SetStateAction } from "react";
import { advanceClassMissionDeliveries, type ClassMissionState } from "../../../entities/quests/classChangeMission";
import type { DamageNumber, HudState } from "../../../types/game";
import { computeDerivedStats, type PlayerAttributes } from "../../../entities/player/playerAttributes";
import { isSkillDiscovered, discoverSkill, type PlayerSkills } from "../../../entities/player/playerSkills";
import { getSkillDefinition } from "../../../entities/skills/skillRegistry";
import { nextDamageNumberId } from "../../../entities/combat/damageNumberId";
import type { Inventory } from "../../../entities/items/itemTypes";
import { getItemDefinition } from "../../../entities/items/itemRegistry";
import { addItem, computeInventoryWeight, moveItem, removeItem } from "../../../entities/items/inventory";
import type { EquipmentSlotKey, EquipmentState } from "../../../entities/items/equipmentTypes";
import { computeEquipmentWeight, consumeEquipped, equipToSlot, unequipSlot } from "../../../entities/items/equipment";
import { computeCarryCapacity } from "../../../entities/items/weight";
import { createItemPickup, type ItemPickup } from "../../../entities/items/world/itemPickup";
import { RECIPES } from "../../../entities/items/crafting/recipes";
import { spendIngredients } from "../../../entities/items/crafting/craftItem";
import { GUILD_SELL_LIST, sellAllOfItem } from "../../../entities/items/trading/sell";
import type { ActiveQuest } from "../../../entities/quests/questTypes";
import { QUEST_POOL } from "../../../entities/quests/questPool";
import { enqueueCraftOrder, isOrderReady, removeOrderFromQueue, type CraftOrder } from "../../../entities/items/crafting/craftQueue";
import { type PlayerIdentity } from "../../../entities/player/playerIdentity";

export function useInventoryActions({
  inventoryRef,
  setInventory,
  setAttributes,
  attributesRef,
  equipmentRef,
  setEquipment,
  computeTotalWeight,
  craftQueueRef,
  setCraftQueue,
  totalPlayedMsRef,
  handleItemObtained,
  setMoedas,
  activeQuestRef,
  setActiveQuest,
  setIdentity,
  setClassMission,
  hudRef,
  skillsRef,
  setSkills,
  damageNumbersRef,
  posRef,
  pickupsRef,
}: {
  inventoryRef: RefObject<Inventory>;
  setInventory: Dispatch<SetStateAction<Inventory>>;
  setAttributes: Dispatch<SetStateAction<PlayerAttributes>>;
  attributesRef: RefObject<PlayerAttributes>;
  equipmentRef: RefObject<EquipmentState>;
  setEquipment: Dispatch<SetStateAction<EquipmentState>>;
  computeTotalWeight: (inv: Inventory) => number;
  craftQueueRef: RefObject<CraftOrder[]>;
  setCraftQueue: Dispatch<SetStateAction<CraftOrder[]>>;
  totalPlayedMsRef: RefObject<number>;
  handleItemObtained: (itemId: string) => void;
  setMoedas: Dispatch<SetStateAction<number>>;
  activeQuestRef: RefObject<ActiveQuest | null>;
  setActiveQuest: Dispatch<SetStateAction<ActiveQuest | null>>;
  setIdentity: Dispatch<SetStateAction<PlayerIdentity>>;
  setClassMission: Dispatch<SetStateAction<ClassMissionState | null>>;
  hudRef: RefObject<HudState>;
  skillsRef: RefObject<PlayerSkills>;
  setSkills: Dispatch<SetStateAction<PlayerSkills>>;
  damageNumbersRef: RefObject<DamageNumber[]>;
  posRef: RefObject<{ x: number; y: number }>;
  pickupsRef: RefObject<ItemPickup[]>;
}) {
  // Reorganizar slots dentro do inventário (arrastar) — nunca muda o peso
  // total (mesmos itens, só de posição), então não precisa resincronizar
  // attributes.secondary.peso aqui.
  const handleMoveItem = (from: number, to: number) => {
    setInventory((prev) => moveItem(prev, from, to));
  };

  // Mandar craftar uma receita — gasta o ingrediente NA HORA (senão o
  // material fica "reservado" sem sentido enquanto o pedido espera) e
  // agenda a entrega pra quando craftMs passar em tempo de jogo (ver
  // craftQueue.ts). Não entrega nada agora — o item só aparece quando o
  // jogador volta na loja e coleta (handleCollectCraftOrder, abaixo).
  const handleCraft = (recipeId: string) => {
    const recipe = RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;

    const afterSpend = spendIngredients(inventoryRef.current, recipe);
    if (!afterSpend) return; // faltou ingrediente — botão já devia estar desabilitado, mas confere de novo

    setInventory(afterSpend);
    setAttributes((prev) => ({
      ...prev,
      secondary: { ...prev.secondary, peso: computeTotalWeight(afterSpend) },
    }));

    setCraftQueue((prev) => {
      const next = [...prev];
      enqueueCraftOrder(next, recipe, totalPlayedMsRef.current);
      return next;
    });
  };

  // Clique em "Coletar" num pedido PRONTO do CraftPanel — tira da fila só
  // se o resultado couber no inventário; se não couber, o pedido continua
  // lá (nada se perde, o jogador tenta de novo depois de abrir espaço).
  const handleCollectCraftOrder = (orderId: string) => {
    const order = craftQueueRef.current.find((o) => o.id === orderId);
    if (!order || !isOrderReady(order, totalPlayedMsRef.current)) return;

    const capacity = computeCarryCapacity(attributesRef.current.primary.for);
    const currentWeight = attributesRef.current.secondary.peso;
    const result = addItem(
      inventoryRef.current,
      order.resultItemId,
      order.resultQuantity,
      currentWeight,
      capacity,
    );

    if (result.added < order.resultQuantity) return; // não coube tudo — nada é gasto, pedido continua na fila
    handleItemObtained(order.resultItemId);

    setInventory(result.inventory);
    setAttributes((prev) => ({
      ...prev,
      secondary: {
        ...prev.secondary,
        peso: computeTotalWeight(result.inventory),
      },
    }));
    setCraftQueue((prev) => removeOrderFromQueue(prev, orderId));
  };

  // Clique em "Vender tudo" num item do SellPanel (só a Guilda compra por
  // enquanto — ver entities/items/trading/sell.ts). Instantâneo, sem
  // fila: vende TODAS as unidades desse item que o jogador tiver.
  const handleSellItem = (itemId: string) => {
    const sellable = GUILD_SELL_LIST.find((s) => s.itemId === itemId);
    if (!sellable) return;

    const result = sellAllOfItem(inventoryRef.current, sellable);
    if (!result) return; // não tinha nenhum desse item

    setInventory(result.inventory);
    setAttributes((prev) => ({
      ...prev,
      secondary: {
        ...prev.secondary,
        peso: computeTotalWeight(result.inventory),
      },
    }));
    setMoedas((prev) => prev + result.earned);
  };

  // Clique em "Aceitar" numa missão do mural — só pega se não tiver
  // nenhuma ativa ainda (1 por vez). QUEST_POOL é onde vive a definição
  // completa; ActiveQuest guarda uma CÓPIA dos dados relevantes (mesmo
  // princípio de CraftOrder), então mudar o pool depois não afeta missão
  // já aceita.
  const handleAcceptQuest = (questId: string) => {
    if (activeQuestRef.current) return; // já tem uma ativa

    const quest = QUEST_POOL.find((q) => q.id === questId);
    if (!quest) return;

    setActiveQuest({
      questId: quest.id,
      title: quest.title,
      description: quest.description,
      difficulty: quest.difficulty,
      targetRace: quest.targetRace,
      targetCount: quest.targetCount,
      progress: 0,
      reward: quest.reward,
      issuerNpcId: quest.issuerNpcId,
      issuerNpcName: quest.issuerNpcName,
    });
  };

  // Clique em "Entregar missão" — só entrega de verdade se já bateu a
  // meta. Diferente de antes, isso NÃO é mais chamado por um botão do
  // mural/QuestDetailPanel: só dispara de dentro de
  // handleInteractionButtonClick, quando o player fala com o NPC que
  // EMITIU a missão (quest.issuerNpcId) — ver ROLE_ACTION_LABEL e o
  // handler logo abaixo.
  const handleTurnInQuest = () => {
    const quest = activeQuestRef.current;
    if (!quest || quest.progress < quest.targetCount) return;

    setMoedas((prev) => prev + quest.reward);
    setActiveQuest(null);
    setIdentity((prev) =>
      prev.rank === null
        ? {
            ...prev,
            questsCompletedTowardRank: prev.questsCompletedTowardRank + 1,
          }
        : prev,
    );
    // Missão de troca de classe do tipo "entregar missões do mural" (voltar
    // a aventureiro): cada entrega conta 1.
    setClassMission((prev) =>
      prev ? advanceClassMissionDeliveries(prev, 1) : prev,
    );
  };

  // Aplica o efeito de um item consumido — separado do handler que mexe
  // no inventário/equipamento em si, porque agora tem DUAS origens
  // possíveis (botão "Usar" no grid, e tocar num slot de bolso/mão
  // esquerda), e as duas precisam do mesmo efeito. "heal" (HP) e "mana"
  // existem (ver ItemEffect em itemTypes.ts).
  const applyItemEffect = (
    effect: NonNullable<ReturnType<typeof getItemDefinition>>["effect"],
  ) => {
    if (effect?.type === "heal") {
      const hpMax = computeDerivedStats(attributesRef.current).hpMax;
      hudRef.current.hp = Math.min(hpMax, hudRef.current.hp + effect.amount);
    } else if (effect?.type === "mana") {
      const manaMax = computeDerivedStats(attributesRef.current).manaMax;
      hudRef.current.mana = Math.min(
        manaMax,
        hudRef.current.mana + effect.amount,
      );
    }
  };

  // Consumir um item com efeito (botão "Usar" no InventoryPanel) — some
  // 1 unidade do slot ao usar.
  const handleUseItem = (slotIndex: number) => {
    const slot = inventoryRef.current[slotIndex];
    if (!slot) return;

    const def = getItemDefinition(slot.itemId);
    if (!def) return;

    if (def.teachesSkillId) {
      // Livro de habilidade (v0.6): ler DESCOBRE a habilidade (passa a
      // aparecer no Livro de Habilidades pra aprender) e consome o livro.
      // Quem já conhece a habilidade não gasta o livro à toa — só avisa.
      const skillDef = getSkillDefinition(def.teachesSkillId);
      if (!skillDef) return;
      const alreadyKnown = isSkillDiscovered(skillsRef.current, skillDef.id);
      damageNumbersRef.current.push({
        id: nextDamageNumberId(),
        x: posRef.current.x,
        y: posRef.current.y - 30,
        value: 0,
        timer: 90,
        maxTimer: 90,
        isCrit: false,
        taken: true,
        text: alreadyKnown
          ? "Você já conhece essa habilidade"
          : `Habilidade descoberta: ${skillDef.name}`,
        color: alreadyKnown ? "#60a5fa" : "#4ade80",
      });
      if (alreadyKnown) return;
      setSkills((prev) => discoverSkill(prev, skillDef.id));
    } else if (def.effect) {
      applyItemEffect(def.effect);
    } else {
      return;
    }

    const nextInventory = removeItem(inventoryRef.current, slotIndex, 1);
    setInventory(nextInventory);
    setAttributes((prev) => ({
      ...prev,
      secondary: { ...prev.secondary, peso: computeTotalWeight(nextInventory) },
    }));
  };

  // Equipar (arrastar OU tocar item + tocar slot, no InventoryPanel) —
  // move a pilha inteira do slot do grid pro slot de equipamento
  // (trocando com o que já estava lá, se tinha algo). Não faz nada se o
  // item não servir naquele slot (ver canEquipInSlot).
  const handleEquipItem = (fromIndex: number, slotKey: EquipmentSlotKey) => {
    const result = equipToSlot(
      inventoryRef.current,
      equipmentRef.current,
      fromIndex,
      slotKey,
    );
    setInventory(result.inventory);
    setEquipment(result.equipment);
    setAttributes((prev) => ({
      ...prev,
      // Usa result.equipment (o valor NOVO) direto, não computeTotalWeight
      // — esse helper lê equipmentRef.current, que só fica igual a
      // result.equipment depois do próximo render (useEffect de sync),
      // então nesse exato instante ainda estaria com o equipamento
      // ANTIGO e o peso sairia errado por um cálculo (item contado zero
      // vezes, ou duas, dependendo da direção da troca).
      secondary: {
        ...prev.secondary,
        peso:
          computeInventoryWeight(result.inventory) +
          computeEquipmentWeight(result.equipment),
      },
    }));
  };

  // Desequipar — devolve pro primeiro slot vazio do inventário. Não faz
  // nada se o inventário estiver cheio (mantém equipado em vez de
  // arriscar perder o item).
  const handleUnequipItem = (slotKey: EquipmentSlotKey) => {
    const result = unequipSlot(
      inventoryRef.current,
      equipmentRef.current,
      slotKey,
    );
    setInventory(result.inventory);
    setEquipment(result.equipment);
    setAttributes((prev) => ({
      ...prev,
      secondary: {
        ...prev.secondary,
        peso:
          computeInventoryWeight(result.inventory) +
          computeEquipmentWeight(result.equipment),
      },
    }));
  };

  // Tocar num slot de bolso/mão esquerda (fora do inventário, direto no
  // HUD) — consome 1 sem precisar abrir o InventoryPanel. Mão direita e
  // slots de armadura ignoram (ver CONSUMABLE_SLOT_KEYS).
  const handleConsumeEquipped = (slotKey: EquipmentSlotKey) => {
    const result = consumeEquipped(equipmentRef.current, slotKey);
    if (!result) return;

    applyItemEffect(result.effect);
    setEquipment(result.equipment);
    setAttributes((prev) => ({
      ...prev,
      secondary: {
        ...prev.secondary,
        peso:
          computeInventoryWeight(inventoryRef.current) +
          computeEquipmentWeight(result.equipment),
      },
    }));
  };

  // Player confirmou descartar a pilha inteira de um slot (lixeira do
  // InventoryPanel, com confirmação) — o item não é destruído de
  // verdade, volta pro mundo como um ItemPickup na posição atual do
  // player, pra poder ser recolhido depois se for o caso.
  const handleConfirmDiscard = (slotIndex: number) => {
    const slot = inventoryRef.current[slotIndex];
    if (!slot) return;

    const nextInventory = removeItem(
      inventoryRef.current,
      slotIndex,
      slot.quantity,
    );

    setInventory(nextInventory);
    setAttributes((prev) => ({
      ...prev,
      secondary: { ...prev.secondary, peso: computeTotalWeight(nextInventory) },
    }));

    pickupsRef.current.push(
      createItemPickup(slot.itemId, slot.quantity, posRef.current),
    );
  };

  return {
    handleMoveItem,
    handleCraft,
    handleCollectCraftOrder,
    handleSellItem,
    handleAcceptQuest,
    handleTurnInQuest,
    handleUseItem,
    handleEquipItem,
    handleUnequipItem,
    handleConsumeEquipped,
    handleConfirmDiscard,
  };
}
