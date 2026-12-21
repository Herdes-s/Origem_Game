// Regras da hospedaria e do sono (v0.7): `npm run check:inn`.
import {
  DAY_MS,
  HOUR_MS,
  buyInnPackage,
  canSleep,
  createEmptyInn,
  formatDuration,
  hasInnAccess,
  sleep,
  sleepLockoutRemainingMs,
} from "../src/entities/inn/inn.ts";

let failed = 0;
const ok = (c: boolean, m: string) => {
  if (!c) failed++;
  console.log(`  ${c ? "ok" : "x "} ${m}`);
};

const t0 = 10 * DAY_MS;
console.log("acesso por pacote");
let s = createEmptyInn();
ok(!hasInnAccess(s, t0), "sem pacote, sem acesso");
ok(buyInnPackage(s, "dia1", t0, 14) === null, "moedas insuficientes → não compra");
const b1 = buyInnPackage(s, "dia1", t0, 15)!;
ok(b1.cost === 15 && hasInnAccess(b1.state, t0), "pacote de 1 dia (15 moedas) dá acesso");
ok(!hasInnAccess(b1.state, t0 + DAY_MS), "acesso expira depois de 1 dia");
const b7 = buyInnPackage(b1.state, "dia7", t0 + 12 * HOUR_MS, 999)!;
ok(b7.state.paidUntilMs === t0 + DAY_MS + 7 * DAY_MS, "novo pacote SOMA ao acesso que sobrou");
const b30 = buyInnPackage(createEmptyInn(), "dia30", t0, 300)!;
ok(b30.state.paidUntilMs === t0 + 30 * DAY_MS, "pacote de 30 dias");

console.log("dormir");
s = b7.state;
ok(sleep(createEmptyInn(), t0, 8) === null, "sem acesso não dorme");
const r12 = sleep(s, t0, 99)!;
ok(r12.hours === 12 && r12.advanceMs === 12 * HOUR_MS, "máximo 12h (99 vira 12)");
ok(sleep(s, t0, 0)!.hours === 1, "mínimo 1h");
const r5 = sleep(s, t0, 5)!;
ok(r5.restoreFraction === 5 / 8 && r5.clearsNegativeEffects, "5h restaura 5/8 e limpa efeitos negativos");
ok(sleep(s, t0, 3)!.clearsNegativeEffects === false, "3h não limpa efeitos negativos");
ok(sleep(s, t0, 8)!.restoreFraction === 1, "8h restaura tudo");

console.log("intervalo entre sonos");
const after12 = t0 + 12 * HOUR_MS;
ok(!canSleep(r12.state, after12).ok, "logo depois de dormir 12h, não dorme");
ok(sleepLockoutRemainingMs(r12.state, after12) === 12 * HOUR_MS, "precisa ficar 12h acordado");
ok(!canSleep(r12.state, after12 + 11 * HOUR_MS).ok, "11h depois ainda não");
ok(canSleep(r12.state, after12 + 12 * HOUR_MS).ok, "12h acordado → pode dormir de novo");
const r5b = r5.state;
const c = canSleep(r5b, t0 + 5 * HOUR_MS + 5 * HOUR_MS);
ok(c.ok, "dormiu 5h → dorme de novo após 5h acordado");

console.log("formato");
ok(formatDuration(90 * 60000) === "1h 30min" && formatDuration(26 * HOUR_MS) === "1d 2h", "formatDuration");

if (failed) {
  console.error(`\n${failed} falha(s) na hospedaria`);
  process.exit(1);
}
console.log("\nhospedaria ok");
