// Classe (v0.6, esqueleto) — por enquanto só nome/descrição pra existir
// de verdade na ficha (troca "Sem classe" fixo por uma classe real). Os
// campos que vão limitar/abrir habilidade, dar bônus de atributo, etc.
// entram nas próximas partes, quando o motor de habilidade existir de
// verdade — não faz sentido inventar o formato deles agora sem nada
// ainda pra usar.
export type ClassDefinition = {
  id: string;
  name: string;
  description: string;
};
