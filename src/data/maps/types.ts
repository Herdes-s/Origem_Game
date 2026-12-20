import type { TileMap, Direction } from "../../types/game";
import type { LevelRange } from "../../entities/enemies/enemyLeveling";
import type { NpcConfig } from "../../entities/npc/npcTypes";
import type { ResourceNodeConfig } from "../../entities/items/world/resourceNode";
import type { FaunaSpawnConfig } from "../../entities/fauna/faunaTypes";

export type EnemyRace = "slime" | "goblin" | "esqueleto" | "fauna";

// Inimigos que nascem em posições ALEATÓRIAS nesse mapa — o comportamento
// (vagar solto) vem do próprio tier (ver entities/enemies/enemyTypes.ts),
// não é mais escolhido aqui. Cada instância sorteia o próprio level
// dentro de `levelRange` (entities/enemies/enemyLeveling.ts).
export type WanderSpawnConfig = {
  race: EnemyRace;
  tier: string; // chave do tier dentro da raça (ex: "slime", "goblin")
  count: number;
  levelRange: LevelRange;
};

// Posição FIXA de um inimigo — [tileX, tileY, patrolToTileX, patrolToTileY].
// Por padrão o comportamento vem do tier (ver entities/enemies/enemyTypes.ts),
// mas dá pra ESCOLHER outro com o campo `behavior` abaixo — útil quando o
// tier padrão da raça não é o comportamento que você quer numa sala
// específica (ex: um esqueleto comum, tier "wander" por padrão, parado
// numa sala de guarda). Se omitido, cai no comportamento do tier (mesmo
// de sempre).
// - "stationary": fica no 1º ponto, só sai pra perseguir o player;
// - "patrol": vai e volta entre os dois pontos;
// - "wander": nasce no 1º ponto e vaga livre a partir dali (livre de
//   verdade, sem voltar pro ponto — diferente de wanderSpawns só porque
//   a posição inicial é fixa em vez de sorteada).
// Pra "stationary"/"wander" (só o 1º ponto importa), repita o MESMO
// ponto duas vezes (ex: [10, 10, 10, 10]) — os dois últimos valores só
// são ignorados nesses dois casos, mas ainda precisam ser um tile válido
// (a validação de segurança confere os dois pontos sempre).
export type PatrolSpawnConfig = {
  race: EnemyRace;
  tier: string; // ex: "slimeHeroi", "bossSlime"
  patrol: [number, number, number, number];
  levelRange: LevelRange;
  behavior?: "wander" | "patrol" | "stationary";
};

// Direções da sprite (aberta OU fechada) do portal — bate com a parede
// em que ele está encostado (ex: sala1 no andar 1 fica na parede
// ESQUERDA do corredor, então usa facing "left"). Reaproveita o mesmo
// `Direction` já usado pro player (types/game.ts), não precisa de um
// enum novo só pra isso.
export type PortalVisual = {
  kind: "mob" | "chefe"; // mob = verde, chefe = vermelho (fechado é preto pros dois)
  facing: Direction;
  // Retângulo da sprite, no MESMO espírito de BuildingConfig abaixo —
  // desacoplado do tile de teleporte (tx/ty já existente): a colisão/
  // gatilho continua sendo só o tile do portal, isso aqui é 100% visual,
  // então dá pra centralizar um portal 3x3 (chefe) ou 2x2 em cima do
  // tile de verdade ajustando tileX/tileY manualmente.
  tileX: number;
  tileY: number;
  size: number; // quadrado size×size, em tiles
};

// Um portal é um tile (TILE.PORTAL) que teleporta o player pra outro
// mapa quando ele pisa nele. `visual` é OPCIONAL — sem ele, o portal
// continua 100% invisível como sempre foi (ex: portas de prédio da
// cidade, que já são cobertas pela sprite do próprio prédio). Só
// preenche pros portais de sala do labirinto, que precisam da imagem
// de portal aberto/fechado por cima.
//
// `disabled` é pra portal 100% decorativo: aparece sempre com a sprite
// FECHADA (ignora isRoomLocked de propósito) e nunca teleporta, mesmo
// se o player pisar no tile — usado pros portais que já têm sprite mas
// ainda não têm destino de verdade (ex: o de chefe, e as variações de
// parede extras adicionadas só pra testar posicionamento). tx/ty/target*
// continuam OBRIGATÓRIOS no tipo (evita mexer nos ~30 portais que já
// existem no jogo só pra tornar 3 campos opcionais); a convenção pra um
// portal `disabled` é apontar pra si mesmo (mesmo mapa, mesmo tx/ty) —
// só por segurança, caso o `disabled` seja removido um dia sem querer:
// o pior que acontece é teleportar pro mesmo lugar, não pra um mapId
// inválido.
export type Portal = {
  tx: number;
  ty: number;
  targetMapId: string;
  targetTx: number;
  targetTy: number;
  visual?: PortalVisual;
  disabled?: boolean;
};

// Um prédio é uma IMAGEM desenhada por cima do grid de tiles — a
// colisão de verdade continua vindo do grid (HOUSE_WALL sólido, DOOR
// andável/portal), a sprite só cobre visualmente esse retângulo. Cada
// prédio pode ter um tamanho diferente (não precisa ser quadrado nem
// igual entre si — um ferreiro pequeno e uma guilda grande convivem sem
// problema).
export type BuildingConfig = {
  spriteSrc: string; // public/assets/buildings/...
  tileX: number; // canto superior-esquerdo do footprint, em tiles
  tileY: number;
  tilesW: number; // largura do footprint em tiles — a imagem já vem pronta nesse múltiplo de 64px
  tilesH: number;
  // Como a imagem é encaixada no footprint. Padrão "stretch": a imagem é
  // esticada até cobrir EXATAMENTE tilesW x tilesH (certo quando ela já
  // vem no múltiplo de 64px do footprint). "contain": mantém a proporção
  // da imagem (nunca distorce), escala até caber no footprint, centraliza
  // na horizontal e cola na BASE do footprint — use em props (placa,
  // caixotes) cuja arte não tem o mesmo tamanho do retângulo que bloqueia.
  fit?: "stretch" | "contain";
  // Por padrão (undefined/false) o prédio SEMPRE desenha atrás de
  // player/inimigos, não importa a posição de ninguém — é assim que
  // guilda/forja/loja de poções já funcionam, sem custo nenhum.
  // `true` liga esse prédio no Y-SORT (ver ScreenGame/index.tsx): ele
  // passa a desenhar ANTES ou DEPOIS de cada entidade dependendo se o Y
  // dela é menor ou maior que a LINHA DE CORTE (ver occludesAnchorTileY
  // abaixo) — usa isso quando o player/inimigo PODE ANDAR POR CIMA de
  // parte da imagem (ex: muralha em ruínas com um trecho sem bloco
  // sólido): a imagem então "esconde" quem estiver mais pra trás (Y
  // menor que a linha) e deixa na frente quem já passou dela (Y maior).
  // Não é pixel-perfect em imagens muito irregulares (compara só UMA
  // linha pro prédio inteiro, não por coluna), mas resolve o caso comum.
  occludesEntities?: boolean;
  // Linha de corte do Y-sort acima, em TILE Y ABSOLUTO do mapa (mesma
  // referência de tileY, não relativo ao prédio). Abaixo dessa linha
  // (Y maior) desenha na FRENTE do prédio; a partir dela pra cima (Y
  // menor ou igual) desenha ATRÁS. Só importa com occludesEntities:true.
  // Padrão se omitido: `tileY + tilesH` (a base de TODA a imagem, só
  // quem passou da imagem inteira fica na frente). Pra liberar mais
  // linhas de tile como "frente" (ex: só a última fileira da imagem
  // conta como frente, o resto conta como atrás), DIMINUA esse valor —
  // cada -1 libera mais uma linha, contada de baixo pra cima. Ex: com
  // tileY=10 e tilesH=8 (imagem ocupa as linhas 10 a 17), pra só a
  // última linha (17) contar como frente: occludesAnchorTileY: 17
  // (= tileY + tilesH - 1).
  occludesAnchorTileY?: number;
};

// Baú — objeto de mundo com espaço de guardar item PRÓPRIO (ver
// entities/items/world/chest.ts), independente do inventário do player
// e de qualquer outro baú, mesmo no mesmo mapa. `tx`/`ty` também servem
// de CHAVE do save (via chestKey) — não mova um baú de posição depois
// de já ter itens guardados nele numa run existente, ou o conteúdo
// antigo fica "órfão" na chave velha (o baú novo nasce vazio no tile
// pra onde ele foi movido).
export type ChestConfig = {
  tx: number;
  ty: number;
  name?: string; // nome exibido no painel — padrão "Baú" se omitido
  size?: number; // nº de slots — padrão CHEST_SIZE (16) se omitido
  // LOOT escrito no mapa (v0.6) — o que aparece DENTRO do baú. É só uma
  // "semente": entra no baú na primeira vez que ele é aberto (nos slots
  // livres, sem mexer em nada que já esteja guardado lá) e a partir daí o
  // baú é um espaço de guardar normal — o que o player tirar não volta, o
  // que ele guardar fica. Exemplo:
  //   { tx: 6, ty: 1, name: "Baú da guilda", loot: [
  //     { itemId: "pocao_cura_fraca", quantity: 2 },
  //     { itemId: "livro_critico", quantity: 1 },
  //   ] }
  // O que não couber (baú cheio) é pulado.
  loot?: ChestLootEntry[];
  // Versão do loot (padrão 1). Já entregue = não entrega de novo, mesmo se
  // você editar a lista. Pra um baú JÁ ABERTO receber o loot novo/alterado,
  // suba este número: na próxima abertura a lista inteira é adicionada de
  // novo aos slots livres (sem apagar nada).
  lootVersion?: number;
};

export type ChestLootEntry = {
  itemId: string; // id de um item do registro (entities/items/itemRegistry.ts)
  quantity: number; // empilha até o maxStack e usa mais slots se precisar
};

// Fonte de luz ESTÁTICA do mapa (v0.6) — pedra luminosa de parede,
// tocha, fogueira etc. Só visual/ambiente, não tem colisão nem
// interação: `tx`/`ty` marcam o centro (mesmo espírito de ChestConfig),
// `radius` é o alcance da luz em TILES. `kind` só muda o comportamento
// visual em renderLighting.ts: "fogo" pisca um pouco (tocha/fogueira),
// "pedra" é luz constante (pedra luminosa) — padrão "pedra" se omitido.
export type LightSourceConfig = {
  tx: number;
  ty: number;
  radius: number;
  kind?: "fogo" | "pedra";
};

export type MapDefinition = {
  id: string;
  name: string;
  tiles: TileMap;
  startTx: number; // onde o player aparece nesse mapa numa partida nova
  startTy: number;
  // Ambiente FECHADO (masmorra, caverna, interior de prédio) é sempre
  // escuro, não segue o ciclo dia/noite — ver computeAmbientDarkness em
  // entities/time/gameTime.ts. Omitido = false (ambiente aberto, sol
  // normal). Só marca a REGRA de escuridão; a luz de verdade vem de
  // `lightSources` abaixo e/ou de item equipado (ver itemTypes.ts →
  // ItemDefinition.lightSource).
  indoor?: boolean;
  wanderSpawns: WanderSpawnConfig[];
  patrolSpawns: PatrolSpawnConfig[];
  // Fauna (v0.7) — animais do mapa; ver entities/fauna. Omitido = sem animais.
  faunaSpawns?: FaunaSpawnConfig[];
  portals: Portal[];
  buildings: BuildingConfig[];
  npcs: NpcConfig[];
  resourceNodes: ResourceNodeConfig[];
  chests: ChestConfig[];
  // Opcional — mapa sem nenhuma fonte de luz própria (ex: ainda não
  // precisa, ambiente aberto de dia) simplesmente omite o campo.
  lightSources?: LightSourceConfig[];
};