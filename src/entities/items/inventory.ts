import { getItemDefinition } from "./itemRegistry";
import { mergeSlots } from "./stackMerge";
import {
  INVENTORY_SIZE,
  type Inventory,
  type InventorySlot,
} from "./itemTypes";
import { isOverCapacity } from "./weight";

export function createEmptyInventory(): Inventory {
  return Array<InventorySlot>(INVENTORY_SIZE).fill(null);
}

// Soma peso*quantidade de todo slot ocupado. Barato o bastante pra rodar
// toda vez que precisar (não é hot-path de 60fps, só muda quando o
// inventário muda) — mesmo raciocínio de computeDerivedStats.
export function computeInventoryWeight(inventory: Inventory): number {
  let total = 0;

  for (const slot of inventory) {
    if (!slot) continue;
    const def = getItemDefinition(slot.itemId);
    if (!def) continue; // item de save antigo/inválido — ignora em vez de quebrar
    total += def.weight * slot.quantity;
  }

  return total;
}

export type AddItemResult = {
  inventory: Inventory;
  added: number; // quanto realmente entrou (pode ser menor que o pedido)
};

// Adiciona `quantity` unidades de `itemId` ao inventário — não muta,
// devolve um array novo (mesmo princípio de playerAttributes/
// playerProgress, pra combinar direto com setInventory(prev => ...)).
//
// Prioridade: primeiro empilha em slots existentes do mesmo item até o
// maxStack, depois usa slots vazios. Para no que couber pelo peso
// (capacidade de carga restante) OU pelos slots disponíveis, o que vier
// primeiro — nunca estoura nem o inventário nem a capacidade de carga.
export function addItem(
  inventory: Inventory,
  itemId: string,
  quantity: number,
  currentWeight: number,
  carryCapacity: number,
): AddItemResult {
  const def = getItemDefinition(itemId);
  if (!def || quantity <= 0) return { inventory, added: 0 };

  if (isOverCapacity(currentWeight, carryCapacity)) {
    return { inventory, added: 0 };
  }

  const weightLeft = Math.max(0, carryCapacity - currentWeight);
  const maxByWeight =
    def.weight > 0 ? Math.floor(weightLeft / def.weight) : quantity;

  let remaining = Math.min(quantity, maxByWeight);
  if (remaining <= 0) return { inventory, added: 0 };

  const requested = remaining;
  const next = inventory.map((slot) => (slot ? { ...slot } : null));

  // 1) empilha em slots existentes do mesmo item
  for (let i = 0; i < next.length && remaining > 0; i++) {
    const slot = next[i];
    if (slot && slot.itemId === itemId && slot.quantity < def.maxStack) {
      // mergeSlots: item de luz soma o TEMPO (pilha meio queimada + pedras novas)
      const { merged, moved } = mergeSlots(
        slot,
        { itemId, quantity: remaining },
        def.maxStack,
      );
      next[i] = merged;
      remaining -= moved;
    }
  }

  // 2) usa slots vazios pro que sobrar
  for (let i = 0; i < next.length && remaining > 0; i++) {
    if (next[i] === null) {
      const take = Math.min(def.maxStack, remaining);
      next[i] = { itemId, quantity: take };
      remaining -= take;
    }
  }

  return { inventory: next, added: requested - remaining };
}

// Remove `quantity` de um slot específico (por índice) — usado ao
// consumir item. Zera o slot (volta a null) se a quantidade chegar a 0.
// Não muta, devolve array novo.
export function removeItem(
  inventory: Inventory,
  slotIndex: number,
  quantity: number,
): Inventory {
  const slot = inventory[slotIndex];
  if (!slot || quantity <= 0) return inventory;

  const next = inventory.map((s) => (s ? { ...s } : null));
  const target = next[slotIndex];
  if (!target) return inventory;

  target.quantity -= quantity;
  if (target.quantity <= 0) next[slotIndex] = null;

  return next;
}

// Soma a quantidade de um item específico espalhada por TODOS os slots
// (o mesmo item pode estar em mais de um slot se passar do maxStack) —
// usado pelo craft, que precisa saber "quantos Pedaço de Slime eu tenho
// no total", não "quantos tem nesse slot".
export function countItem(inventory: Inventory, itemId: string): number {
  let total = 0;
  for (const slot of inventory) {
    if (slot?.itemId === itemId) total += slot.quantity;
  }
  return total;
}

// Remove `quantity` de um item por ID, tirando de quantos slots
// precisar (não de um slot específico, ao contrário de removeItem) —
// usado pelo craft pra gastar o ingrediente. Não faz nada se não tiver
// quantidade suficiente no total (quem chama já deveria ter checado com
// countItem antes, mas essa função também não deixa "meio-gastar").
export function removeItemById(
  inventory: Inventory,
  itemId: string,
  quantity: number,
): Inventory {
  if (countItem(inventory, itemId) < quantity) return inventory;

  const next = inventory.map((s) => (s ? { ...s } : null));
  let remaining = quantity;

  for (let i = 0; i < next.length && remaining > 0; i++) {
    const slot = next[i];
    if (slot?.itemId !== itemId) continue;

    const take = Math.min(slot.quantity, remaining);
    slot.quantity -= take;
    remaining -= take;
    if (slot.quantity <= 0) next[i] = null;
  }

  return next;
}

// Move o conteúdo do slot `from` pro slot `to` — usado pela interação de
// arrastar dentro do InventoryPanel. Três casos:
// 1) destino vazio → só move
// 2) destino com o MESMO item → empilha o que couber (respeitando
//    maxStack), o que sobrar fica no slot de origem
// 3) destino com item DIFERENTE → troca os dois de lugar (swap)
// Não muta, devolve array novo. Nunca muda o peso total (mesmos itens,
// só de posição), então quem chama não precisa resincronizar peso.
export function moveItem(
  inventory: Inventory,
  from: number,
  to: number,
): Inventory {
  if (from === to) return inventory;

  const fromSlot = inventory[from];
  if (!fromSlot) return inventory;

  const next = inventory.map((s) => (s ? { ...s } : null));
  const toSlot = next[to];

  if (!toSlot) {
    next[to] = next[from];
    next[from] = null;
    return next;
  }

  if (toSlot.itemId === fromSlot.itemId) {
    const def = getItemDefinition(fromSlot.itemId);
    const maxStack = def?.maxStack ?? Infinity;
    const { merged, rest, moved } = mergeSlots(toSlot, fromSlot, maxStack);

    if (moved <= 0) return inventory; // destino já no máximo, não faz nada

    next[to] = merged;
    next[from] = rest;
    return next;
  }

  // itens diferentes — troca de lugar
  next[from] = toSlot;
  next[to] = fromSlot;
  return next;
}

// Mesmo princípio de moveItem, mas os dois lados podem ser arrays
// DIFERENTES — usado pra transferir item entre DOIS inventários
// separados (ex: baú <-> inventário do player, ver entities/items/
// world/chest.ts e ChestPanel). Empilha se o destino tiver o mesmo item
// (respeitando maxStack), troca (swap) os dois de lugar se tiver item
// diferente, só move se o destino estiver vazio. Não muta nenhum dos
// dois arrays, devolve os dois já atualizados.
//
// Não faz nenhuma checagem de PESO — isso é responsabilidade de quem
// chama (ver handleTransferToPlayer em GamePage: baú não tem peso, só o
// inventário do player tem capacidade de carga).
export function transferItem(
  from: Inventory,
  to: Inventory,
  fromIndex: number,
  toIndex: number,
): { from: Inventory; to: Inventory } {
  const fromSlot = from[fromIndex];
  if (!fromSlot) return { from, to };

  const nextFrom = from.map((s) => (s ? { ...s } : null));
  const nextTo = to.map((s) => (s ? { ...s } : null));
  const toSlot = nextTo[toIndex];

  if (!toSlot) {
    nextTo[toIndex] = nextFrom[fromIndex];
    nextFrom[fromIndex] = null;
    return { from: nextFrom, to: nextTo };
  }

  if (toSlot.itemId === fromSlot.itemId) {
    const def = getItemDefinition(fromSlot.itemId);
    const maxStack = def?.maxStack ?? Infinity;
    const { merged, rest, moved } = mergeSlots(toSlot, fromSlot, maxStack);

    if (moved <= 0) return { from, to }; // destino já no máximo, não faz nada

    nextTo[toIndex] = merged;
    nextFrom[fromIndex] = rest;
    return { from: nextFrom, to: nextTo };
  }

  // itens diferentes — troca de lugar entre os dois inventários
  nextTo[toIndex] = fromSlot;
  nextFrom[fromIndex] = toSlot;
  return { from: nextFrom, to: nextTo };
}

// Destino automático de uma transferência (Shift+clique no baú): primeiro um
// slot do mesmo item com espaço sobrando, senão o primeiro slot vazio. null =
// não cabe.
export function findTransferSlot(to: Inventory, itemId: string): number | null {
  const maxStack = getItemDefinition(itemId)?.maxStack ?? Infinity;
  const stackable = to.findIndex((s) => s && s.itemId === itemId && s.quantity < maxStack);
  if (stackable >= 0) return stackable;
  const empty = to.findIndex((s) => s === null);
  return empty >= 0 ? empty : null;
}
