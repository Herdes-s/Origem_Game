import type { FaunaActiveWindow } from "./faunaTypes";

// Hora do jogo (0–24) visível pra IA da fauna sem passar por 15 funções.
// useGameLoop atualiza uma vez por frame (setFaunaClock).
let currentHour = 12;

export function setFaunaClock(hours: number, minutes: number): void {
  currentHour = hours + minutes / 60;
}

export function getFaunaHour(): number {
  return currentHour;
}

export const NIGHT_START_HOUR = 20; // lobos saem às 20h…
export const NIGHT_END_HOUR = 5; // …e vão embora às 5h
export const DUSK_START_HOUR = 18; // morcegos saem ao entardecer

export function isInWindow(window: FaunaActiveWindow, hour: number): boolean {
  if (window === "sempre") return true;
  if (window === "noite") return hour >= NIGHT_START_HOUR || hour < NIGHT_END_HOUR;
  return hour >= DUSK_START_HOUR || hour < NIGHT_END_HOUR; // entardecer
}
