import { rand, start, finish, sum, type Engine } from "../../core/engine";
export const names = [
  "Pass Line",
  "Don’t Pass",
  "Campo",
  "Siete",
  "Craps",
  "11",
  "Place 4",
  "Place 5",
  "Place 6",
  "Place 8",
  "Place 9",
  "Place 10",
];
export function resolve(i: number, n: number, point: number) {
  if (i < 2) {
    if (!point && n === 12 && i === 1) return 1;
    const win = point ? n === point : n === 7 || n === 11,
      lose = point ? n === 7 : [2, 3, 12].includes(n);
    return win || lose ? (win === (i === 0) ? 2 : 0) : -1;
  }
  if (i < 6)
    return [
      [2, 12].includes(n) ? 3 : [3, 4, 9, 10, 11].includes(n) ? 2 : 0,
      n === 7 ? 5 : 0,
      [2, 3, 12].includes(n) ? 8 : 0,
      n === 11 ? 16 : 0,
    ][i - 2];
  return n === 7
    ? 0
    : n === [4, 5, 6, 8, 9, 10][i - 6]
      ? 1 + [9 / 5, 7 / 5, 7 / 6, 7 / 6, 7 / 5, 9 / 5][i - 6]
      : -1;
}
export const run: Engine = (s, _, b) => {
  if (!s.active) {
    start(s, b);
    s.point = 0;
  }
  s.draw = [1 + rand(6), 1 + rand(6)];
  const n = sum(s.draw),
    v = resolve(s.choice, n, s.point);
  if (v < 0) {
    if (s.choice < 2) s.point = n;
    s.msg = "Tirada · " + n;
    s.ms = 900;
  } else finish(s, s.bet * v, "Total · " + n, 900);
};
