import type { PrimaryElement } from "../affinity/affinity";
import type { ItemArmor } from "./armor";
// Categorias de item — cobre o que já foi decidido pra v0.3. Nenhuma
// lógica de inventário depende do valor específico da categoria, é só
// classificação/exibição — adicionar uma nova é só mais uma entrada no
// union e na definição do item (mesmo princípio config-driven da v0.2).
export type ItemCategory =
  | "arma"
  | "armadura"
  | "acessorio"
  | "ingrediente"
  | "material"
  | "minerio"
  | "planta"
  | "pocao"
  | "ferramenta"
  | "livro";

// Categoria de ARMA (v0.6, parte 9) — o que uma habilidade "cortante",
// "impacto" ou "penetrante" exige equipado na mão direita pra poder ser
// usada (ver entities/skills/skillTypes.ts → SkillCategory e
// activateSkill.ts). Punho vazio (nada equipado) conta como "impacto"
// na hora de checar — ver activateSkill.ts.
// "magia" = cajado (v0.6): o ataque básico vira projétil mágico (ver
// entities/items/staff.ts) e as habilidades físicas ficam bloqueadas enquanto
// ele estiver na mão — só habilidades de magia (que não exigem arma) saem.
export type WeaponCategory =
  | "cortante"
  | "impacto"
  | "penetrante"
  | "magia"
  // Parte 18: o ARCO — o ataque básico dispara flechas em ciclos de 5 (items/bow.ts)
  // e, assim como o cajado, as habilidades de outras categorias ficam bloqueadas.
  | "projetil";

// O que acontece ao CONSUMIR o item (botão "Usar" no inventário). Só
// itens com esse campo preenchido mostram o botão — union type porque
// puramente "heal" não vai bastar pra sempre (veneno, buff temporário
// etc.), mas só "heal" existe de verdade por enquanto.
export type ItemEffect =
  | { type: "heal"; amount: number }
  | { type: "mana"; amount: number };

// Efeito TEMPORÁRIO de um núcleo de chefão enquanto ele está ativo (ver
// nucleo.ts) — diferente de ItemEffect (que é instantâneo, ao consumir).
// Cada tipo de núcleo tem UM efeito fixo, nunca escolhido pelo jogador.
export type NucleoTemporaryEffect =
  | { type: "healOverTime"; hpMaxPctPerSecond: number } // % da vida máxima por segundo (2 = 2%/s), ver combat/regeneration.ts
  | { type: "furia"; damageBonusPct: number; attackSpeedBonusPct: number };

// Configuração de um item que é um núcleo de chefão (v0.5). `raceId`
// aponta pra RACE_ATTRIBUTE_WEIGHTS (entities/enemies/raceConfigs.ts) —
// os 2 atributos primários com maior peso naquela raça são os que
// recebem o bônus permanente quando o núcleo quebra (ver nucleo.ts).
export type NucleoConfig = {
  raceId: string;
  totalChargeMs: number;
  temporaryEffect: NucleoTemporaryEffect;
};

// Item que ILUMINA enquanto está EQUIPADO (v0.6) — ex: lanterna, na mão
// esquerda (ver entities/items/equipment.ts → canEquipInSlot). Diferente
// de ItemEffect (instantâneo, ao consumir): esse efeito dura enquanto o
// item continuar equipado, sem gastar/consumir nada — a luz segue a
// posição do player a cada frame (ver ScreenGame/index.tsx). `radius` é
// o alcance em TILES.
export type ItemLightSource = {
  radius: number;
  // Item de luz que SE GASTA (v0.6, pedra luminosa): cada unidade da pilha
  // ilumina por este tempo (ms REAIS) enquanto está equipada na mão
  // esquerda E o mapa está escuro; juntar unidades soma o tempo (ver
  // stackMerge.ts). Sem isso a luz é permanente (lanterna).
  unitDurationMs?: number;
  // O que cada unidade vira quando esgota (ex: "pedra_sem_brilho").
  burnedItemId?: string;
};

export type ItemDefinition = {
  id: string;
  name: string;
  category: ItemCategory;
  weight: number; // peso por unidade — usado no cálculo de carga (entities/items/weight.ts)
  maxStack: number; // quantos cabem no mesmo slot (1 = não empilha)
  color: string; // cor de fallback do ícone — usada enquanto iconSrc não existe/não carregou
  iconSrc?: string; // caminho pra imagem do item (public/assets/items/...) — opcional, sem isso cai no placeholder de cor+letra
  description?: string;
  effect?: ItemEffect;
  // Categoria de arma (v0.6, parte 9) — só ferramenta/arma que ficam na
  // mão direita precisam disso (ver WeaponCategory acima).
  weaponCategory?: WeaponCategory;
  nucleo?: NucleoConfig;
  lightSource?: ItemLightSource;
  // Livro de habilidade (v0.6) — id da habilidade que LER este item
  // descobre (botão "Ler" no inventário; o livro é consumido). Ver
  // definitions/livros.ts e PlayerSkills.discovered.
  teachesSkillId?: string;
  // Elemento do EQUIPAMENTO (v0.6, parte 16) — ex: espada de fogo. Equipado, ele
  // entra em CONFLITO com o elemento oposto que o jogador usa (Fogo × Água, Terra
  // × Vento): a habilidade elementar causa 50% do dano e a tela avisa (ver
  // combat/elementCycle.ts). Só é a base do sistema: nenhum item tem elemento
  // ainda (os bônus de afinidade por item entram depois).
  element?: PrimaryElement;
  // ARMADURA (v0.6): peça de armadura. Só entra no slot da própria peça (armor1..4,
  // ver items/armor.ts), soma `defense` na defesa do player e é desenhada por cima
  // dele no mapa. Itens sem isto NÃO entram nos slots de armadura.
  armor?: ItemArmor;
};

export const INVENTORY_SIZE = 10;

// Um slot vazio é `null`. Um slot ocupado guarda o id da definição (não
// o objeto inteiro) + quantidade — mesmo princípio de Enemy.race guardar
// só o nome da raça e resolver a config via lookup (raceConfigs.ts).
//
// `charge` é OPCIONAL e só existe pra itens com `nucleo` definido —
// quanto de carga (ms) ainda resta naquela unidade específica. undefined
// = ainda intacto (cheio, nunca foi equipado). Diferente de quantity,
// charge pertence à INSTÂNCIA do item, não ao tipo — por isso núcleos
// nunca empilham de verdade (maxStack: 1 em todos, ver
// definitions/acessorios.ts) e o slot de equipar núcleo (ver
// equipmentTypes.ts) sempre TROCA em vez de somar quantidade.
export type InventorySlot = {
  itemId: string;
  quantity: number;
  charge?: number;
} | null;

export type Inventory = InventorySlot[];
