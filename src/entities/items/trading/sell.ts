import type { Inventory } from "../itemTypes";
import { countItem, removeItemById } from "../inventory";

export type SellableItem = {
  itemId: string;
  price: number; // moedas por unidade
};

// Preços são CHUTES iniciais pra destravar o sistema — mesmo espírito de
// harvestMs/respawnGameMs/altDrops ao longo do jogo: fácil de ajustar
// depois de testar. Só a Guilda compra, por enquanto.
export const GUILD_SELL_LIST: SellableItem[] = [
  { itemId: "pedaco_slime", price: 2 },
  { itemId: "sangue_de_goblin", price: 3 },
  { itemId: "osso", price: 3 },
  // Fauna (v0.7) — preços iniciais, ajustar jogando
  { itemId: "couro_de_coelho", price: 2 },
  { itemId: "carne_de_coelho", price: 2 },
  { itemId: "couro_de_lobo", price: 5 },
  { itemId: "presa_de_lobo", price: 6 },
  { itemId: "asa_de_morcego", price: 3 },
  { itemId: "veneno_de_aranha", price: 4 },
  { itemId: "pena_espectral", price: 4 },
];

export type SellResult = {
  inventory: Inventory;
  earned: number; // moedas ganhas nessa venda
};

// Vende TODAS as unidades de um item que o jogador tiver de uma vez —
// instantâneo, sem fila (diferente do craft: não faz sentido "esperar"
// pra vender algo que você já tem em mãos). null se não tiver nenhum.
export function sellAllOfItem(
  inventory: Inventory,
  sellable: SellableItem,
): SellResult | null {
  const have = countItem(inventory, sellable.itemId);
  if (have <= 0) return null;

  return {
    inventory: removeItemById(inventory, sellable.itemId, have),
    earned: have * sellable.price,
  };
}
