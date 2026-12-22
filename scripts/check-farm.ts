// Regras da fazenda (v0.7): `npm run check:farm`.
import { DAY_MS } from "../src/entities/inn/inn.ts";
import {
  WILT_AFTER_DRY_DAYS,
  clearPlot,
  createEmptyFarm,
  farmLevel,
  fertilize,
  harvest,
  plant,
  plotStage,
  plow,
  updateFarm,
  updatePlot,
  waterPlot,
  type Plot,
} from "../src/entities/farm/farm.ts";

let failed = 0;
const ok = (c: boolean, m: string) => {
  if (!c) failed++;
  console.log(`  ${c ? "ok" : "x "} ${m}`);
};
const val = <T>(r: { ok: true; value: T } | { ok: false; reason: string }): T => {
  if (!r.ok) throw new Error(r.reason);
  return r.value;
};

const t0 = 5 * DAY_MS;
const base = createEmptyFarm(["a"]).plots.a;

console.log("ciclo: arar, plantar, regar, colher");
ok(!plant(base, "erva", t0).ok, "não planta sem arar");
let p: Plot = val(plow(base));
ok(!plow(p).ok, "não ara duas vezes");
ok(!plant(p, "tijolo", t0).ok, "só planta o que é cultura");
p = val(plant(p, "erva", t0));
p = val(waterPlot(p, t0));
p = updatePlot(p, t0 + 0.4 * DAY_MS);
ok(plotStage(p) === "broto", "erva com 40% do tempo está em broto");
ok(!harvest(p).ok, "não colhe antes da hora");
// rega diária até amadurecer (erva: 1 dia de crescimento)
p = updatePlot(p, t0 + DAY_MS);
ok(plotStage(p) === "pronto", "erva regada por 1 dia fica pronta");
const h = val(harvest(p, () => 0.99));
ok(h.cropId === "erva" && h.quantity === 3, "colheita de erva rende 2–3 (máximo 3)");
ok(h.plot.state === "arado", "depois de colher o canteiro volta arado");

console.log("sem rega: para de crescer e murcha");
let q: Plot = val(plant(val(plow(base)), "maca", t0)); // maçã: 3 dias, rega diária
q = val(waterPlot(q, t0)); // regada por 1 dia
q = updatePlot(q, t0 + 3 * DAY_MS); // esqueceu de regar: só 1 dia cresceu
ok(Math.abs(q.growthMs - DAY_MS) < 1, "só cresce enquanto está regada (1 dia)");
ok(q.state === "plantado", "com 2 dias secos ainda não murchou");
q = updatePlot(q, t0 + (1 + WILT_AFTER_DRY_DAYS) * DAY_MS);
ok(q.state === "murcho", `${WILT_AFTER_DRY_DAYS} dias secos → murcha`);
ok(!harvest(q).ok && !waterPlot(q, t0 + 9 * DAY_MS).ok, "murcha não colhe nem rega");
const cleared = val(clearPlot(q));
ok(cleared.state === "arado" && !cleared.cropId, "limpar devolve o canteiro arado");

console.log("regar de novo zera o tempo seco");
let r: Plot = val(plant(val(plow(base)), "maca", t0));
r = val(waterPlot(r, t0));
r = updatePlot(r, t0 + 2.5 * DAY_MS); // 1.5 dias secos
r = val(waterPlot(r, t0 + 2.5 * DAY_MS));
ok(r.dryMs === 0, "rega zera o tempo seco");

console.log("tolerância durante o sono");
const base2 = val(plant(val(plow(base)), "maca", t0));
const awake = updatePlot(base2, t0 + 4 * DAY_MS, false);
const asleep = updatePlot(base2, t0 + 4 * DAY_MS, true);
ok(awake.state === "murcho", "4 dias secos acordado → murcha");
ok(asleep.state === "plantado", "os mesmos 4 dias DORMINDO contam pela metade → ainda viva");

console.log("planta que aguenta sede");
let a: Plot = val(plant(val(plow(base)), "abobora", t0));
a = val(waterPlot(a, t0));
a = updatePlot(a, t0 + 2 * DAY_MS);
ok(Math.abs(a.growthMs - 2 * DAY_MS) < 1, "abóbora regada rende 2 dias de crescimento por rega");

console.log("lendária e fertilizante");
let l: Plot = val(plant(val(plow(base)), "fruto_solar", t0));
l = val(waterPlot(l, t0));
ok(plotStage(l) === "semente", "fruto lendário começa como semente");
const before = l.growthMs;
l = val(fertilize(l, "osso"));
ok(l.growthMs > before, "fertilizante acelera o crescimento");
ok(!fertilize(l, "osso").ok, "só um fertilizante por plantio");
ok(!fertilize(val(plant(val(plow(base)), "erva", t0)), "pedra").ok, "pedra não é adubo");
const grown: Plot = { ...l, growthMs: 10 * DAY_MS };
ok(val(harvest(grown, () => 0)).quantity === 1, "lendária sempre rende (1 fruto)");

console.log("fazenda");
const farm = createEmptyFarm(["a", "b"]);
const planted = { ...farm, plots: { ...farm.plots, a: val(plant(val(plow(farm.plots.a)), "erva", t0)) } };
ok(updateFarm(planted, t0 + DAY_MS).plots.a.lastUpdateMs === t0 + DAY_MS, "updateFarm atualiza todos os canteiros");
ok(farmLevel(0) === 1 && farmLevel(10) === 2 && farmLevel(100) === 5, "nível da fazenda sobe com comida entregue");

if (failed) {
  console.error(`\n${failed} falha(s) na fazenda`);
  process.exit(1);
}
console.log("\nfazenda ok");
