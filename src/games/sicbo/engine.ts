import {
  rand,
  start,
  finish,
  sum,
  count,
  seq,
  type Engine,
} from "../../core/engine";
export const bets = [
  "Pequeño",
  "Grande",
  "Triple libre",
  ...seq(14, 4).map((n) => "Σ " + n),
  ...seq(6, 1).map((n) => "Doble " + n),
  ...seq(6, 1).map((n) => "Triple " + n),
];
export const odds = [
  1,
  1,
  24,
  50,
  18,
  14,
  12,
  8,
  6,
  6,
  6,
  6,
  8,
  12,
  14,
  18,
  50,
  ...seq(6).map(() => 10),
  ...seq(6).map(() => 150),
];
export function hit(i: number, d: number[]) {
  const n = sum(d),
    t = new Set(d).size === 1;
  return i < 2
    ? !t && (i === 0 ? n <= 10 : n >= 11)
    : i === 2
      ? t
      : i < 17
        ? n === i + 1
        : i < 23
          ? count(d, i - 16) >= 2
          : t && d[0] === i - 22;
}
export const run: Engine = (s, _, b) => {
  start(s, b);
  s.draw = seq(3).map(() => rand(6) + 1);
  finish(
    s,
    hit(s.choice, s.draw) ? b * (1 + odds[s.choice]) : 0,
    "Total · " + sum(s.draw),
    1200,
  );
};
