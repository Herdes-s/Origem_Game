// Registro genérico de "quando foi a última vez que X aconteceu, em
// tempo de jogo" — onde X é qualquer coisa identificável por um id único
// (uma macieira colhida, um goblin morto, o que for). Essa peça não sabe
// o que cada id significa nem o que fazer com o tempo decorrido — só
// guarda o timestamp. Quem interpreta é quem usa (resourceNode.ts hoje,
// spawn de inimigo depois).
//
// id → totalPlayedMs de quando o evento aconteceu.
export type WorldEvents = Record<string, number>;

export function createEmptyWorldEvents(): WorldEvents {
  return {};
}

// null = esse id nunca teve um evento registrado.
export function getEventTime(events: WorldEvents, id: string): number | null {
  return events[id] ?? null;
}

// Mutação direta, mesmo estilo de resourceNodesRef/enemiesRef — events
// vive dentro de uma ref no GamePage, não precisa disparar re-render.
export function recordEvent(events: WorldEvents, id: string, gameMs: number): void {
  events[id] = gameMs;
}