import type { NpcRole } from "../../npc/npcTypes";
import type { Recipe } from "./recipes";

// Um pedido na fila de uma loja — sobrevive a fechar o jogo (entra no
// save, ver saveGame.ts), mas só ANDA enquanto o jogo está aberto, porque
// o tempo é contado em totalPlayedMs (mesmo relógio de
// regrowGameMs/respawnGameMs), não em tempo real.
export type CraftOrder = {
  id: string;
  recipeId: string;
  shop: NpcRole;
  resultItemId: string;
  resultQuantity: number;
  startedAtGameMs: number;
  readyAtGameMs: number;
};

export function isOrderReady(order: CraftOrder, currentGameMs: number): boolean {
  return currentGameMs >= order.readyAtGameMs;
}

export function getQueueForShop(queue: CraftOrder[], shop: NpcRole): CraftOrder[] {
  return queue.filter((o) => o.shop === shop);
}

// Adiciona um pedido novo na fila — NÃO entrega o resultado agora, só
// agenda pra quando ficar pronto. Os ingredientes já devem ter sido
// gastos ANTES de chamar isso (ver handleCraft em GamePage) — essa
// função só cuida do agendamento.
//
// A fila da mesma loja processa UM DE CADA VEZ, em ordem: o pedido novo
// só começa a contar depois que o ÚLTIMO pedido pendente dessa loja
// ficar pronto (ou a partir de agora, se a loja não tiver fila) — é por
// isso que basta somar craftMs em cima do maior readyAtGameMs já
// existente pra essa loja, sem precisar de um campo "em andamento"
// separado.
export function enqueueCraftOrder(
  queue: CraftOrder[],
  recipe: Recipe,
  currentGameMs: number,
): CraftOrder {
  const shopQueue = getQueueForShop(queue, recipe.shop);
  const lastReadyAt = shopQueue.reduce(
    (max, o) => Math.max(max, o.readyAtGameMs),
    currentGameMs,
  );

  const order: CraftOrder = {
    id: crypto.randomUUID(),
    recipeId: recipe.id,
    shop: recipe.shop,
    resultItemId: recipe.resultItemId,
    resultQuantity: recipe.resultQuantity,
    startedAtGameMs: currentGameMs,
    readyAtGameMs: lastReadyAt + recipe.craftMs,
  };

  queue.push(order);
  return order;
}

// Remove um pedido específico da fila (colher = tirar da fila e devolver
// o item — ver Parte 3, ainda não implementada aqui). Mutação direta,
// mesmo estilo do resto do jogo (resourceNodesRef, enemiesRef...).
export function removeOrderFromQueue(queue: CraftOrder[], orderId: string): CraftOrder[] {
  return queue.filter((o) => o.id !== orderId);
}