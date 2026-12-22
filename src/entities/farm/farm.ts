import { DAY_MS } from "../inn/inn";
import { CROPS, FERTILIZERS, getCrop } from "./crops";

// CANTEIROS (v0.7) — regras puras, sem React. O tempo é o do JOGO
// (totalPlayedMs), então dormir na hospedaria avança as plantas junto.
//
// Rega: a planta só cresce enquanto está regada. A rega dura
// `waterEveryDays` dias; passado isso ela PARA de crescer e acumula tempo
// seco. Com WILT_AFTER_DRY_DAYS dias secos ela MURCHA (perde a colheita; só
// dá pra limpar). Dormindo, o tempo seco conta pela metade (tolerância).
export const WILT_AFTER_DRY_DAYS = 3;
export const SLEEP_DRY_FACTOR = 0.5;

export type PlotState = "vazio" | "arado" | "plantado" | "murcho";

export type Plot = {
  id: string;
  state: PlotState;
  cropId?: string;
  growthMs: number; // tempo regado acumulado
  wateredUntilMs: number; // a rega vale até aqui
  dryMs: number; // tempo seco acumulado
  lastUpdateMs: number;
  fertilized?: boolean; // um fertilizante por plantio
};

export type FarmState = {
  plots: Record<string, Plot>;
  delivered: number; // comida entregue (sobe o nível da fazenda)
  // Plantas que o fazendeiro já ensinou (o livro guarda a rega de cada uma).
  taught: Record<string, true>;
};

// Canteiros do mapa da fazenda (ids = id do NPC "canteiro" em data/maps/fazenda.ts).
export const FARM_PLOT_IDS = ["canteiro_1", "canteiro_2", "canteiro_3", "canteiro_4", "canteiro_5", "canteiro_6"];

export function createEmptyFarm(plotIds: string[]): FarmState {
  const plots: Record<string, Plot> = {};
  for (const id of plotIds) {
    plots[id] = { id, state: "vazio", growthMs: 0, wateredUntilMs: 0, dryMs: 0, lastUpdateMs: 0 };
  }
  return { plots, delivered: 0, taught: {} };
}

// O fazendeiro ensina as plantas comuns na 1ª conversa; as lendárias entram
// no livro quando são plantadas pela primeira vez.
export function teachCrops(farm: FarmState, cropIds: string[]): FarmState {
  const fresh = cropIds.filter((id) => !farm.taught[id]);
  if (fresh.length === 0) return farm;
  const taught = { ...farm.taught };
  for (const id of fresh) taught[id] = true;
  return { ...farm, taught };
}

// Nível da fazenda: sobe conforme o player ENTREGA comida; cada nível reabre
// uma loja ou traz um NPC de volta (a lista de desbloqueios é decisão futura).
export const FARM_LEVEL_THRESHOLDS = [0, 10, 30, 60, 100];
export function farmLevel(delivered: number): number {
  let level = 1;
  FARM_LEVEL_THRESHOLDS.forEach((need, i) => {
    if (delivered >= need) level = i + 1;
  });
  return level;
}

export type PlotStage = "vazio" | "arado" | "semente" | "broto" | "maduro" | "pronto" | "murcho";

export function plotStage(plot: Plot): PlotStage {
  if (plot.state !== "plantado") return plot.state;
  const crop = plot.cropId ? getCrop(plot.cropId) : undefined;
  if (!crop) return "murcho";
  const p = plot.growthMs / (crop.growDays * DAY_MS);
  if (p >= 1) return "pronto";
  if (p >= 0.66) return "maduro";
  if (p >= 0.33) return "broto";
  return "semente";
}

export function isWatered(plot: Plot, nowMs: number): boolean {
  return plot.state === "plantado" && nowMs < plot.wateredUntilMs;
}

// Avança UM canteiro até `nowMs`. `sleeping` = o tempo passou dormindo
// (tempo seco vale pela metade). Chamar de tempos em tempos e depois de pular
// o relógio.
export function updatePlot(plot: Plot, nowMs: number, sleeping = false): Plot {
  if (plot.state !== "plantado") return { ...plot, lastUpdateMs: nowMs };
  const crop = plot.cropId ? getCrop(plot.cropId) : undefined;
  if (!crop || nowMs <= plot.lastUpdateMs) return { ...plot, lastUpdateMs: Math.max(plot.lastUpdateMs, nowMs) };

  const from = plot.lastUpdateMs;
  const wetEnd = Math.min(nowMs, Math.max(from, plot.wateredUntilMs));
  const wet = Math.max(0, wetEnd - from);
  const dry = nowMs - from - wet;

  let growthMs = plot.growthMs + wet;
  const growCap = crop.growDays * DAY_MS;
  if (growthMs > growCap) growthMs = growCap;

  let dryMs = plot.dryMs;
  // regada de novo zera o tempo seco (ver waterPlot); aqui só soma
  dryMs += dry * (sleeping ? SLEEP_DRY_FACTOR : 1);

  const wilted = growthMs < growCap && dryMs >= WILT_AFTER_DRY_DAYS * DAY_MS;
  return {
    ...plot,
    growthMs,
    dryMs,
    lastUpdateMs: nowMs,
    state: wilted ? "murcho" : "plantado",
  };
}

export type ActionResult<T> = { ok: true; value: T } | { ok: false; reason: string };

export function plow(plot: Plot): ActionResult<Plot> {
  if (plot.state !== "vazio") return { ok: false, reason: "A terra já foi arada." };
  return { ok: true, value: { ...plot, state: "arado" } };
}

// Planta o fruto `cropId` (quem chama já tirou 1 do inventário).
export function plant(plot: Plot, cropId: string, nowMs: number): ActionResult<Plot> {
  if (plot.state !== "arado") return { ok: false, reason: "Ara a terra primeiro." };
  if (!CROPS[cropId]) return { ok: false, reason: "Isso não dá pra plantar." };
  return {
    ok: true,
    value: { ...plot, state: "plantado", cropId, growthMs: 0, dryMs: 0, wateredUntilMs: 0, lastUpdateMs: nowMs, fertilized: false },
  };
}

// Rega: vale por `waterEveryDays` dias a partir de agora e zera o tempo seco.
export function waterPlot(plot: Plot, nowMs: number): ActionResult<Plot> {
  if (plot.state !== "plantado") return { ok: false, reason: "Não há nada plantado aqui." };
  const crop = plot.cropId ? getCrop(plot.cropId) : undefined;
  if (!crop) return { ok: false, reason: "Planta desconhecida." };
  const synced = updatePlot(plot, nowMs);
  if (synced.state !== "plantado") return { ok: false, reason: "A planta já murchou." };
  return { ok: true, value: { ...synced, wateredUntilMs: nowMs + crop.waterEveryDays * DAY_MS, dryMs: 0 } };
}

export function fertilize(plot: Plot, itemId: string): ActionResult<Plot> {
  const bonus = FERTILIZERS[itemId];
  if (bonus === undefined) return { ok: false, reason: "Isso não serve de adubo." };
  if (plot.state !== "plantado" || !plot.cropId) return { ok: false, reason: "Só se aduba o que está plantado." };
  if (plot.fertilized) return { ok: false, reason: "Este canteiro já foi adubado." };
  const crop = getCrop(plot.cropId)!;
  const growthMs = Math.min(crop.growDays * DAY_MS, plot.growthMs + crop.growDays * DAY_MS * bonus);
  return { ok: true, value: { ...plot, growthMs, fertilized: true } };
}

// Colhe: devolve o canteiro (arado de novo) e a quantidade colhida.
export function harvest(plot: Plot, random: () => number = Math.random): ActionResult<{ plot: Plot; cropId: string; quantity: number }> {
  if (plotStage(plot) !== "pronto" || !plot.cropId) return { ok: false, reason: "Ainda não está pronta." };
  const crop = getCrop(plot.cropId)!;
  const quantity = crop.yieldMin + Math.floor(random() * (crop.yieldMax - crop.yieldMin + 1));
  return {
    ok: true,
    value: {
      cropId: crop.id,
      quantity,
      plot: { ...plot, state: "arado", cropId: undefined, growthMs: 0, dryMs: 0, wateredUntilMs: 0, fertilized: false },
    },
  };
}

// Tira a planta murcha (o canteiro volta a ficar arado).
export function clearPlot(plot: Plot): ActionResult<Plot> {
  if (plot.state !== "murcho") return { ok: false, reason: "Só se limpa planta murcha." };
  return { ok: true, value: { ...plot, state: "arado", cropId: undefined, growthMs: 0, dryMs: 0, wateredUntilMs: 0 } };
}

export function updateFarm(farm: FarmState, nowMs: number, sleeping = false): FarmState {
  const plots: Record<string, Plot> = {};
  for (const [id, plot] of Object.entries(farm.plots)) plots[id] = updatePlot(plot, nowMs, sleeping);
  return { ...farm, plots };
}
