// Livro de Descobertas (v0.7): `npm run check:book` — tudo aparece, o não
// descoberto fica marcado como tal.
import { buildBookCatalog, countDiscovered } from "../src/entities/discoveries/bookCatalog.ts";
import { createEmptyDiscoveryState, registerItemDiscovery, registerMonsterDiscovery } from "../src/entities/discoveries/discoveries.ts";
import { createEmptyBestiary, registerSighting } from "../src/entities/fauna/bestiary.ts";

let failed = 0;
const ok = (c: boolean, m: string) => {
  if (!c) failed++;
  console.log(`  ${c ? "ok" : "x "} ${m}`);
};

const empty = buildBookCatalog(createEmptyDiscoveryState(), createEmptyBestiary());
const all = empty.flatMap((s) => s.entries);
const keys = empty.map((s) => s.key);
ok(keys.includes("monstro") && keys.includes("animal") && keys.includes("planta"), "seções de monstros, animais e itens existem");
ok(all.length > 30, "lista TUDO que existe, não só o descoberto");
ok(all.every((e) => !e.discovered), "livro vazio: nada descoberto");
ok(countDiscovered(empty).found === 0, "contador zerado");

let d = registerItemDiscovery(createEmptyDiscoveryState(), "maca");
d = registerMonsterDiscovery(d, "slime");
const b = registerSighting(createEmptyBestiary(), "coelho");
const some = buildBookCatalog(d, b).flatMap((s) => s.entries);
ok(some.find((e) => e.id === "maca")?.discovered === true, "item coletado vira descoberto");
ok(some.find((e) => e.id === "slime")?.discovered === true, "monstro derrotado vira descoberto");
ok(some.find((e) => e.id === "coelho")?.discovered === true, "animal visto vira descoberto");
ok(some.find((e) => e.id === "lobo")?.discovered === false, "o que não viu continua oculto");
ok(some.filter((e) => e.discovered).length === 3, "só 3 descobertos");

if (failed) {
  console.error(`\n${failed} falha(s) no livro`);
  process.exit(1);
}
console.log("\nlivro ok");
