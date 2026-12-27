import { rank, seq, count } from "./engine";
export const labels = [
  "Carta alta",
  "Pareja",
  "Doble pareja",
  "Trío",
  "Escalera",
  "Color",
  "Full",
  "Póker",
  "Escalera de color",
  "Escalera real",
];
export function evaluate(cards: number[]) {
  const ranks = cards.map(rank);
  const r = ranks
    .slice()
    .sort((a, b) => count(ranks, b) - count(ranks, a) || b - a);
  const flush = cards.every(
    (c) => Math.floor(c / 13) === Math.floor(cards[0] / 13),
  );
  const unique = new Set(r).size;
  if (unique === 5 && r.join() === "14,5,4,3,2") r.push(r.shift()! - 13);
  const straight = unique === 5 && r[0] - r[4] === 4;
  const type =
    straight && flush
      ? r[0] === 14
        ? 9
        : 8
      : r[0] === r[3]
        ? 7
        : unique === 2
          ? 6
          : flush
            ? 5
            : straight
              ? 4
              : r[0] === r[2]
                ? 3
                : unique === 3
                  ? 2
                  : unique === 4
                    ? 1
                    : 0;
  return { type, value: r.reduce((v, n) => 15 * v + n, type), pair: r[0] };
}
export function best(cards: number[]): number {
  if (cards.length === 5) return evaluate(cards).value;
  return Math.max(
    ...seq(cards.length).map((i) => best(cards.filter((_, j) => i !== j))),
  );
}
