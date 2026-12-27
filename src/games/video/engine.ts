import { deck, start, finish, toggle, type Engine } from "../../core/engine";
import { evaluate, labels } from "../../core/poker";
export const prizes = [0, 1, 2, 3, 4, 6, 9, 25, 50, 800];
export const run: Engine = (s, a, b) => {
  if (a === "deal") {
    start(s, b);
    s.pile = deck();
    s.cards = s.pile.splice(0, 5);
    s.picks = [];
  } else if (a === "draw") {
    s.cards = s.cards.map((c, i) => (s.picks.includes(i) ? c : s.pile.pop()!));
    const { type, pair } = evaluate(s.cards);
    finish(s, type === 1 && pair < 11 ? 0 : s.bet * prizes[type], labels[type]);
  } else toggle(s.picks, +a);
};
