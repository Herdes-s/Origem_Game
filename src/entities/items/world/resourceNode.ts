import type { Position } from "../../../types/game";
import { TILE_SIZE } from "../../../data/map";

// `requiredTool` é a ferramenta que precisa estar EQUIPADA na mão
// direita (ver entities/items/equipmentTypes.ts) — só possuir no
// inventário sem equipar não conta mais a partir da v0.5 (antes disso
// bastava ter no inventário).
export type ResourceYield = {
  itemId: string;
  quantityMin: number;
  quantityMax: number;
  requiredTool?: string; // itemId da ferramenta (ex: "machado")
  actionLabel: string; // texto do botão (ex: "Coletar", "Cortar")
  // Tempo de PAREDE (ms reais), não tempo de jogo — diferente de
  // regrowGameMs/respawnGameMs. O player precisa ficar parado, sem tomar
  // dano, por esse tempo pra colher (ver entities/items/world/harvestChannel.ts).
  // Sair do lugar ou tomar dano cancela sem entregar nada.
  harvestMs: number;
  // Chance de sair OUTRO item em vez do `itemId` principal — rolado em
  // ORDEM (primeiro que acertar o dado ganha); se nenhum acertar, cai no
  // item normal. Ex: pedra normalmente dá pedra, mas com uma chance
  // pequena dá ferro em vez disso. Opcional — sem isso, comportamento
  // igual ao de hoje (sempre `itemId`). Ver rollHarvestDrop().
  altDrops?: {
    itemId: string;
    chance: number; // 0 a 1
    quantityMin: number;
    quantityMax: number;
  }[];
};

// Um "nó de recurso" é um coletável FIXO no mapa (pedra, macieira,
// árvore de madeira...) — diferente de ItemPickup (que nasce e morre:
// drop de inimigo, descarte do inventário).
export type ResourceNodeConfig = {
  id: string; // único no jogo inteiro, não só no mapa — usado no rastreio global
  tileX: number;
  tileY: number;
  interactionRadius: number; // px — alcance pra virar coletável sozinho
  primary: ResourceYield;
  // null = depois de colher o PRIMÁRIO, nunca recarrega nessa sessão
  // (ex: pedra — não é uma coisa viva). Número = ms de tempo de JOGO até
  // voltar a dar (ver entities/time/gameTime.ts).
  regrowGameMs: number | null;
  spriteSrc?: string; // visual com o primário disponível — sem isso, cai no ícone/cor do item
  spriteSrcDepleted?: string; // visual com o primário esgotado, secundário ainda disponível (ou sem secundário) — sem isso, some da tela nesse estado
  // Visual com TUDO já colhido nesse ciclo (primário esgotado E
  // secundário já colhido, ou sem secundário) — ex: o "toco cortado"
  // depois de colher fruto e madeira da macieira. Opcional: sem isso,
  // cai pra spriteSrcDepleted (comportamento de hoje). Só decorativo —
  // não tem ação nenhuma nesse estado, só espera regrowGameMs passar.
  spriteSrcHarvested?: string;
  size?: number; // px de desenho — default é tamanho de ícone comum
  // O ponto EMITE LUZ enquanto o primário está disponível (v0.6, ex: pedra
  // luminosa na caverna) — raio em TILES, só aparece em mapa escuro. Some
  // junto com o nó quando ele é colhido e volta quando recarrega.
  lightRadius?: number;
  // Yield extra, só existe enquanto o PRIMÁRIO está esgotado (ex: madeira
  // da macieira "sem fruto") — some de novo assim que o primário
  // recarregar, e só dá uma vez por ciclo de esgotamento.
  secondary?: ResourceYield;
};

// Estado de UM nó específico, em runtime — precisa sobreviver a trocar
// de mapa (diferente de inimigo/pickup, que resetam), porque "recarregar
// em X horas de jogo" só faz sentido se o relógio continuar contando
// mesmo enquanto o player está em outro mapa. `mapId` é denormalizado
// aqui pra filtrar "quais nós pertencem ao mapa atual" sem re-agrupar a
// cada frame.
export type ResourceNodeState = ResourceNodeConfig & {
  mapId: string;
  depletedAtGameMs: number | null; // null = primário disponível agora
  secondaryHarvestedAtGameMs: number | null; // null = secundário ainda não foi colhido nesse ciclo
};

// Chaves usadas no registro genérico de WorldEvents (ver
// entities/world/worldEvents.ts) — prefixo "resource:" evita colidir com
// chaves de outros domínios (spawn de inimigo vai usar prefixo próprio).
// node.id já é único no jogo inteiro, então não precisa entrar mapId aqui.
export function depletedEventId(nodeId: string): string {
  return `resource:${nodeId}:depleted`;
}

export function secondaryEventId(nodeId: string): string {
  return `resource:${nodeId}:secondary`;
}

export function isPrimaryAvailable(
  node: ResourceNodeState,
  currentGameMs: number,
): boolean {
  if (node.depletedAtGameMs === null) return true;
  if (node.regrowGameMs === null) return false;
  return currentGameMs - node.depletedAtGameMs >= node.regrowGameMs;
}

// O secundário só existe enquanto o primário está esgotado (ex: só dá
// pra cortar madeira da macieira DEPOIS de colher as maçãs), e só uma
// vez por ciclo — comparar com `depletedAtGameMs` (não um booleano) faz
// isso resetar sozinho: cada novo esgotamento do primário muda esse
// valor, então qualquer colheita de secundário de um ciclo ANTERIOR
// automaticamente conta como "already expired" pro ciclo atual.
export function isSecondaryAvailable(
  node: ResourceNodeState,
  currentGameMs: number,
): boolean {
  if (!node.secondary) return false;
  if (isPrimaryAvailable(node, currentGameMs)) return false;
  if (node.secondaryHarvestedAtGameMs === null) return true;
  return node.secondaryHarvestedAtGameMs < (node.depletedAtGameMs ?? 0);
}

export function hasTool(
  equippedToolId: string | null,
  requiredTool?: string,
): boolean {
  if (!requiredTool) return true;
  return equippedToolId === requiredTool;
}

// O que dá pra colher AGORA nesse nó (ou null se nada) — já considera
// tempo de recarga E se o player tem a ferramenta certa EQUIPADA na mão
// direita (equippedToolId — ver equipmentTypes.ts). Primário tem
// prioridade sobre secundário (nunca os dois ao mesmo tempo, por
// definição — um só existe quando o outro está esgotado).
export function getActiveYield(
  node: ResourceNodeState,
  currentGameMs: number,
  equippedToolId: string | null,
): { yieldConfig: ResourceYield; isSecondary: boolean } | null {
  if (
    isPrimaryAvailable(node, currentGameMs) &&
    hasTool(equippedToolId, node.primary.requiredTool)
  ) {
    return { yieldConfig: node.primary, isSecondary: false };
  }
  if (
    node.secondary &&
    isSecondaryAvailable(node, currentGameMs) &&
    hasTool(equippedToolId, node.secondary.requiredTool)
  ) {
    return { yieldConfig: node.secondary, isSecondary: true };
  }
  return null;
}

// Acha o nó com ALGO colhível AGORA mais próximo do player (considera a
// ferramenta EQUIPADA — um nó que precisa de picareta sem o player estar
// com ela na mão direita não conta como disponível), dentro do alcance
// de CADA UM, só entre os nós do mapa atual.
export function findNearestAvailableNode(
  nodes: ResourceNodeState[],
  mapId: string,
  playerPos: Position,
  currentGameMs: number,
  equippedToolId: string | null,
): ResourceNodeState | null {
  let nearest: ResourceNodeState | null = null;
  let nearestDist = Infinity;

  for (const node of nodes) {
    if (node.mapId !== mapId) continue;
    if (!getActiveYield(node, currentGameMs, equippedToolId)) continue;

    const worldX = node.tileX * TILE_SIZE + TILE_SIZE / 2;
    const worldY = node.tileY * TILE_SIZE + TILE_SIZE / 2;
    const d = Math.hypot(worldX - playerPos.x, worldY - playerPos.y);

    if (d <= node.interactionRadius && d < nearestDist) {
      nearest = node;
      nearestDist = d;
    }
  }

  return nearest;
}

export function rollHarvestQuantity(y: ResourceYield): number {
  return Math.round(
    y.quantityMin + Math.random() * (y.quantityMax - y.quantityMin),
  );
}

// Sorteia QUAL item sai numa colheita — testa cada altDrop NA ORDEM, e o
// primeiro que acertar o dado (Math.random() < chance) ganha; se nenhum
// acertar, cai no item normal (`itemId`). Sem `altDrops`, sempre cai no
// item normal — mesmo comportamento de antes dessa função existir.
export function rollHarvestDrop(y: ResourceYield): {
  itemId: string;
  quantity: number;
} {
  for (const alt of y.altDrops ?? []) {
    if (Math.random() < alt.chance) {
      return {
        itemId: alt.itemId,
        quantity: Math.round(
          alt.quantityMin + Math.random() * (alt.quantityMax - alt.quantityMin),
        ),
      };
    }
  }
  return { itemId: y.itemId, quantity: rollHarvestQuantity(y) };
}

// Qual sprite mostrar AGORA, dos 3 estágios possíveis — reaproveita
// isPrimaryAvailable/isSecondaryAvailable (já eram exatamente os 2
// estados de tempo que faltavam pra decidir isso, não precisou de
// nenhuma conta nova):
//   1. primário disponível              → spriteSrc (obrigatório)
//   2. primário esgotado, secundário
//      ainda disponível pra colher      → spriteSrcDepleted (opcional)
//   3. primário esgotado E (sem
//      secundário OU já colhido)        → spriteSrcHarvested ?? spriteSrcDepleted (opcional)
// Se o estágio ativo não tiver sprite configurado, retorna undefined —
// quem desenha decide o que fazer (hoje: nó some da tela, igual já
// acontece com a erva-medicinal).
export function getResourceSpriteSrc(
  node: ResourceNodeState,
  currentGameMs: number,
): string | undefined {
  if (isPrimaryAvailable(node, currentGameMs)) return node.spriteSrc;
  if (isSecondaryAvailable(node, currentGameMs)) return node.spriteSrcDepleted;
  return node.spriteSrcHarvested ?? node.spriteSrcDepleted;
}
