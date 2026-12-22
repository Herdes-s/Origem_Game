// Comerciante da fazenda (v0.7): compra o excedente da colheita e vende
// frutos para plantio. Preços são placeholders (ajustar jogando).
export const FARM_BUYS: Record<string, number> = {
  erva: 2,
  maca: 3,
  morango: 3,
  abobora: 6,
  fruto_solar: 40,
};

export const FARM_SELLS: { itemId: string; price: number }[] = [
  { itemId: "erva", price: 3 },
  { itemId: "morango", price: 4 },
  { itemId: "maca", price: 4 },
  { itemId: "abobora", price: 7 },
];
