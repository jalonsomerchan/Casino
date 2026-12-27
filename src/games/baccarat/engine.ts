import { deck, rank, start, finish, sum, type Engine } from "../../core/engine";
const val = (c: number) =>
  rank(c) === 14 ? 1 : (rank(c) % 10) * (rank(c) < 10 ? 1 : 0);
export const total = (a: number[]) => sum(a.map(val)) % 10;
export const third = (d: number, t: number) =>
  d <= 2 ||
  (d === 3 && t !== 8) ||
  (d === 4 && t >= 2 && t <= 7) ||
  (d === 5 && t >= 4 && t <= 7) ||
  (d === 6 && (t === 6 || t === 7));
export const names = ["Jugador", "Banca", "Empate"];
export const run: Engine = (s, _, b) => {
  start(s, b);
  const p = deck(),
    h = (s.cards = p.splice(0, 2)),
    d = (s.house = p.splice(0, 2));
  if (Math.max(total(h), total(d)) < 8) {
    if (total(h) <= 5) h.push(p.pop()!);
    if (h.length === 3 ? third(total(d), val(h[2])) : total(d) <= 5)
      d.push(p.pop()!);
  }
  const i = total(h) > total(d) ? 0 : total(h) < total(d) ? 1 : 2;
  finish(
    s,
    s.choice === i ? b * [2, 1.95, 9][i] : i === 2 ? b : 0,
    names[i],
    1500,
  );
};
