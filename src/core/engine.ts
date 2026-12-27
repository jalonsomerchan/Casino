export const seq = (n: number, start = 0) =>
  Array.from({ length: n }, (_, i) => i + start);
export function rand(n: number) {
  if (n < 1) throw Error("Rango vacío");
  const a = new Uint32Array(1);
  do crypto.getRandomValues(a);
  while (a[0] >= 2 ** 32 - (2 ** 32 % n));
  return a[0] % n;
}
export function shuffle<T>(list: T[]) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const deck = () => shuffle(seq(52)),
  rank = (c: number) => (c % 13) + 2;
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export type Player = {
  name: string;
  cards: number[];
  paid: number;
  left: number;
  fold: boolean;
  acted: boolean;
};
export function fresh() {
  return {
    active: false,
    cost: 0,
    win: 0,
    msg: "",
    ms: 0,
    round: 0,
    turn: 0,
    nudges: 0,
    moved: -1,
    reserve: [] as number[],
    bestGrid: [] as number[],
    choice: 0,
    option: 0,
    bet: 0,
    cards: [] as number[],
    house: [] as number[],
    pile: [] as number[],
    hands: [] as number[][],
    stakes: [] as number[],
    picks: [] as number[],
    draw: [] as number[],
    marks: [] as number[],
    tickets: [] as number[][],
    point: 0,
    streak: 0,
    line: false,
    players: [] as Player[],
    dealer: 0,
    street: 0,
    high: 0,
    raise: 0,
  };
}
export type State = ReturnType<typeof fresh>;
export type Engine = (s: State, a: string, b: number, balance: number) => void;
export function pay(s: State, b: number) {
  s.active = true;
  s.cost += b;
  s.bet = b;
}
export function finish(s: State, w: number, msg: string, ms = 850) {
  Object.assign(s, { active: false, win: Math.round(w * 100) / 100, msg, ms });
}
export function start(s: State, b: number) {
  s.round++;
  Object.assign(s, { win: 0, cost: 0, msg: "", ms: 550 });
  pay(s, b);
}
export const count = (a: number[], v: number) =>
  a.filter((x) => x === v).length;
export function toggle(a: number[], n: number, max = Infinity) {
  if (a.includes(n)) a.splice(a.indexOf(n), 1);
  else if (a.length < max) a.push(n);
}
