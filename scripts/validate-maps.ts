// Validador de dados do jogo — roda com `npm run check:maps` (e dentro de
// `npm run check`). Pega erros que o TypeScript não vê: portal sem volta,
// destino sólido, patrulha que nunca nasce, sprite com nome errado etc.
//
// ERRO  = algo quebrado/inútil de verdade (o script sai com código 1).
// AVISO = suspeito ou de arte/convenção, mas não quebra o jogo (código 0).
//
// Reaproveita as MESMAS funções do jogo (isTileSolid, isSafeSpawnTile)
// pra não divergir da regra real.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MAPS } from "../src/data/maps/index.ts";
import { TILE_DEFINITIONS, isTileSolid } from "../src/data/tiles.ts";
import { isSafeSpawnTile } from "../src/entities/enemies/enemySpawner.ts";
import { FAUNA_SPECIES } from "../src/entities/fauna/faunaSpecies.ts";
import { FAUNA_SPRITE_SOURCES } from "../src/entities/fauna/faunaSprites.ts";
import { getItemDefinition } from "../src/entities/items/itemRegistry.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");
const SRC = path.join(ROOT, "src");
const TILE_PX = 64;

const errors: string[] = [];
const warnings: string[] = [];
const err = (where: string, msg: string) => errors.push(`[${where}] ${msg}`);
const warn = (where: string, msg: string) => warnings.push(`[${where}] ${msg}`);

const assetExists = (src: string) => fs.existsSync(path.join(PUBLIC, src));

// Lê só o cabeçalho do PNG (largura/altura), sem depender de biblioteca.
function pngSize(src: string): { w: number; h: number } | null {
  try {
    const fd = fs.openSync(path.join(PUBLIC, src), "r");
    const buf = Buffer.alloc(24);
    fs.readSync(fd, buf, 0, 24, 0);
    fs.closeSync(fd);
    if (buf.toString("ascii", 1, 4) !== "PNG") return null;
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  } catch {
    return null;
  }
}

// Confere um caminho de asset: existe? começa com "/"?
function checkAsset(where: string, what: string, src: string | undefined) {
  if (!src) return;
  if (!src.startsWith("/")) err(where, `${what}: caminho sem "/" inicial (${src})`);
  if (!assetExists(src.startsWith("/") ? src : `/${src}`)) {
    err(where, `${what}: arquivo não existe (${src})`);
  }
}

// ------------------------------------------------------------------
// 1) Mapas
// ------------------------------------------------------------------
for (const [key, map] of Object.entries(MAPS)) {
  const tiles = map.tiles as number[][];
  const H = tiles.length;
  const W = tiles[0]?.length ?? 0;
  const inBounds = (tx: number, ty: number) =>
    ty >= 0 && ty < H && tx >= 0 && tx < (tiles[ty]?.length ?? 0);
  const walkable = (tx: number, ty: number) => inBounds(tx, ty) && !isTileSolid(tiles[ty][tx]);

  if (map.id !== key) err(key, `id "${map.id}" difere da chave "${key}" em MAPS`);

  if (new Set(tiles.map((r) => r.length)).size > 1) err(key, "linhas do grid com larguras diferentes");
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < tiles[y].length; x++) {
      if (!(tiles[y][x] in TILE_DEFINITIONS)) err(key, `tile desconhecido ${tiles[y][x]} em (${x},${y})`);
    }
  }

  if (!walkable(map.startTx, map.startTy)) {
    err(key, `ponto inicial (${map.startTx},${map.startTy}) não é andável`);
  }

  // --- portais ---
  const portalTiles = new Map<string, number>();
  for (const p of map.portals) {
    const at = `portal (${p.tx},${p.ty})`;
    portalTiles.set(`${p.tx},${p.ty}`, (portalTiles.get(`${p.tx},${p.ty}`) ?? 0) + 1);

    if (!inBounds(p.tx, p.ty)) {
      err(key, `${at} fora do mapa`);
      continue;
    }

    if (p.disabled) {
      // Convenção: portal decorativo aponta pra si mesmo.
      if (p.targetMapId !== key || p.targetTx !== p.tx || p.targetTy !== p.ty) {
        warn(key, `${at} é disabled mas não aponta pra si mesmo (convenção do info.md)`);
      }
      if (isTileSolid(tiles[p.ty][p.tx])) warn(key, `${at} (disabled) está em tile sólido`);
      continue;
    }

    if (isTileSolid(tiles[p.ty][p.tx])) err(key, `${at} está em tile sólido (tile ${tiles[p.ty][p.tx]})`);

    const target = MAPS[p.targetMapId];
    if (!target) {
      err(key, `${at} aponta pra mapa inexistente "${p.targetMapId}"`);
      continue;
    }
    const tt = target.tiles as number[][];
    const okDest =
      p.targetTy >= 0 &&
      p.targetTy < tt.length &&
      p.targetTx >= 0 &&
      p.targetTx < tt[p.targetTy].length &&
      !isTileSolid(tt[p.targetTy][p.targetTx]);
    if (!okDest) err(key, `${at} -> ${p.targetMapId}(${p.targetTx},${p.targetTy}): destino fora do mapa ou sólido`);

    if (!target.portals.some((q) => q.targetMapId === key && !q.disabled)) {
      err(key, `${at} -> ${p.targetMapId}: o destino não tem portal de volta pra "${key}"`);
    }

    const v = p.visual;
    if (v && (v.tileX < 0 || v.tileX + v.size > W || v.tileY + v.size > H)) {
      warn(key, `${at}: sprite visual ultrapassa o mapa`);
    }
  }
  for (const [pos, n] of portalTiles) if (n > 1) err(key, `${n} portais no mesmo tile (${pos})`);

  // --- inimigos ---
  // Fauna (v0.7): espécie existe, área/saída são tiles válidos, espécie de
  // horário tem saída (senão o bando some de repente em vez de ir embora).
  (map.faunaSpawns ?? []).forEach((s, i) => {
    const label = `faunaSpawns[${i}] ${s.species}`;
    const species = FAUNA_SPECIES[s.species];
    if (!species) return err(map.id, `${label}: espécie não existe`);
    if (s.count < 1) err(map.id, `${label}: count precisa ser >= 1`);
    if (species.window !== "sempre" && !s.exitTile) {
      warn(map.id, `${label}: espécie de horário sem exitTile — vai sumir no lugar`);
    }
    if (s.exitTile) {
      const [ex, ey] = s.exitTile;
      if (isTileSolid(map.tiles[ey]?.[ex] ?? 1)) err(map.id, `${label}: exitTile [${ex},${ey}] é sólido ou fora do mapa`);
    }
    if (s.area) {
      const [x0, y0, x1, y1] = s.area;
      if (x0 > x1 || y0 > y1) err(map.id, `${label}: area invertida`);
    }
  });

  map.patrolSpawns.forEach((s, i) => {
    const [ax, ay, bx, by] = s.patrol;
    const label = `patrolSpawns[${i}] ${s.race}/${s.tier} [${s.patrol.join(",")}]`;
    // Mesma regra do spawnEnemies: os DOIS pontos precisam ser "seguros"
    // (5x5 livres) ou o inimigo é pulado em silêncio.
    if (!isSafeSpawnTile(tiles, ax, ay)) err(key, `${label}: ponto A sem 5x5 livres — o inimigo NÃO nasce`);
    if (!isSafeSpawnTile(tiles, bx, by)) err(key, `${label}: ponto B sem 5x5 livres — o inimigo NÃO nasce`);
  });

  const wanderTotal = map.wanderSpawns.reduce((n, s) => n + s.count, 0);
  if (wanderTotal > 0) {
    let safe = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < tiles[y].length; x++) if (isSafeSpawnTile(tiles, x, y)) safe++;
    if (safe === 0) err(key, `wanderSpawns pedem ${wanderTotal} inimigos mas não há nenhum tile seguro`);
    else if (safe < wanderTotal) warn(key, `wanderSpawns pedem ${wanderTotal} inimigos e só há ${safe} tiles seguros`);
  }

  // --- NPCs, baús, recursos, luzes ---
  for (const n of map.npcs) {
    if (!inBounds(n.tileX, n.tileY)) err(key, `npc ${n.id} fora do mapa`);
    checkAsset(key, `npc ${n.id}`, n.spriteSrc);
  }
  for (const c of map.chests) {
    if (!inBounds(c.tx, c.ty)) err(key, `baú (${c.tx},${c.ty}) fora do mapa`);
    else if (isTileSolid(tiles[c.ty][c.tx])) err(key, `baú (${c.tx},${c.ty}) em tile sólido`);
  }
  const nodeIds = new Set<string>();
  for (const r of map.resourceNodes) {
    if (nodeIds.has(r.id)) err(key, `resourceNode com id repetido neste mapa: ${r.id}`);
    nodeIds.add(r.id);
    if (!inBounds(r.tileX, r.tileY)) err(key, `resourceNode ${r.id} fora do mapa`);
    checkAsset(key, `resourceNode ${r.id}`, r.spriteSrc);
    checkAsset(key, `resourceNode ${r.id} (esgotado)`, r.spriteSrcDepleted);
    checkAsset(key, `resourceNode ${r.id} (colhido)`, r.spriteSrcHarvested);
  }
  for (const l of map.lightSources ?? []) {
    if (!inBounds(l.tx, l.ty)) err(key, `luz (${l.tx},${l.ty}) fora do mapa`);
  }

  // --- prédios ---
  for (const b of map.buildings) {
    const name = path.basename(b.spriteSrc);
    checkAsset(key, `prédio ${name}`, b.spriteSrc);
    // Passar do TOPO é normal (torre/entrada); lados e base não.
    if (b.tileX < 0 || b.tileX + b.tilesW > W || b.tileY + b.tilesH > H) {
      err(key, `prédio ${name} (${b.tileX},${b.tileY} ${b.tilesW}x${b.tilesH}) ultrapassa o mapa ${W}x${H}`);
    }
    const size = pngSize(b.spriteSrc);
    if (size && b.fit !== "contain") {
      const sx = (b.tilesW * TILE_PX) / size.w;
      const sy = (b.tilesH * TILE_PX) / size.h;
      const distortion = Math.abs(sx / sy - 1) * 100;
      if (distortion > 1) {
        warn(
          key,
          `prédio ${name}: imagem ${size.w}x${size.h} esticada pra ${b.tilesW * TILE_PX}x${b.tilesH * TILE_PX} (distorção ${distortion.toFixed(0)}%) — reexportar a arte ou usar fit: "contain"`,
        );
      }
    }
  }
}

// ------------------------------------------------------------------
// 2) Texturas de tile
// ------------------------------------------------------------------
for (const def of Object.values(TILE_DEFINITIONS)) {
  checkAsset("tiles", `tile ${def.id} (${def.name})`, def.textureSrc);
}

// ------------------------------------------------------------------
// 3) Todo caminho "/assets/..." escrito entre aspas no código
//    (pega nome de sprite errado, como slime_weak_idle_.png). Caminhos
//    montados com ${...} não entram — só os literais.
// ------------------------------------------------------------------
// Sprites e drops de TODAS as espécies (não só as usadas em mapa).
for (const species of Object.values(FAUNA_SPECIES)) {
  for (const state of ["idle", "walk", "attack", "death"]) {
    const src = FAUNA_SPRITE_SOURCES[`${species.spriteKey}_${state}`];
    checkAsset(`fauna ${species.id}`, `sprite ${state}`, src);
  }
  for (const drop of species.drops) {
    if (!getItemDefinition(drop.itemId)) err(`fauna ${species.id}`, `drop "${drop.itemId}" não existe no registro de itens`);
  }
}

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}
const ASSET_LITERAL = /["'`](\/?assets\/[^"'`$\s]+?\.(?:png|jpe?g|gif|webp|svg|mp3|ogg|wav))["'`]/g;
const seen = new Set<string>();
for (const file of walk(SRC)) {
  const rel = path.relative(ROOT, file).split(path.sep).join("/");
  const text = fs.readFileSync(file, "utf8");
  for (const m of text.matchAll(ASSET_LITERAL)) {
    const src = m[1];
    const id = `${rel}|${src}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const line = text.slice(0, m.index).split("\n").length;
    checkAsset(`${rel}:${line}`, "asset", src);
  }
}

// ------------------------------------------------------------------
// Resultado
// ------------------------------------------------------------------
const nMaps = Object.keys(MAPS).length;
if (warnings.length) {
  console.log(`\nAvisos (${warnings.length}):`);
  for (const w of warnings) console.log(`  ! ${w}`);
}
if (errors.length) {
  console.log(`\nErros (${errors.length}):`);
  for (const e of errors) console.log(`  x ${e}`);
  console.log(`\nValidação falhou: ${errors.length} erro(s), ${warnings.length} aviso(s) em ${nMaps} mapas.`);
  process.exit(1);
}
console.log(`\nValidação ok: ${nMaps} mapas, 0 erros, ${warnings.length} aviso(s).`);
