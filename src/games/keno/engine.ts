import { shuffle, seq, start, finish, type Engine } from "../../core/engine";
export const table = [
  [0],
  [0, 3],
  [0, 1, 10],
  [0, 0, 3, 35],
  [0, 0, 1, 5, 90],
  [0, 0, 1, 2, 12, 300],
  [0, 0, 0, 2, 8, 50, 700],
  [0, 0, 0, 1, 5, 25, 100, 1500],
  [0, 0, 0, 1, 3, 10, 50, 300, 2000],
  [0, 0, 0, 0, 2, 8, 30, 100, 800, 4000],
  [0, 0, 0, 0, 2, 5, 15, 60, 300, 1500, 8000],
];
export const run: Engine = (s, _, b) => {
  start(s, b);
  s.draw = shuffle(seq(80, 1)).slice(0, 20);
  const hits = s.draw.filter((n) => s.picks.includes(n)).length;
  finish(s, b * table[s.picks.length][hits], hits + " aciertos", 4000);
};
