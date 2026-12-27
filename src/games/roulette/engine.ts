import { seq, rand, start, finish, type Engine } from "../../core/engine";
export const order = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24,
  16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
];
export const red = (n: number) => order.indexOf(n) % 2 === 1;
export const bets = [
  ...seq(37).map(String),
  "Rojo",
  "Negro",
  "Par",
  "Impar",
  "1–18",
  "19–36",
  "1–12",
  "13–24",
  "25–36",
  "Col. 1",
  "Col. 2",
  "Col. 3",
];
export function payout(i: number, n: number) {
  if (i <= 36) return i === n ? 36 : 0;
  if (!n) return 0;
  if (i < 43)
    return [red(n), !red(n), !(n % 2), n % 2, n <= 18, n > 18][i - 37] ? 2 : 0;
  return (i < 46 ? Math.ceil(n / 12) === i - 42 : (n - 1) % 3 === i - 46)
    ? 3
    : 0;
}
export const run: Engine = (s, _, b) => {
  start(s, b * s.picks.length);
  const n = rand(37);
  s.draw = [n];
  finish(
    s,
    s.picks.reduce((v, i) => v + b * payout(i, n), 0),
    n + (n ? (red(n) ? " rojo" : " negro") : " verde"),
    4100,
  );
};
