import type { Inventory } from "../itemTypes";
import { countItem, removeItemById } from "../inventory";
import type { Recipe } from "./recipes";

// Verifica se o inventário tem TODOS os ingredientes na quantidade
// pedida — usado tanto pra decidir se o botão "Craftar" fica habilitado
// quanto dentro de spendIngredients (defesa contra chamada indevida).
export function canCraft(inventory: Inventory, recipe: Recipe): boolean {
  return recipe.ingredients.every(
    (ing) => countItem(inventory, ing.itemId) >= ing.quantity,
  );
}

// Gasta os ingredientes de uma receita (todos de uma vez, nunca "meio
// craft") — mas NÃO entrega o resultado. O resultado agora é assíncrono
// (fica na fila até craftMs passar em tempo de JOGO — ver craftQueue.ts):
// gastar o ingrediente na hora e agendar a entrega é o que permite o
// jogador sair explorando enquanto o pedido está pronto.
//
// Diferente do craft instantâneo antigo, aqui NÃO checamos se o
// resultado vai caber — isso só é resolvido na hora de COLETAR (Parte 3),
// porque o inventário pode mudar muito entre pedir e voltar pra pegar.
export function spendIngredients(inventory: Inventory, recipe: Recipe): Inventory | null {
  if (!canCraft(inventory, recipe)) return null;

  let result = inventory;
  for (const ing of recipe.ingredients) {
    result = removeItemById(result, ing.itemId, ing.quantity);
  }
  return result;
}