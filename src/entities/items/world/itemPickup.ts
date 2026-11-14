import type { Position } from "../../../types/game";
import { getCurrentMapId } from "../../../data/maps";

// Um item largado no CHÃO — diferente de ItemDefinition (que descreve o
// que o item É, em itemRegistry.ts). Isso aqui é uma instância no mundo:
// nasce de um drop de inimigo ou de um descarte do inventário e some ao
// ser coletado OU depois de PICKUP_LIFETIME_MS de jogo (v0.6).
//
// O drop é GLOBAL (todos os mapas numa lista só, cada um com o `mapId` onde
// caiu) e vai pro SAVE: trocar de mapa, morrer ou fechar o jogo não apaga —
// só o tempo. `remainingMs` é um cronômetro regressivo que anda enquanto o
// jogo roda (o loop desconta em todos os drops, em qualquer mapa; pausa quando
// o jogo pausa e não anda com o jogo fechado).
export type ItemPickup = {
  id: number;
  itemId: string;
  quantity: number;
  x: number;
  y: number;
  mapId: string; // mapa onde o item está
  remainingMs: number; // tempo até sumir
};

// Quanto tempo um drop dura no chão (30 min de jogo).
export const PICKUP_LIFETIME_MS = 30 * 60 * 1000;

// Nos últimos segundos o item pisca no chão, pra avisar que vai sumir.
export const PICKUP_BLINK_MS = 20 * 1000;

let nextPickupId = 1;

export function createItemPickup(
  itemId: string,
  quantity: number,
  pos: Position,
): ItemPickup {
  return {
    id: nextPickupId++,
    itemId,
    quantity,
    x: pos.x,
    y: pos.y,
    mapId: getCurrentMapId(),
    remainingMs: PICKUP_LIFETIME_MS,
  };
}

// Carrega os drops de um save: garante que os próximos ids não colidam com
// os que já existem (o contador é de módulo e recomeça do 1 a cada abertura
// do jogo) e ignora entradas inválidas/expiradas.
export function restorePickups(saved: ItemPickup[] | undefined): ItemPickup[] {
  const pickups = (saved ?? []).filter(
    (p) => p.remainingMs > 0 && typeof p.mapId === "string",
  );
  for (const p of pickups) nextPickupId = Math.max(nextPickupId, p.id + 1);
  return pickups;
}

// Desconta `dtMs` de TODOS os drops (de todos os mapas) e remove os que
// acabaram. Devolve a MESMA lista se ninguém expirou (a lista é mutada no
// lugar: só o `remainingMs`), uma nova se algum sumiu. Chamada 1x por frame.
export function tickPickups(pickups: ItemPickup[], dtMs: number): ItemPickup[] {
  let anyExpired = false;
  for (const pickup of pickups) {
    pickup.remainingMs -= dtMs;
    if (pickup.remainingMs <= 0) anyExpired = true;
  }
  return anyExpired ? pickups.filter((p) => p.remainingMs > 0) : pickups;
}

// Alcance pra aparecer o botão "Coletar" — não é coleta automática por
// encostar, o player precisa confirmar (ver GamePage/index.tsx).
export const PICKUP_COLLECT_RADIUS = 40;

// Acha o pickup mais próximo do player NESTE mapa, dentro do alcance de
// coleta — null se não tiver nenhum por perto. Chamado a cada frame no game
// loop, mas é só uma varredura linear numa lista pequena, barato o bastante.
export function findNearestPickup(
  pickups: ItemPickup[],
  playerPos: Position,
  mapId: string,
): ItemPickup | null {
  let nearest: ItemPickup | null = null;
  let nearestDist = PICKUP_COLLECT_RADIUS;

  for (const pickup of pickups) {
    if (pickup.mapId !== mapId) continue;
    const d = Math.hypot(pickup.x - playerPos.x, pickup.y - playerPos.y);
    if (d <= nearestDist) {
      nearest = pickup;
      nearestDist = d;
    }
  }

  return nearest;
}
