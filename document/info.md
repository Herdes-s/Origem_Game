# Contexto e forma de trabalho

Última revisão completa: 14/11/2026, sobre o zip origem-v6 (tsc, eslint e vite build limpos; mapas validados por script). Itens achados na revisão estão na seção "Ajustes pendentes da revisão" no fim.

## Detalhes

- jogo "Origem" em React, TypeScript, Vite (PWA, rotas /, /game, /apoie, /doar; save em localStorage, chave origem-save-v1); combinou de atualizar esta memória sempre que houver mudança significativa

- todo código é entregue como zips de patch (só arquivos novos/alterados, caminhos src/... a partir da raiz do projeto); o projeto completo vive no ambiente dele. Se o ambiente de Claude resetar, ele reconstrói do zip original origem-v6 + todos os patches /mnt/user-data/outputs/origem-patch-*.zip aplicados em ordem cronológica (já aconteceu 2x, compilou limpo). Mais seguro: ele mandar o zip completo atualizado no começo da sessão

- ele faz o balanceamento por conta própria, testando; ele faz toda a pixel art (ícones, sprites, retratos) — Claude usa placeholders (gerou arte procedural por código quando ele pediu: sprites de habilidade, ícones de efeito/livro/pedra, explosões, cajado) que ele repinta mantendo nome e tamanho

- convenção de registro: decisão dele = "decidido por ele"; o que Claude supôs = "interpretação de Claude (a confirmar)"

- lore: vila destruída por monstros do "Labirinto da Origem" (torre ao lado, existe desde o início do mundo); só restam 3 NPCs (Arly ferreiro, Bely vendedora de poções, Hya recepcionista da guilda); parte dos moradores morreu, parte fugiu pra cidade próxima sem nome (o README chama de "Capital", com muralha — nome ainda não decidido); player sem lembranças, acorda numa caverna ouvindo "Espero que você tenha uma vida feliz, jovem #####"; labirinto em andares com portas pra mini-mundos com missão própria, história revelada aos poucos. A vila do jogo se chama "Vila dos Aventureiros" (nome no mapa cidade). O README.md é o documento de lore (v0.1)

## Histórico v0.3 → v0.5 (fechadas, resumo)

- v0.3/v0.4: NPC de compra de drops, moeda, mural de missões, motor de diálogo, ficha (IdentityPanel), PlayerHud, QuestTracker/QuestDetailPanel (entrega só falando com o NPC emissor), rank F (5 missões do mural → Hya dá rank → libera craft/venda), tutorial, labirinto andar 1 (5 salas), reset de save. Passe "tirar cara de IA": zero emojis, ações padronizadas (Coletar sem ferramenta, Cortar machado, Minerar picareta), fonte Cinzel + moldura hexagonal ciano

- v0.5: 8 slots de equipamento (handRight aceita ferramenta ou arma; handLeft/bolsos aceitam item com effect/luz); núcleos de chefão (slot próprio, nunca empilha, carga só em combate, slime=cura contínua, goblin=fúria; quebra dá +2 em 2 atributos); livro de conquistas; retratos de diálogo (arte final dele já entregue); comportamento por spawn (behavior); animação por ferramenta/arma (PLAYER_ATTACK_SPRITE_BY_TOOL/HARVEST, sprites de machado, picareta e espada dele já entregues); bônus de dano por item (weaponDamageBonus.ts: espada +8, machado +5, picareta +3); baú (ChestConfig, 16 slots, um inventário por baú, baú da guilda em tx6 ty5 na época; ele espalha os outros sozinho); falas ambientais dos NPCs; sprite visual de portal (12 PNGs dele; os 4 vermelhos do chefe são cópia dos pretos até haver sala de chefe); Portal.disabled (portais decorativos, convenção: não apagar, marcar disabled: true e apontar pra si mesmo); missão principal 2 fechada

- decidido NÃO fazer andar 2 do labirinto por enquanto

## Estado atual do mundo (conferido no código em 14/11)

- mapas: caverna (inicial, indoor), floresta, cidade (Vila dos Aventureiros, 28x24, ~30 sprites decorativos: prédios, bancos, barracas, poço, postes, árvores), guilda, forja, loja_pocoes (interiores pequenos, indoor, entrada pela porta do prédio na cidade), torre (corredor 45x47) e labirinto_a1_sala01 a sala05
- cidade: portais pra floresta (13,1), guilda (5,6), forja (21,5 e 22,5) e loja (5,18); cada interior devolve na frente da porta. NPCs ficam DENTRO dos prédios (guilda: Hya + mural + baú da guilda com 2 poções de cura fraca; forja: Arly; loja: Bely, o CraftPanel abre ao chegar perto dela). Guarda da Cidade (README) ainda sem posição
- luz: mapas indoor são sempre escuros (não seguem ciclo dia/noite); luz vem de lightSources do mapa (kind "fogo" pisca, "pedra" constante) e de item equipado na mão esquerda
- drops no chão: lista global no save (SaveData.pickups), cada um com mapId; duram 30 min de jogo, piscam nos últimos 20 s, andam em qualquer mapa e pausam com o jogo; coleta por botão "Coletar" (raio 40px), não automática
- fórmulas mágicas (combat/magicFormulas.ts): mana máxima = 20 + 6 por ponto de MANA; regeneração = 1,2/s × (1 + 0,05 × MANA); INT = +4% por ponto no dano mágico; ESP divide DANO e DURAÇÃO dos efeitos negativos por (1 + 0,05 × ESP). Primários em attributeFormulas.ts (SCALING): FOR 1,5 dano, DES 1% da velocidade base e −0,4 frame de cooldown (piso 8), CON 8 HP, RES 0,6 defesa, Precisão 2% de crítico por ponto
- torre: 5 portais reais pras salas (parede esquerda) + 5 espelhados na parede direita e 1 de chefe, todos disabled (sprite fechada)
- teclas de debug: J aplica queimadura (sobe nível), K entrega os livros que faltam (N e M, da missão de classe, foram removidas)

## v0.6 — regras decididas por ele

- habilidade = dano, cooldown, efeito, comportamento, animação, sprites e requisitos próprios; pasta por tipo (entities/skills/<tipo>/<id>/); pontos de habilidade vêm do level da CLASSE e servem pra aprender e evoluir; slots: 1 ativo no início até 6 ativos + 3 passivos, arrastar pra equipar, cadeado nos travados; raridade comum/rara/épica/lendária (custo de ponto escala); Aventureiro = classe inicial, só comuns, 70% do poder, pode voltar a ele; classe errada = 50% do poder + dobro de custo de mana + backfire em habilidade de nível baixo; troca de classe por missão na guilda (perde a atual, level da classe reinicia); combinar classes (multiclasse) fica pra versões futuras; atributos MANA, ESP (espírito), INT (dano de magia); categoria de arma exigida por categoria de habilidade (punho vazio = impacto); elementos água/fogo/terra/vento/luz/trevas com efeitos (queimadura, desidratação, fraqueza, cansaço, cegueira, escuridão); efeito negativo empilha em níveis e no máximo trava TODAS as habilidades ativas; anel de bolinhas de efeitos (borda verde positivo / vermelha negativo, só imagem, nome sobe como número de dano); monstros usam o mesmo motor (loadout fixo por tier; núcleo de chefão segue separado); mira: curto alcance sai na hora, longo espera toque no cenário, projétil some ao colidir, cooldown começa quando SAI; morte não mexe em habilidade; ficha mostra status totais

- crítico: SEM teto, bônus relativo ao crítico base de quem ataca (player ou enemy). A base do player vem da Precisão (começa em 5 = 10%, 2% por ponto); exemplo: base 10% com +150% = 25%. Bônus de várias fontes somam entre si e aplicam uma vez na base. Crítico vale no ataque básico, nas habilidades e no tiro do cajado. XP de passiva: gatilho configurável por passiva (xpTrigger crit/kill/damage_taken), Crítico sobe a cada crítico acertado, sem teto de nível

- mobile: jogo em PAISAGEM (aviso de girar + pausa), joystick no lugar da cruz, habilidades em leque em volta do ataque, botões de ação (Falar/Coletar/Craft) no MEIO da tela como no PC, tela cheia

- livros: habilidade só aparece pra aprender depois de ler o livro dela (botão "Ler"); baús têm loot escrito no mapa (loot/lootVersion) sem atrapalhar o uso como depósito; pedras luminosas na caverna: 5 min cada, juntam até 6 (30 min), viram pedra sem brilho, voltam em 30 min; cajado: forja = 1 pedra luminosa + 5 madeiras, ataque básico = pequena bola de energia mágica, soco como animação por enquanto

- regra de bônus multiplicativo: todo bônus é uma porcentagem do número BASE e os bônus de várias fontes SOMAM entre si (base × (1 + soma)); no crítico a Precisão é o número base. VELOCIDADE segue a mesma lógica (1% da base por ponto de DES, SCALING.speedBonusPerDes): speed = base × (1 + DES × 0.01); base do player 4.5/1.05 (DES 5 = 4.5; DES 50 ≈ 6.4, então o "teto de velocidade por DES" deixou de ser problema); inimigos têm baseSpeed por tier em EnemyTierConfig (slime 1.75, slimeHeroi 1.98, bossSlime 2.61, goblin 2.93, goblinHeroi 3.77, bossGoblin 5.86, esqueleto 4.75, esqueletoHeroi/bossEsqueleto 4.75 placeholder); bônus futuros (bota +10%) somam no mesmo parêntese; lentidão de efeito e peso multiplicam por fora; tempo entre ataques (DES −0.4 frame por ponto, piso 8) continua aditivo. Aviso dado a ele: Chefão Goblin (média 7.3) e esqueletos (5.6) andam mais rápido que o player inicial (4.5)

- decisões fechadas: ler o livro só faz a habilidade aparecer no painel, aprender e evoluir gasta ponto de habilidade; habilidades podem critar (feito); dano das habilidades é balanceamento dele; habilidade com tempo de lançamento é interrompida ao se MOVER (hoje knockback também cancela, pois muda a posição)

## v0.6 — estado entregue (patches em /mnt/user-data/outputs)

- 12 partes do sistema de habilidades + extras: teclas 1-6; leque mobile + sombra de cooldown (SkillCooldownShade); joystick; paisagem (useLandscapeLock, RotateDeviceOverlay, useRotatePause); tela cheia (useFullscreen, item no menu, manifest fullscreen); anel unificado (EffectRingHud + LeftHudStack, núcleo vira efeito positivo nucleoEffect.ts, passivas douradas); ícones de efeito; passiva Crítico (passiveBonuses.ts, critBonus.ts, passiveXp.ts); telegraph do player (skillCast.ts, só mover cancela, nada gasto até sair); animação de ataque ao usar habilidade (skillAnimFrames); explosão ao acertar projétil (impactSpriteKey); hitbox de projétil escala com o inimigo; ficha total (totalStats.ts é a conta única de stat + aba "Total"); trava por efeito no máximo; fraqueza reduz dano causado (×0.85/0.70/0.55, placeholder); livros (definitions/livros.ts gera 1 por habilidade, PlayerSkills.discovered; ler SÓ descobre, aprender ainda custa ponto/nível/classe — interpretação de Claude); loot de baú (applyChestLoot, SaveData.chestLootVersions); pedras luminosas (stackMerge.ts soma tempo ao juntar pilhas, lightStone.ts, 6 nós na caverna, regrowGameMs = 30 min REAIS via realMinutesToGameMs — interpretação de Claude); cajado parte 1 (staff.ts, weaponCategory: "magia" bloqueia habilidades físicas enquanto equipado, tiro no lugar do golpe, dano base 14 × INT × fraqueza × fúria)

- lembrar: espada_de_ferro tem weaponCategory: "cortante" (ele corrigiu); habilidades e o tiro do cajado crítam (rollCrit)

- crítico em habilidades e no cajado (origem-patch-critico-habilidades.zip): combat/critRoll.ts (rollCrit, CritStats) usa os stats do player JÁ com passivas (computeBaseStats, então a passiva Crítico ajuda); habilidade de curto alcance rola por golpe, projétil rola no DISPARO (Projectile.isCrit, dano já multiplicado) e o tiro do cajado idem; habilidades continuam ignorando a defesa do inimigo; projétil de monstro nunca crita; só crítico toca som (playCrit); crítico de habilidade/cajado também dá XP à passiva Crítico (gatilho "crit")

- ajuste de painéis (origem-patch-paineis-rolagem.zip): o .panel dos 9 painéis que rolavam (Inventory, Status, QuestBoard, SkillBook, EffectDetail, Chest, Sell, Craft, ClassChoice) virou caixa flex que NÃO rola, e o conteúdo vai dentro de <div className="panel-scroll"> (CSS global em styles/panelFrame.css, padding via --scroll-pad-x/--scroll-pad-bottom); barra de rolagem fina, arredondada e ciano; cantos em "L" e X de fechar ficam parados. Ele ainda não testou o resultado visual

- habilidades no desktop (origem-patch-habilidades-desktop.zip), interpretação de Claude (a confirmar): as ativas saem da barra do topo (a fileira ativa do SkillBarHud fica escondida sempre) e vão pro leque em volta do botão de ataque no canto inferior direito, igual ao mobile (ControlGame aparece também no desktop, joystick só no toque, 4rem de margem à direita, número da tecla 1-6 em cada botão, botão de ataque clicável); as passivas continuam como no mobile (bolinhas douradas no anel da esquerda + fileira no topo, que é redundante e ele pode pedir pra remover)

- fonte dos livros (aprovada por ele, origem-patch-loot-livros.zip): Soco de Teste = baú escondido na caverna (tx1 ty4, "Baú escondido"); Perfuração de Teste = baú na sala 3 do andar 1 do labirinto, Cripta Silenciosa (tx16 ty2, "Baú da Cripta"); Crítico = livro entregue pela Hya ao virar rank F (giveItemToPlayer + fala na cena HYA_RANK_UP; quem já tinha rank F antes NÃO recebe, usar a tecla K); Rajada de Teste (rara) NÃO vai em lugar nenhum por enquanto (ideias de Claude: baú da última sala do andar 1 ou drop do Goblin Chefão, ele disse pra não colocar ainda); mago e guerreiro ganham a habilidade comum na troca de classe

## Missões de troca de classe — CONCLUÍDO (falta só ele testar no jogo)

- cada troca de classe tem uma missão (por enquanto emitida pela Hya; no futuro cada classe terá um NPC próprio): aventureiro = entregar 2 missões do mural (pra quem quiser voltar); mago = eliminar 20 inimigos com um cajado; guerreiro = eliminar 30 inimigos com qualquer outra arma; ao completar recebe a classe + uma habilidade comum

- partes (todas FEITAS): 1 cajado (origem-patch-cajado.zip); 2 motor da missão e contagem de abates por arma (origem-patch-missao-troca-classe-parte2.zip: entities/quests/classChangeMission.ts, CLASS_CHANGE_MISSIONS com issuerNpcId, ClassMissionState em SaveData.classMission, onEnemyKilled(race, count, weapon) com getKillWeapon); 3 fluxo na guilda + rastreador (parte3.zip: "Mudar de Classe" ACEITA a missão da classe, uma por vez, a classe atual vale até entregar, abandonar com confirmação de 2 passos no painel de classe e no detalhe da missão, botão "Entregar missão de classe" perto da Hya → applyClassChange, que troca a classe e reinicia o nível da classe); 4 recompensas (parte4.zip: a habilidade chega JÁ APRENDIDA, sem livro nem ponto, e só na PRIMEIRA vez que vira cada classe, anti-farm via SaveData.classRewardsClaimed; habilidades de teste por enquanto: mago = bola_de_teste, guerreiro = golpe_de_teste, campo rewardSkillId; Claude equipa no primeiro slot ativo destravado livre — não confirmado por ele; grantClassRewardSkill; painel de classe mostra a recompensa e se já foi recebida); 5 voltar a aventureiro (parte5.zip: só a contagem de entregas, sem repetir diálogos de rank nem mexer no rank; só contam entregas feitas depois de aceitar; sem habilidade de recompensa; definição de missão tem objective "kills" com weaponRule ou "board_deliveries"; advanceClassMissionKills/advanceClassMissionDeliveries; entrega contada em handleTurnInQuest)

- regras de contagem (decididas): vale qualquer abate com o cajado na mão (ataque básico ou habilidade); pro guerreiro "qualquer outra arma" = machado, picareta, espada OU punho vazio (só o cajado não conta)

- regras do fluxo (decididas): pode ABANDONAR a missão de troca em andamento (sem custo, perde o progresso); a classe atual continua valendo até COMPLETAR a missão; se abandonar/cancelar continua com a classe normalmente

## Pendências (do info.md anterior, ainda abertas)

- testar no jogo: as 5 partes da troca de classe; painéis com rolagem; leque de habilidades no desktop (e decidir se a fileira de passivas do topo sai); habilidade de recompensa equipada no primeiro slot livre
- balanceamento dele: dano das habilidades, multiplicadores da fraqueza, números do cajado
- pra depois: efeito da Maçã; missões ligando labirinto ao mundo de fora; tamanho do portal mob (1x1 ou 2x2); sala de chefe (vai decidir testando); andar 2; multiclasse; fonte da Rajada de Teste; drop extra de livro de monstro (cada tier tem UM drop itemId/chance/min/max); item de recompensa no mural (paga só moedas); só o Goblin Chefão usa habilidade (a Bola); Guarda da Cidade sem posição; salas restantes do andar 1 (5 de 10 feitas); nome oficial do andar 1 e demais perguntas em aberto do README
- arte placeholder a repintar: ícones de efeito, critico.png, ícones de livro, explosões e bolas de energia, pedras luminosas, cajado, sprites de habilidade

## Ajustes pendentes da revisão de 14/11 (marcar [x] quando feito)

Código e dados (todos achados por leitura/script, não por teste no jogo):

- [x] sprite idle do slime fraco: o arquivo slime_weak_idle_.png (underscore no fim) foi renomeado para slime_weak_idle.png, que é o nome que slimeSprite.ts e useGameSprites.ts já pediam (corrigido em 14/11)
- [x] patrulhas que NUNCA nasciam (corrigido em 15/11): spawnEnemies só cria patrulha se os DOIS pontos tiverem 5x5 tiles livres (isSafeSpawnTile, margem 2) e pula em silêncio. Coordenadas novas, escolhidas por Claude como a menor mudança possível (ele pode reajustar): floresta goblinHeroi [4,7,4,10] → [8,12,8,15]; floresta slimeHeroi [18,7,18,10] → [15,8,15,11]; caverna slimeHeroi #1 [8,3,19,3] → [8,3,13,3] (patrulha mais curta, de 11 para 5 tiles, porque só x=8..13 da linha 3 tem espaço livre); caverna slimeHeroi #2 [7,8,26,8] → [7,11,26,11] (mesmo comprimento, 3 tiles pra baixo). Regra pra patrulhas novas: os dois pontos precisam de 5x5 tiles sem sólido em volta (e linha reta livre entre eles). Os do labirinto já estavam ok
- [x] caminhos de imagem sem "/" inicial (corrigido em 15/11): definitions/plantas.ts (erva_medicinal), definitions/minerios.ts (ferro) e floresta.ts (nó erva_medicinal_1) agora usam "/assets/...". Regra: todo caminho de asset começa com "/" (sem barra só funcionava porque a rota era /game, e quebrava com rota aninhada)
- [x] props distorcidos (corrigido em 15/11): renderBuildings.ts esticava toda imagem até o footprint (tilesW x tilesH). Novo campo opcional BuildingConfig.fit ("stretch" = padrão, igual a antes; "contain" = mantém a proporção, escala até caber, centraliza na horizontal e cola na base do footprint). Aplicado em cidade: placa_madeira (64x96 em 1x2, esticava 25%) e caixotes (96x80 em 2x2, esticava 17%). Prédios que já batem com o footprint não mudam
- [ ] arte que ainda não bate com o footprint (decisão de arte dele; o código desenha esticado como antes): guild.png e loja_pocoes.png (1536x1024 em 7x5 tiles = 448x320, distorção de 7%), muralha_quebrada.png (640x256 em 14x6 = 896x384, distorção de 7%; a arte parece ter sido feita pra 10x4 tiles). Proporcionais, mas com escala quebrada (borra o pixel art): macieira_sem_maca (96x96 em 128x128, 1,33x, 4 ocorrências) e torre_quebrada (128x384 em 192x576, 1,5x, 2 ocorrências). Ideal: reexportar a arte no tamanho exato do footprint em px (múltiplo de 64) ou, pra props pequenos, usar fit: "contain". Obs.: a primeira versão desta nota chamava a macieira de "esticada"; ela só é ampliada 1,33x, sem distorção
- [ ] sprites slime_boss_idle/walk/attack já existem mas o bossSlime ainda usa slime_strong (placeholder em slime.ts); falta ligar e falta sprite de morte
- [ ] limpeza: src/data/maps/cidade copy.ts (não importado); tiles sem uso (assets/tiles/(2).png, _(2).png, .png sem nome, water_2.png, house_wall.png) e buildings/arvore_cidade.png
- [ ] portais disabled da torre (6) não apontam pra si mesmos (convenção); o de chefe (42,25) está num tile sólido (12) e aponta pra sala04
- [ ] floresta: buraco na parede oeste em (0,10) (tile 3 onde o resto da borda é parede)
- [ ] comentários velhos: staff.ts diz que o tiro do cajado não crita (crita); renderPickups.ts diz que nenhum item tem sprite; critBonus.ts usa exemplo de base 5% (a base real do player é 10%)
- [ ] package.json com name "origim"; DonatePage com "TODO: troque pelos seus dados reais" já preenchido; .gitignore cita origem-web.zip
- [ ] peso dos assets: public tem 14 MB e o precache do PWA 13,3 MB; guild.png e loja_pocoes.png (1536x1024, ~2,2 MB cada), forja.png (1024x1024, 1,6 MB) e retratos dos guardas do labirinto (941x1672, ~1,5 MB cada) são bem maiores que o necessário; considerar reduzir/otimizar. O bundle JS também passa de 500 kB (aviso do Vite)

Processo:

- [ ] usar git (um commit por patch) em vez de zip base + patches em ordem
- [ ] criar um "npm run check" com validador de mapas (patrulha que não nasce, portal sem volta, destino sólido, sprite inexistente); o script usado na revisão pode virar patch
- [ ] quebrar pages/GamePage/index.tsx (3.175 linhas) em hooks; também grandes: useGameLoop.ts (843) e ScreenGame/index.tsx (699)
- [ ] padronizar nome de arquivo (sem "(2)", espaço ou underscore sobrando)
