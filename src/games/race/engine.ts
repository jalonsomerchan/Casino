import {
  seq,
  shuffle,
  rand,
  start,
  finish,
  type Engine,
} from "../../core/engine";
export const horses = [
  "Rayo · veloz",
  "Canela · ágil",
  "Niebla · tenaz",
  "Duque · fuerte",
  "Brisa · ligera",
  "Sol · audaz",
];
export const colors = [
  "#ff5050",
  "#41d0ff",
  "#ffe05a",
  "#c787ff",
  "#4cffaa",
  "#ff9e45",
];
export const run: Engine = (s, _, b) => {
  start(s, b);
  s.draw = shuffle(seq(6));
  s.pile = seq(6).map(() => rand(628) / 100);
  finish(s, s.choice === s.draw[0] ? 5 * b : 0, horses[s.draw[0]], 7800);
};
