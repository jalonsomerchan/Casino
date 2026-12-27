import {
  deck,
  rank,
  start,
  pay,
  finish,
  sum,
  type Engine,
} from "../../core/engine";
export function score(cards: number[]) {
  const low = sum(
    cards.map((c) => (rank(c) === 14 ? 1 : Math.min(rank(c), 10))),
  );
  const soft = low <= 11 && cards.some((c) => rank(c) === 14);
  return { soft, total: low + (soft ? 10 : 0) };
}
export const run: Engine = (s, a, b) => {
  if (a === "deal") {
    start(s, b);
    s.pile = deck();
    s.house = s.pile.splice(0, 2);
    s.hands = [s.pile.splice(0, 2)];
    s.turn = 0;
    s.stakes = [b];
    const bj = score(s.hands[0]).total === 21,
      d = score(s.house).total === 21;
    if (bj || d)
      finish(
        s,
        bj ? (d ? b : b * 2.5) : 0,
        bj ? (d ? "Empate" : "Blackjack") : "Blackjack de la casa",
      );
    return;
  }
  const h = s.hands[s.turn],
    stake = s.stakes[s.turn];
  if (a === "split") {
    pay(s, stake);
    s.hands.push([h.pop()!, s.pile.pop()!]);
    h.push(s.pile.pop()!);
    s.stakes.push(stake);
    if (rank(h[0]) === 14) s.turn = 2;
  } else {
    if (a === "double") {
      pay(s, stake);
      s.stakes[s.turn] *= 2;
    }
    if (a !== "stand") h.push(s.pile.pop()!);
    if (a !== "hit" || score(h).total >= 21) s.turn++;
  }
  while (s.hands[s.turn] && score(s.hands[s.turn]).total === 21) s.turn++;
  if (s.turn < s.hands.length) return;
  let d = score(s.house);
  while (d.total < 17 || (s.option && d.total === 17 && d.soft)) {
    s.house.push(s.pile.pop()!);
    d = score(s.house);
  }
  finish(
    s,
    sum(
      s.hands.map((hand, i) => {
        const v = score(hand).total;
        return (
          s.stakes[i] *
          (v > 21 ? 0 : d.total > 21 || v > d.total ? 2 : v === d.total ? 1 : 0)
        );
      }),
    ),
    "Crupier · " + d.total,
  );
};
