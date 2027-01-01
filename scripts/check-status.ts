// Origem dos valores do Status (v0.7): `npm run check:status` — as partes têm
// que SOMAR no total que o combate usa.
import { computeStatBreakdown, computeTotalStats } from "../src/entities/player/totalStats.ts";
import { DEFAULT_ATTRIBUTES } from "../src/entities/player/playerAttributes.ts";
import { DEFAULT_PLAYER_SKILLS } from "../src/entities/player/playerSkills.ts";

let failed = 0;
const ok = (c: boolean, m: string) => {
  if (!c) failed++;
  console.log(`  ${c ? "ok" : "x "} ${m}`);
};
const sum = (parts: { value: number }[]) => parts.reduce((a, p) => a + p.value, 0);
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

const attributes = DEFAULT_ATTRIBUTES;
const skills = DEFAULT_PLAYER_SKILLS;
const src = { attributes, skills, handRightItemId: null, furia: null, effects: [], armorDefense: 0 };

console.log("sem equipamento");
let rows = computeStatBreakdown(src);
for (const r of rows) ok(near(sum(r.parts), r.total), `${r.label}: partes somam ${r.total.toFixed(2)}`);
const bare = rows.find((r) => r.key === "damage")!.parts.map((p) => p.label);
ok(bare.join() === "Atributos,Punhos", `sem arma, o dano vem de Atributos + Punhos (${bare.join(", ")})`);
ok(rows.find((r) => r.key === "defense")!.parts.length === 1, "defesa sem armadura: só Atributos");

console.log("com arma, armadura e fúria");
const withGear = { ...src, handRightItemId: "espada_de_ferro", armorDefense: 7, furia: { damageMultiplier: 1.5, attackSpeedMultiplier: 1.2 } };
rows = computeStatBreakdown(withGear);
for (const r of rows) ok(near(sum(r.parts), r.total), `${r.label}: partes somam ${r.total.toFixed(2)}`);
const def = rows.find((r) => r.key === "defense")!;
ok(def.parts.find((p) => p.label === "Armadura")?.value === 7, "defesa mostra a armadura (+7)");
ok(rows.find((r) => r.key === "damage")!.parts.some((p) => p.label === "Fúria" && p.value > 0), "fúria aparece como parte do dano");
ok(near(rows.find((r) => r.key === "damage")!.total, computeTotalStats(withGear).physicalDamageTotal), "total = o que o combate usa");

if (failed) {
  console.error(`\n${failed} falha(s) no status`);
  process.exit(1);
}
console.log("\nstatus ok");
