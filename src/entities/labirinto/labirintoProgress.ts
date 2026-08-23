// Progresso do player no Labirinto da Origem — quais salas (mapIds) já
// foram CONCLUÍDAS. O que conta como "concluir" é definido sala a sala
// (objetivo próprio de cada mapa — matar um chefe, pegar um item,
// resolver algo), não uma regra genérica; esse arquivo só guarda o
// resultado. Ver data/maps/labirinto/index.ts pra saber quais salas
// pertencem a qual andar, e GamePage → handleCompleteLabirintoRoom
// pra onde chamar quando uma sala específica for concluída.
export type LabirintoProgress = {
  completedRooms: string[];
};

export const DEFAULT_LABIRINTO_PROGRESS: LabirintoProgress = {
  completedRooms: [],
};

export function isRoomCompleted(progress: LabirintoProgress, roomMapId: string): boolean {
  return progress.completedRooms.includes(roomMapId);
}

// Não muta o progress recebido — mesmo padrão de dialogueState.ts
// (markDialogueSeen) e worldEvents.ts.
export function markRoomCompleted(progress: LabirintoProgress, roomMapId: string): LabirintoProgress {
  if (isRoomCompleted(progress, roomMapId)) return progress;
  return { completedRooms: [...progress.completedRooms, roomMapId] };
}
