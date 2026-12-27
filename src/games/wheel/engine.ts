import { rand, start, finish, type Engine } from "../../core/engine";
export const wheels = [
  [0, 1, 0, 2, 0, 1, 0, 5, 0, 1, 0, 2],
  [0, 2, 0, 1, 0, 8, 0, 1],
];
export const run: Engine = (s, _, b) => {
  start(s, b);
  const w = wheels[s.choice],
    i = rand(w.length);
  s.draw = [i];
  finish(s, w[i] * b, "×" + w[i], 4100);
};
