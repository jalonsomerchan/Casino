import { seq, rand, start, finish, sum, type Engine } from "../../core/engine";
export const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 4, 8],
    [6, 4, 2],
  ],
  prizes = [2, 3, 5, 7, 10, 15];
export const wins = (a: number[]) =>
  lines.filter((l) => a.length && l.every((i) => a[i] === a[l[0]]));
export const advancePrizes = [1, 1, 2, 2, 3, 5];
export function multiplier(grid: number[], table = advancePrizes) {
  return sum(wins(grid).map((line) => table[grid[line[0]]]));
}
export const run: Engine = (s, a, b) => {
  if (a === "spin" && !s.active) {
    start(s, b);
    s.draw = seq(9).map(() => rand(6));
    s.moved = -1;
    s.bestGrid = s.draw.slice();
    s.ms = 1800;
    if (s.option === 0) {
      s.nudges = 2;
      s.reserve = seq(6).map(() => rand(6));
      return;
    }
  } else if (s.active && s.nudges && /^move[012]$/.test(a)) {
    const i = +a[4];
    s.moved = i;
    s.draw[i + 6] = s.draw[i + 3];
    s.draw[i + 3] = s.draw[i];
    s.draw[i] = s.reserve[i];
    s.reserve[i] = s.reserve[i + 3];
    s.nudges--;
    s.ms = 320;
    if (multiplier(s.draw) >= multiplier(s.bestGrid))
      s.bestGrid = s.draw.slice();
    return;
  } else if (s.active && a === "collect") {
    s.draw = s.bestGrid.slice();
    s.moved = -2;
    s.nudges = 0;
  } else return;
  const n = wins(s.draw).length;
  finish(
    s,
    s.bet * multiplier(s.draw, s.option ? prizes : advancePrizes),
    n === 1 ? "1 línea premiada" : n + " líneas premiadas",
    s.option ? 1800 : 300,
  );
};
