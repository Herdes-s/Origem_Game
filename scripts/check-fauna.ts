// Testes headless da fauna (v0.7) — `npm run check:fauna` (e dentro de `check`).
// Simula a IA sem navegador: coelho foge, lobo ataca em bando e recua ferido,
// janelas de horário (lobo 20h–5h, morcego 18h–5h), bando indo embora ao
// amanhecer, drops e XP mínimo.
import { MAPS, getCurrentMap, setCurrentMapId } from "../src/data/maps/index.ts";
import type { MapDefinition } from "../src/data/maps/types.ts";
import { TILE_SIZE } from "../src/data/map.ts";
import { FAUNA_SPECIES } from "../src/entities/fauna/faunaSpecies.ts";
import { createFaunaEnemy } from "../src/entities/fauna/faunaFactory.ts";
import { propagatePackAlert, updateFauna } from "../src/entities/fauna/faunaAI.ts";
import { isInWindow, setFaunaClock } from "../src/entities/fauna/faunaClock.ts";
import { resolveFaunaKill, spawnFauna, updateFaunaPopulation } from "../src/entities/fauna/faunaWorld.ts";
import { elementMultiplierAgainst } from "../src/entities/fauna/faunaWeakness.ts";
import { animalsDroppingItem, bestiaryStage, createEmptyBestiary, registerKill, registerSighting } from "../src/entities/fauna/bestiary.ts";
import type { Enemy } from "../src/entities/enemies/enemyTypes.ts";
import type { HudState } from "../src/types/game.ts";
import type { ItemPickup } from "../src/entities/items/world/itemPickup.ts";

let failed = 0;
function ok(cond: boolean, msg: string) {
  if (!cond) {
    failed++;
    console.error(`  x ${msg}`);
  } else {
    console.log(`  ok ${msg}`);
  }
}
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
const DT = 1; // 1 frame de referência
const DT_MS = 1000 / 60;

setCurrentMapId("floresta");
const map = getCurrentMap();
// ponto aberto grande: o start do mapa
const cx = map.startTx * TILE_SIZE + TILE_SIZE / 2;
const cy = map.startTy * TILE_SIZE + TILE_SIZE / 2;

console.log("janelas de horário");
ok(!isInWindow("noite", 19.99), "lobo não existe às 19:59");
ok(isInWindow("noite", 20), "lobo existe às 20:00");
ok(isInWindow("noite", 4.99), "lobo existe às 4:59");
ok(!isInWindow("noite", 5), "lobo some às 5:00");
ok(isInWindow("entardecer", 18) && isInWindow("entardecer", 2) && !isInWindow("entardecer", 12), "morcego: 18h–5h");

console.log("coelho (passivo)");
{
  const rabbit = createFaunaEnemy(FAUNA_SPECIES.coelho, cx + 90, cy);
  const player = { x: cx, y: cy };
  const d0 = dist(rabbit, player);
  for (let i = 0; i < 40; i++) {
    const r = updateFauna(rabbit, player, DT, DT_MS);
    if (r.canHitPlayer) failed++;
  }
  ok(dist(rabbit, player) > d0, "foge quando o player chega perto");
  ok(rabbit.damage === 0, "nunca causa dano");
}

console.log("lobo (bando)");
{
  const wolf = createFaunaEnemy(FAUNA_SPECIES.lobo, cx + 200, cy, { packId: 1 });
  const player = { x: cx, y: cy };
  const d0 = dist(wolf, player);
  let canHit = false;
  for (let i = 0; i < 30; i++) canHit = updateFauna(wolf, player, DT, DT_MS).canHitPlayer || canHit;
  ok(dist(wolf, player) < d0, "persegue o player dentro da percepção");
  ok(canHit, "pode causar dano enquanto hostil");

  wolf.hp = Math.floor(wolf.hpMax * 0.2);
  updateFauna(wolf, player, DT, DT_MS);
  ok(wolf.fauna?.state === "retreat", "ferido (<30%) recua");
  const dr = dist(wolf, player);
  for (let i = 0; i < 20; i++) updateFauna(wolf, player, DT, DT_MS);
  ok(dist(wolf, player) > dr, "ao recuar, se afasta do player");
  for (let i = 0; i < 700 && wolf.fauna?.state === "retreat"; i++) updateFauna(wolf, player, DT, DT_MS);
  ok(wolf.fauna?.state !== "retreat", "volta depois do tempo de recuo");
  wolf.hp = 1;
  updateFauna(wolf, player, DT, DT_MS);
  ok(wolf.fauna?.state !== "retreat", "só recua uma vez");

  // alerta de bando: um lobo vê o player, o outro (longe) vem junto
  const a = createFaunaEnemy(FAUNA_SPECIES.lobo, cx + 150, cy, { packId: 7 });
  const b = createFaunaEnemy(FAUNA_SPECIES.lobo, cx + 900, cy, { packId: 7 });
  updateFauna(a, player, DT, DT_MS);
  propagatePackAlert([a, b]);
  ok((b.alertedMs ?? 0) > 0, "bando inteiro é alertado");
}

console.log("população por horário (floresta)");
{
  const enemies: Enemy[] = spawnFauna(map);
  const rabbits = enemies.filter((e) => e.fauna?.speciesId === "coelho").length;
  ok(rabbits === 5, "coelhos nascem ao entrar (5)");
  ok(enemies.every((e) => e.fauna?.speciesId !== "lobo"), "lobo não nasce de dia");

  const player = { x: cx, y: cy };
  setFaunaClock(12, 0);
  updateFaunaPopulation(enemies, map, player, 100);
  ok(enemies.every((e) => e.fauna?.speciesId !== "lobo"), "meio-dia: nenhum lobo");

  setFaunaClock(21, 0);
  updateFaunaPopulation(enemies, map, player, 100); // dispara o aviso (uivo)
  ok(enemies.every((e) => e.fauna?.speciesId !== "lobo"), "o uivo vem ANTES do bando");
  for (let i = 0; i < 60; i++) updateFaunaPopulation(enemies, map, player, 100);
  const wolves = () => enemies.filter((e) => e.fauna?.speciesId === "lobo" && e.hp > 0);
  ok(wolves().length === 4, "bando de 4 lobos aparece depois do aviso");
  ok(new Set(wolves().map((w) => w.fauna?.packId)).size === 1, "os 4 são do mesmo bando");

  setFaunaClock(5, 0);
  updateFaunaPopulation(enemies, map, player, 100);
  ok(wolves().every((w) => w.fauna?.vanishing), "às 5:00 o bando começa a ir embora");
  for (let i = 0; i < 6000 && wolves().length > 0; i++) {
    for (const w of wolves()) updateFauna(w, { x: -9999, y: -9999 }, DT, DT_MS);
  }
  ok(wolves().length === 0, "o bando chega à entrada da caverna e some");
  ok(enemies.filter((e) => e.fauna?.speciesId === "lobo").every((e) => e.deathAnimDone), "sai sem animação de morte nem drop");
}

console.log("morte: drops, XP e fraquezas");
{
  const hud = { score: 0 } as HudState;
  const pickups: ItemPickup[] = [];
  const realRandom = Math.random;
  Math.random = () => 0; // força todos os drops
  const wolf = createFaunaEnemy(FAUNA_SPECIES.lobo, cx, cy);
  resolveFaunaKill(wolf, hud, pickups);
  Math.random = realRandom;
  ok(pickups.length === 2, "lobo solta presa e couro");
  ok(wolf.xpReward <= 4, "XP de animal é baixo");
  ok(Math.max(...Object.values(FAUNA_SPECIES).map((s) => s.xpReward)) <= 4, "nenhuma espécie dá XP relevante");

  const dog = createFaunaEnemy(FAUNA_SPECIES.cao_esqueletico, cx, cy);
  ok(elementMultiplierAgainst(dog, "fogo") > elementMultiplierAgainst(dog, "agua"), "cão esquelético sofre mais com fogo");
  ok(elementMultiplierAgainst(dog, "luz") > 1, "cão esquelético sofre mais com luz");
  const spider = createFaunaEnemy(FAUNA_SPECIES.aranha, cx, cy);
  ok(elementMultiplierAgainst(spider, "fogo") > 1, "aranha sofre mais com fogo");
}

console.log("bestiário");
{
  let b = createEmptyBestiary();
  ok(bestiaryStage(b, "coelho") === "desconhecido", "começa desconhecido");
  b = registerSighting(b, "coelho");
  ok(bestiaryStage(b, "coelho") === "visto", "ver → visto");
  b = registerKill(b, "coelho");
  ok(bestiaryStage(b, "coelho") === "cacado", "caçar → caçado");
  b = registerKill(registerKill(b, "coelho"), "coelho");
  ok(bestiaryStage(b, "coelho") === "estudado", "3 abates → estudado");
  const w = registerKill(createEmptyBestiary(), "morcego");
  ok(bestiaryStage(w, "morcego") === "estudado", "fala do gato completa a entrada na 1ª caça");
  ok(registerSighting(b, "inexistente") === b, "espécie inválida é ignorada");
  ok(animalsDroppingItem("presa_de_lobo")[0]?.id === "lobo", "item sabe de qual animal vem");
}

console.log("animais presentes em CADA mapa (regressão: o cavalo da cidade já sumiu uma vez)");
{
  const expected: Record<string, string[]> = {
    cidade: ["cavalo"],
    guilda: ["gato"],
    floresta: ["coelho", "lobo"],
    caverna: ["aranha", "morcego"],
    labirinto_a1_sala02: ["cao_esqueletico"],
    labirinto_a1_sala03: ["cao_esqueletico"],
    labirinto_a1_sala04: ["corvo_espectral"],
    labirinto_a1_sala08: ["corvo_espectral"],
  };
  for (const [mapId, species] of Object.entries(expected)) {
    const m = MAPS[mapId as keyof typeof MAPS] as MapDefinition | undefined;
    const configured = new Set((m?.faunaSpawns ?? []).map((s) => s.species));
    for (const sp of species) ok(configured.has(sp), `${mapId} tem ${sp} configurado`);
    // espécies "sempre" têm que realmente NASCER ao entrar no mapa
    const spawned = new Set(m ? spawnFauna(m).map((e) => e.fauna?.speciesId) : []);
    for (const sp of species) {
      if (FAUNA_SPECIES[sp].window === "sempre") ok(spawned.has(sp), `${mapId}: ${sp} nasce ao entrar`);
    }
  }
}

if (failed > 0) {
  console.error(`\n${failed} falha(s) na fauna`);
  process.exit(1);
}
console.log("\nfauna ok");
