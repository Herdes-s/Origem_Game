import type { Position } from "../../../types/game";
import type { ChestConfig } from "../../../data/maps/types";
import { TILE_SIZE } from "../../../data/map";
import type { Inventory } from "../itemTypes";
import { addItem } from "../inventory";
import { getItemDefinition } from "../itemRegistry";

// Tamanho PADRÃO de um baú — maior que o inventário do player
// (INVENTORY_SIZE=10), pra valer a pena como espaço de guardar coisa.
// Mesma estrutura de slots (Inventory) do inventário do player, e
// reaproveita as mesmas funções de mover/empilhar/transferir
// (entities/items/inventory.ts) — só o tamanho e o ARMAZENAMENTO (por
// baú, ver SaveData.chests) são diferentes. Sem limite de peso — baú
// não é carregado, só guardado no mundo (só o inventário do player tem
// capacidade de carga).
export const CHEST_SIZE = 16;

export function createEmptyChestInventory(size: number = CHEST_SIZE): Inventory {
  return Array<Inventory[number]>(size).fill(null);
}

// Raio de interação — mesmo princípio de findNearestNpc (ver
// entities/npc/npcInteraction.ts), mas baú não tem raio configurável
// por instância (não precisa: não faz sentido um baú "gritar" de mais
// longe que outro).
const CHEST_INTERACT_RADIUS = 70;

// Chave ÚNICA de cada baú — combinação de mapa + posição, mesmo padrão
// de wanderEventId/patrolEventId (ver entities/enemies/enemySpawner.ts).
// É isso que garante baús "não interligados": cada posição de baú em
// cada mapa tem seu PRÓPRIO conteúdo dentro de SaveData.chests, nunca
// compartilhado com outro baú — nem com outro do mesmo mapa, nem de um
// mapa diferente. Repetir a mesma posição em dois mapas diferentes
// também não colide, já que o mapId entra na chave.
export function chestKey(mapId: string, tx: number, ty: number): string {
  return `chest:${mapId}:${tx}:${ty}`;
}

// Acha o baú mais próximo do player, dentro do raio de interação — só
// uma varredura linear numa lista pequena (poucos baús por mapa),
// mesmo princípio de findNearestNpc/findNearestAvailableNode.
export function findNearestChest(chests: ChestConfig[], playerPos: Position): ChestConfig | null {
  let nearest: ChestConfig | null = null;
  let nearestDist = Infinity;

  for (const chest of chests) {
    const cx = chest.tx * TILE_SIZE + TILE_SIZE / 2;
    const cy = chest.ty * TILE_SIZE + TILE_SIZE / 2;
    const d = Math.hypot(cx - playerPos.x, cy - playerPos.y);

    if (d <= CHEST_INTERACT_RADIUS && d < nearestDist) {
      nearest = chest;
      nearestDist = d;
    }
  }

  return nearest;
}

export type ChestLootDelivery = {
  inventory: Inventory;
  // Versão de loot JÁ entregue nesse baú depois desta chamada (guardada no
  // save, ver SaveData.chestLootVersions).
  version: number;
  changed: boolean;
};

// Coloca no baú o LOOT escrito no mapa (ChestConfig.loot), mas só se ainda
// não foi entregue nessa versão. NÃO atrapalha o baú como espaço de
// guardar: só ADICIONA, nos slots livres/pilhas existentes, e nunca
// remove, troca nem reposiciona o que o player já guardou. Item que não
// existe no registro ou não cabe é pulado (baú não tem limite de peso,
// então só o nº de slots limita). Não muta o inventário recebido.
export function applyChestLoot(
  inventory: Inventory,
  config: ChestConfig,
  deliveredVersion: number,
): ChestLootDelivery {
  const version = config.lootVersion ?? 1;
  if (!config.loot || config.loot.length === 0 || deliveredVersion >= version) {
    return { inventory, version: deliveredVersion, changed: false };
  }

  let next = inventory;
  for (const entry of config.loot) {
    if (!getItemDefinition(entry.itemId) || entry.quantity <= 0) {
      console.warn(`[baú ${config.tx},${config.ty}] item de loot inválido: "${entry.itemId}" x${entry.quantity}`);
      continue;
    }
    // Sem peso: baú guarda, não carrega — capacidade infinita só aqui.
    next = addItem(next, entry.itemId, entry.quantity, 0, Infinity).inventory;
  }
  return { inventory: next, version, changed: true };
}
