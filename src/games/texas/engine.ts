import {
  deck,
  start,
  finish,
  sum,
  seq,
  rand,
  type State,
  type Player,
  type Engine,
  rank,
} from "../../core/engine";
import { best, labels } from "../../core/poker";
export function pots(players: Player[], scores: number[]) {
  const wins = players.map(() => 0);
  let prev = 0;
  for (const level of [...new Set(players.map((p) => p.paid))].sort(
    (a, b) => a - b,
  )) {
    const ids = seq(players.length).filter((i) => players[i].paid >= level);
    const amount = (level - prev) * ids.length;
    prev = level;
    const eligible = ids.filter((i) => !players[i].fold);
    const top = Math.max(...eligible.map((i) => scores[i]));
    const winners = eligible.filter((i) => scores[i] === top);
    winners.forEach(
      (i, j) =>
        (wins[i] +=
          Math.floor(amount / winners.length) +
          Number(j < amount % winners.length)),
    );
  }
  return wins;
}
export function bot(
  cards: number[],
  board: number[],
  call: number,
  unit: number,
  level: number,
) {
  const r = cards.map(rank);
  const strength = board.length
    ? Math.floor(best([...cards, ...board]) / 15 ** 5)
    : r[0] === r[1]
      ? 2
      : Math.min(...r) > 9
        ? 1
        : 0;
  const roll = rand(100);
  return roll < 5 + level * 3 + strength * 12
    ? "raise"
    : call &&
        roll > 85 + strength * 10 - Math.min(60, (call / unit) * level * 3)
      ? "fold"
      : "call";
}
export const run: Engine = (s, a, b, balance) => {
  const initial = a === "deal";
  if (initial) {
    start(s, 0);
    s.bet = b;
    s.pile = deck();
    s.cards = [];
    s.street = 0;
    s.high = s.raise = b;
    s.players = seq(s.choice + 3).map((i) => ({
      name: ["Tú", "Leo", "Eva", "Max", "Luz", "Sol"][i],
      left: i ? b * (10 + rand(41)) : Math.min(Math.floor(balance), 50 * b),
      cards: s.pile.splice(0, 2),
      fold: false,
      paid: 0,
      acted: false,
    }));
    s.dealer = (s.dealer + 1) % s.players.length;
  }
  const ps = s.players,
    n = ps.length;
  function put(i: number, v: number) {
    const p = ps[i],
      amt = Math.min(p.left, v);
    p.left -= amt;
    p.paid += amt;
    if (!i) s.cost += amt;
  }
  if (initial) {
    put((s.dealer + 1) % n, Math.max(1, Math.floor(b / 2)));
    put((s.dealer + 2) % n, b);
    s.turn = (s.dealer + 2) % n;
  }
  function act(i: number, key: string) {
    const p = ps[i];
    if (key === "fold") p.fold = true;
    else {
      const old = s.high;
      put(
        i,
        old - p.paid + (key === "all" ? p.left : key === "raise" ? s.raise : 0),
      );
      if (p.paid > old) {
        if (p.paid - old >= s.raise) {
          s.raise = p.paid - old;
          ps.forEach((x) => (x.acted = false));
        }
        s.high = p.paid;
      }
    }
    p.acted = true;
  }
  if (!initial) act(0, a);
  for (;;) {
    const live = ps.filter((p) => !p.fold),
      able = live.filter((p) => p.left);
    if (live.length > 1) {
      const next = seq(n, 1)
        .map((j) => (s.turn + j) % n)
        .find((i) => {
          const p = ps[i];
          return (
            !p.fold &&
            p.left &&
            (p.paid < s.high || (!p.acted && able.length > 1))
          );
        });
      if (next !== undefined) {
        s.turn = next;
        if (!next) return;
        const p = ps[next];
        const move = bot(
          p.cards,
          s.cards,
          s.high - p.paid,
          s.bet,
          s.option + 1,
        );
        act(
          next,
          move === "raise" && (p.acted || able.length < 2) ? "call" : move,
        );
        continue;
      }
      if (s.street < 3) {
        s.cards.push(...s.pile.splice(0, s.street === 0 ? 3 : 1));
        s.street++;
        s.turn = s.dealer;
        s.raise = s.bet;
        ps.forEach((p) => (p.acted = false));
        continue;
      }
    }
    const scores = ps.map((p) =>
      s.cards.length === 5 ? best([...s.cards, ...p.cards]) : 0,
    );
    const w = pots(ps, scores);
    finish(
      s,
      w[0],
      ps
        .filter((_, i) => w[i] > 0)
        .map((p) => p.name)
        .join(" · ") +
        (live.length > 1
          ? " · " +
            labels[
              Math.floor(
                Math.max(...scores.filter((_, i) => !ps[i].fold)) / 15 ** 5,
              )
            ]
          : " por retirada"),
      1500,
    );
    return;
  }
};
export const pot = (s: State) => sum(s.players.map((p) => p.paid));
