// HOSPEDARIA E SONO (v0.7, Ideia 4) — regras puras, sem React.
//
// Acesso pago por pacote (1, 7 ou 30 dias de JOGO). Com acesso, dá pra dormir
// na cama escolhendo quantas horas (máx. 12). Só dá pra dormir de novo depois
// de ficar acordado o mesmo tempo que dormiu. Dormir avança o relógio do jogo
// (todos os tempos de jogo — respawn, crescimento de planta — andam juntos).
//
// NÚMEROS INICIAIS (placeholders, não decididos): preços dos pacotes, o que o
// sono restaura e a regra de expiração. Estão todos nesta tabela/constantes.
export const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;
export const MAX_SLEEP_HOURS = 12;

export type InnPackageId = "dia1" | "dia7" | "dia30";
export type InnPackage = { id: InnPackageId; label: string; days: number; price: number };

// 7 dias com ~14% de desconto, 30 dias com ~33%.
export const INN_PACKAGES: InnPackage[] = [
  { id: "dia1", label: "1 dia", days: 1, price: 15 },
  { id: "dia7", label: "7 dias", days: 7, price: 90 },
  { id: "dia30", label: "30 dias", days: 30, price: 300 },
];

// Dormir ≥ 8h restaura tudo; menos que isso restaura proporcionalmente.
export const FULL_REST_HOURS = 8;
// Dormir pelo menos isto remove os efeitos negativos.
export const CLEAR_NEGATIVE_AFTER_HOURS = 4;

export type InnState = {
  // tempo de jogo (ms) até quando o acesso vale; null = nunca comprou
  paidUntilMs: number | null;
  // último sono: quando terminou e quantas horas durou
  lastSleep: { endedAtMs: number; hours: number } | null;
};

export function createEmptyInn(): InnState {
  return { paidUntilMs: null, lastSleep: null };
}

export function hasInnAccess(state: InnState, nowMs: number): boolean {
  return state.paidUntilMs !== null && nowMs < state.paidUntilMs;
}

export function innAccessRemainingMs(state: InnState, nowMs: number): number {
  return state.paidUntilMs === null ? 0 : Math.max(0, state.paidUntilMs - nowMs);
}

// Compra um pacote. Se ainda há acesso, o novo pacote SOMA ao que sobrou;
// se expirou, conta a partir de agora. null = moedas insuficientes.
export function buyInnPackage(
  state: InnState,
  packageId: InnPackageId,
  nowMs: number,
  moedas: number,
): { state: InnState; cost: number } | null {
  const pkg = INN_PACKAGES.find((p) => p.id === packageId);
  if (!pkg || moedas < pkg.price) return null;
  const from = hasInnAccess(state, nowMs) ? (state.paidUntilMs as number) : nowMs;
  return { state: { ...state, paidUntilMs: from + pkg.days * DAY_MS }, cost: pkg.price };
}

// Quanto falta pra poder dormir de novo (0 = já pode).
export function sleepLockoutRemainingMs(state: InnState, nowMs: number): number {
  if (!state.lastSleep) return 0;
  return Math.max(0, state.lastSleep.endedAtMs + state.lastSleep.hours * HOUR_MS - nowMs);
}

export type CanSleep = { ok: true } | { ok: false; reason: "sem_acesso" | "descanso"; remainingMs: number };

export function canSleep(state: InnState, nowMs: number): CanSleep {
  if (!hasInnAccess(state, nowMs)) return { ok: false, reason: "sem_acesso", remainingMs: 0 };
  const lock = sleepLockoutRemainingMs(state, nowMs);
  if (lock > 0) return { ok: false, reason: "descanso", remainingMs: lock };
  return { ok: true };
}

export type SleepResult = {
  state: InnState;
  hours: number;
  advanceMs: number; // quanto o relógio do jogo avança
  restoreFraction: number; // 0..1 da vida e da mana máximas devolvida
  clearsNegativeEffects: boolean;
};

// Dormir `hours` horas (1..12, inteiro). null = não pode dormir agora.
export function sleep(state: InnState, nowMs: number, hours: number): SleepResult | null {
  if (!canSleep(state, nowMs).ok) return null;
  const h = Math.min(MAX_SLEEP_HOURS, Math.max(1, Math.round(hours)));
  const advanceMs = h * HOUR_MS;
  return {
    state: { ...state, lastSleep: { endedAtMs: nowMs + advanceMs, hours: h } },
    hours: h,
    advanceMs,
    restoreFraction: Math.min(1, h / FULL_REST_HOURS),
    clearsNegativeEffects: h >= CLEAR_NEGATIVE_AFTER_HOURS,
  };
}

// "1d 3h" / "5h 20min" — texto curto pra mostrar tempo restante.
export function formatDuration(ms: number): string {
  const totalMin = Math.ceil(ms / 60000);
  const d = Math.floor(totalMin / (24 * 60));
  const h = Math.floor((totalMin % (24 * 60)) / 60);
  const m = totalMin % 60;
  if (d > 0) return h > 0 ? `${d}d ${h}h` : `${d}d`;
  if (h > 0) return m > 0 ? `${h}h ${m}min` : `${h}h`;
  return `${m}min`;
}
