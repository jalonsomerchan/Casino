import { it, expect } from "vitest";
import {
  seq,
  fresh,
  sum,
  shuffle,
  deck,
  type Player,
} from "../src/core/engine";
import { blank, transact } from "../src/core/store";
import { score, run as bj } from "../src/games/blackjack/engine";
import { resolve } from "../src/games/craps/engine";
import { hit } from "../src/games/sicbo/engine";
import { third, total } from "../src/games/baccarat/engine";
import { pots, run as texas } from "../src/games/texas/engine";
import { best, evaluate } from "../src/core/poker";
import { order, payout } from "../src/games/roulette/engine";
import { ticket } from "../src/games/bingo/engine";
import { wins, prizes } from "../src/games/slots/engine";
import { run as video } from "../src/games/video/engine";
import { run as keno } from "../src/games/keno/engine";
it("baraja, ases flexibles y doble", () => {
  expect(new Set(deck()).size).toBe(52);
  expect(score([12, 25, 7])).toEqual({ soft: true, total: 21 });
  expect(score([12, 25, 7, 8]).total).toBe(21);
  const s = {
    ...fresh(),
    active: true,
    bet: 5,
    cost: 5,
    hands: [[3, 4]],
    stakes: [5],
    house: [8, 7],
    pile: [11],
  };
  bj(s, "double", 5, 50);
  expect([s.cost, s.win]).toEqual([10, 20]);
});
it("clasifica las 2.598.960 manos de cinco cartas", () => {
  const counts = seq(10).fill(0);
  for (let a = 0; a < 48; a++)
    for (let b = a + 1; b < 49; b++)
      for (let c = b + 1; c < 50; c++)
        for (let d = c + 1; d < 51; d++)
          for (let e = d + 1; e < 52; e++)
            counts[evaluate([a, b, c, d, e]).type]++;
  expect(counts).toEqual([
    1302540, 1098240, 123552, 54912, 10200, 5108, 3744, 624, 36, 4,
  ]);
  expect(best([12, 0, 1, 2, 3, 17, 18])).toBeLessThan(
    best([0, 1, 2, 3, 4, 19, 20]),
  );
}, 30000);
it("botes secundarios, empates y fichas de jugadores retirados", () => {
  const p = [10, 20, 20, 25].map((paid, i) => ({
    paid,
    fold: i === 2,
  })) as Player[];
  expect(pots(p, [8, 5, 9, 5])).toEqual([40, 15, 0, 20]);
});
it("Texas termina con 2 a 5 rivales y conserva la cartera", () => {
  for (let i = 0; i < 80; i++) {
    const s = fresh();
    s.choice = i % 4;
    texas(s, "deal", 10, 500);
    for (let j = 0; s.active && j < 100; j++)
      texas(s, j === 0 && i % 2 ? "all" : "call", 10, 500);
    expect(s.active).toBe(false);
    expect(s.cost).toBe(s.players[0].paid);
    expect(s.win).toBeLessThanOrEqual(sum(s.players.map((p) => p.paid)));
  }
});
it("ruleta: todas las apuestas retornan 36 unidades entre 37 resultados", () => {
  expect([...order].sort((a, b) => a - b)).toEqual(seq(37));
  for (const i of seq(49)) expect(sum(order.map((n) => payout(i, n)))).toBe(36);
});
it("Sic Bo: 216 resultados, triples excluidos y dobles incluidos", () => {
  const rolls = seq(216).map((i) => [
    (i % 6) + 1,
    (Math.floor(i / 6) % 6) + 1,
    Math.floor(i / 36) + 1,
  ]);
  expect(
    [0, 1, 2, 17, 23].map((i) => rolls.filter((d) => hit(i, d)).length),
  ).toEqual([105, 105, 6, 16, 1]);
});
it("craps y tercera carta de banca", () => {
  expect([
    resolve(1, 12, 0),
    resolve(0, 7, 0),
    resolve(0, 6, 0),
    resolve(0, 7, 6),
    resolve(1, 7, 6),
  ]).toEqual([1, 2, -1, 0, 2]);
  expect([
    third(3, 8),
    third(4, 2),
    third(5, 3),
    third(6, 7),
    third(7, 7),
  ]).toEqual([false, true, false, true, false]);
  expect(total([12, 7, 10])).toBe(0);
});
it("cartones válidos y 20 bolas únicas", () => {
  for (let j = 0; j < 100; j++) {
    const t = ticket();
    expect(new Set(t.filter(Boolean)).size).toBe(15);
    for (const i of [0, 9, 18])
      expect(t.slice(i, i + 9).filter(Boolean)).toHaveLength(5);
    t.forEach((v, i) => {
      if (v) expect(Math.min(8, Math.floor(v / 10))).toBe(i % 9);
    });
  }
  const s = fresh();
  s.picks = shuffle(seq(80, 1)).slice(0, 8);
  keno(s, "spin", 10, 100);
  expect(new Set(s.draw).size).toBe(20);
});
it("líneas acumulables y probabilidad de premio por línea", () => {
  expect(wins(seq(9).fill(0))).toHaveLength(5);
  expect((sum(prizes) * 5) / 216).toBeCloseTo(0.9722222);
});
it("recupera partida y contabiliza una sola liquidación", () => {
  const d = blank();
  transact(d, 8, video, "deal");
  const copy = JSON.parse(JSON.stringify(d));
  expect(copy.balance).toBe(9990);
  transact(copy, 8, video, "2");
  expect(copy.balance).toBe(9990);
  transact(copy, 8, video, "draw");
  expect(copy.balance).toBe(9990 + copy.games[8].win);
  expect(copy.history).toHaveLength(1);
});
it("rechaza saldo insuficiente y evita duplicar el cobro inicial", () => {
  const d = blank();
  d.balance = 9;
  expect(() => transact(d, 8, video, "deal")).toThrow();
  expect(d.balance).toBe(9);
  expect(d.games[8]).toBeUndefined();
  d.balance = 10;
  transact(d, 8, video, "deal");
  const first = structuredClone(d);
  transact(d, 8, video, "deal");
  expect(d).toEqual(first);
  transact(d, 8, video, "draw");
  expect(d.ledger).toHaveLength(2);
  expect(sum(d.ledger.map((v) => v.delta))).toBe(d.balance - 10);
});
import { summary } from "../src/core/stats";
import { run as slots, multiplier } from "../src/games/slots/engine";
it("conserva el mejor tablero sin cobrar dos veces los avances", () => {
  const d = blank();
  transact(d, 2, slots, "spin");
  const s = d.games[2];
  s.draw = [1, 1, 2, 3, 4, 0, 5, 0, 4];
  s.bestGrid = s.draw.slice();
  s.reserve = [2, 2, 1, 0, 0, 3];
  transact(d, 2, slots, "move2");
  const copy = structuredClone(d);
  expect(multiplier(copy.games[2].draw)).toBe(1);
  transact(copy, 2, slots, "move2");
  expect(multiplier(copy.games[2].draw)).toBe(0);
  expect(copy.balance).toBe(9990);
  expect(copy.games[2].nudges).toBe(0);
  transact(copy, 2, slots, "collect");
  transact(copy, 2, slots, "collect");
  expect(copy.balance).toBe(10000);
  expect(copy.history).toHaveLength(1);
  expect(copy.ledger).toHaveLength(2);
});
it("separa pérdidas, retornos y recargas incluso con pagos fraccionarios", () => {
  const d = blank();
  d.history = [
    [0, 10, 5],
    [0, 10, 19.5],
    [1, 10, 0],
    [1, 1, 1],
    [-1, 500, 10000],
  ].map(([id, cost, win], at) => ({ id, cost, win, at, msg: "" }));
  const { all, games } = summary(d);
  expect(all).toMatchObject({
    bet: 31,
    returned: 25.5,
    net: -5.5,
    loss: 15,
    gain: 9.5,
    count: 4,
    wins: 1,
    losses: 2,
    ties: 1,
  });
  expect(games[1].net).toBe(-10);
  expect(summary(d, 2).all.bet).toBe(11);
});
