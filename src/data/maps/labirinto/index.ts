// Registro dos andares do Labirinto da Origem — NÃO é o mapa em si (isso
// continua em cada arquivo tipo andar01.ts), é só o "índice": qual mapId
// é o corredor de cada andar, e quais mapIds de sala pertencem a ele.
//
// Preencher `roomMapIds` conforme as salas forem sendo criadas — um
// andar com a lista vazia nunca é considerado "completo" (ver
// isFloorComplete), então a escada pro próximo andar fica sempre
// bloqueada até isso ser preenchido de verdade.
export type LabirintoFloor = {
  andar: number;
  corridorMapId: string; // id do MapDefinition do corredor (ex: "torre")
  roomMapIds: string[]; // ids das salas que se abrem a partir desse corredor
};

export const LABIRINTO_FLOORS: LabirintoFloor[] = [
  {
    andar: 1,
    corridorMapId: "torre",
    roomMapIds: [
      // ex: "labirinto_a1_sala01" — adicionar aqui conforme as salas
      // forem criadas e ligadas por portal no andar01.ts.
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
  if (floor.roomMapIds.length === 0) return false;
  return floor.roomMapIds.every((id) => completedRooms.includes(id));
}
