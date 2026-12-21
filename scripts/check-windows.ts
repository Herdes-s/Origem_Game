// Testes das regras das janelas (v0.7): tooltip padronizado, comparação de
// equipamento e destino automático de transferência (Shift+clique / pegar tudo).
import { buildItemTooltip, compareArmor } from "../src/entities/items/itemTooltip.ts";
import { findTransferSlot } from "../src/entities/items/inventory.ts";
import { getItemDefinition } from "../src/entities/items/itemRegistry.ts";
import type { Inventory } from "../src/entities/items/itemTypes.ts";

let failed = 0;
const ok = (c: boolean, m: string) => {
  if (!c) failed++;
  console.log(`  ${c ? "ok" : "x "} ${m}`);
};

console.log("tooltip padronizado");
const tip = buildItemTooltip("presa_de_lobo");
ok(!!tip && tip.name === "Presa de Lobo" && tip.type === "Ingrediente", "nome e tipo");
ok(tip?.value === "6 moedas (guilda)", "valor vem da lista de venda");
ok(tip?.sources.join() === "Lobo", "item mostra de qual animal vem (bestiário)");
ok(buildItemTooltip("nao_existe") === null, "item inexistente → null");

console.log("comparação de equipamento");
const peca = ["capacete_de_ferro", "peitoral_de_ferro", "calca_de_ferro", "botas_de_ferro"].map((id) => getItemDefinition(id)).filter(Boolean);
if (peca.length >= 1 && peca[0]?.armor) {
  const base = peca[0]!;
  const melhor = { ...base, armor: { ...base.armor!, defense: base.armor!.defense + 3 }, weight: base.weight + 1 };
  const d = compareArmor(melhor, base);
  ok(d.find((x) => x.label === "Defesa")?.better === true, "mais defesa = melhor (verde)");
  ok(d.find((x) => x.label === "Peso")?.better === false, "mais peso = pior (vermelho)");
  ok(compareArmor(base, undefined).length === 0, "sem equipado, sem comparação");
} else {
  console.log("  (sem peça de armadura 'ferro' no registro — comparação não testada)");
}

console.log("transferência automática");
const inv: Inventory = [null, { itemId: "pedra", quantity: 5 }, { itemId: "pedra", quantity: 30 }, null];
ok(findTransferSlot(inv, "pedra") === 1, "empilha no slot do mesmo item com espaço");
ok(findTransferSlot(inv, "madeira") === 0, "item novo vai pro 1º slot vazio");
const cheio: Inventory = [{ itemId: "pedra", quantity: 30 }, { itemId: "madeira", quantity: 1 }];
ok(findTransferSlot(cheio, "pedra") === null, "sem espaço → null");

if (failed) {
  console.error(`\n${failed} falha(s) nas janelas`);
  process.exit(1);
}
console.log("\njanelas ok");
