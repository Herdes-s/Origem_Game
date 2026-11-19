// Registro dos andares do Labirinto da Origem — NÃO é o mapa em si (isso
// continua em cada arquivo tipo andar01.ts / andar01_salas/*.ts), é só o
// "índice": qual mapId é o corredor de cada andar, quais salas pertencem
// a ele, e o que marca cada sala como concluída.
//
// Preencher `rooms` conforme as salas forem sendo criadas — um andar com
// a lista vazia nunca é considerado "completo" (ver isFloorComplete),
// então a escada pro próximo andar fica sempre bloqueada até isso ser
// preenchido de verdade.
export type LabirintoRoom = {
  mapId: string; // id do MapDefinition da sala
  // Ter esse item no inventário É o objetivo da sala (decidido: cada
  // sala tem seu próprio objetivo, não uma regra genérica tipo "matar
  // tudo") — GamePage detecta e chama handleCompleteLabirintoRoom.
  objectiveItemId: string;
};

export type LabirintoFloor = {
  andar: number;
  corridorMapId: string; // id do MapDefinition do corredor (ex: "torre")
  rooms: LabirintoRoom[];
};

export const LABIRINTO_FLOORS: LabirintoFloor[] = [
  {
    andar: 1,
    corridorMapId: "torre",
    rooms: [
      { mapId: "labirinto_a1_sala01", objectiveItemId: "fragmento_labirinto_a1s01" },
      { mapId: "labirinto_a1_sala02", objectiveItemId: "fragmento_labirinto_a1s02" },
      { mapId: "labirinto_a1_sala03", objectiveItemId: "fragmento_labirinto_a1s03" },
      { mapId: "labirinto_a1_sala04", objectiveItemId: "fragmento_labirinto_a1s04" },
      { mapId: "labirinto_a1_sala05", objectiveItemId: "fragmento_labirinto_a1s05" },
      { mapId: "labirinto_a1_sala06", objectiveItemId: "fragmento_labirinto_a1s06" },
      { mapId: "labirinto_a1_sala07", objectiveItemId: "fragmento_labirinto_a1s07" },
      { mapId: "labirinto_a1_sala08", objectiveItemId: "fragmento_labirinto_a1s08" },
      { mapId: "labirinto_a1_sala09", objectiveItemId: "fragmento_labirinto_a1s09" },
      { mapId: "labirinto_a1_sala10", objectiveItemId: "fragmento_labirinto_a1s10" },
      { mapId: "labirinto_a1_sala11", objectiveItemId: "fragmento_labirinto_a1s11" },
    ],
  },
];

export function getFloorByCorridorMapId(mapId: string): LabirintoFloor | null {
  return LABIRINTO_FLOORS.find((f) => f.corridorMapId === mapId) ?? null;
}

// Corredor do PRÓXIMO andar, se já existir cadastrado — usado só pra
// reconhecer se um portal específico É "a escada" (ver GamePage →
// handlePortalEnter). null = ainda não existe andar seguinte.
export function getNextFloorCorridorMapId(andar: number): string | null {
  return LABIRINTO_FLOORS.find((f) => f.andar === andar + 1)?.corridorMapId ?? null;
}

export function isFloorComplete(floor: LabirintoFloor, completedRooms: string[]): boolean {
  if (floor.rooms.length === 0) return false;
  return floor.rooms.every((r) => completedRooms.includes(r.mapId));
}

// Sala (com objetivo) correspondente a um mapId, se ele for de fato uma
// sala do labirinto — null pra qualquer outro mapa (cidade, corredor,
// floresta...). Usado pelo polling em GamePage pra saber SE deve checar
// o inventário nesse mapa.
export function getRoomByMapId(mapId: string): LabirintoRoom | null {
  for (const floor of LABIRINTO_FLOORS) {
    const room = floor.rooms.find((r) => r.mapId === mapId);
    if (room) return room;
  }
  return null;
}

// Andar DONO de uma sala, a partir do mapId dela — usado pra checar
// isFloorComplete no momento em que UMA sala específica acaba de ser
// concluída (ver GamePage → efeito de conclusão de sala do labirinto).
export function getFloorByRoomMapId(mapId: string): LabirintoFloor | null {
  return LABIRINTO_FLOORS.find((f) => f.rooms.some((r) => r.mapId === mapId)) ?? null;
}

// Uma sala está TRANCADA se ela não for a 1ª do andar E a sala ANTERIOR
// (na ordem do array `rooms` — é essa ordem que define a sequência,
// sala01 → sala02 → ... → sala05) ainda não tiver sido concluída. Só
// vale pra mapId que É sala de labirinto — qualquer outro mapId (torre,
// cidade, floresta...) nunca tranca por essa regra. Usado tanto pra
// bloquear a passagem (GamePage → handlePortalEnter) quanto pro
// cadeado visual (ScreenGame → renderLockedPortals.ts).
export function isRoomLocked(mapId: string, completedRooms: string[]): boolean {
  const floor = getFloorByRoomMapId(mapId);
  if (!floor) return false;

  const index = floor.rooms.findIndex((r) => r.mapId === mapId);
  if (index <= 0) return false; // 1ª sala do andar nunca tranca

  const previousRoom = floor.rooms[index - 1];
  return !completedRooms.includes(previousRoom.mapId);
}
