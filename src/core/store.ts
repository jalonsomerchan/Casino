import { fresh, type State, type Engine } from "./engine";
export const titles = [
  "Blackjack",
  "Ruleta europea",
  "Tragaperras",
  "Texas Hold’em",
  "Craps",
  "Baccarat",
  "Bingo",
  "Carreras de caballos",
  "Video póker",
  "Keno",
  "Sic Bo",
  "Mayor o menor",
  "Rueda de premios",
];
export const ids = [
  "blackjack",
  "roulette",
  "slots",
  "texas",
  "craps",
  "baccarat",
  "bingo",
  "race",
  "video",
  "keno",
  "sicbo",
  "hilo",
  "wheel",
];
export const groups = [1, 2, 3, 1, 2, 1, 4, 4, 3, 4, 2, 1, 4];
export const fmt = (n: number) =>
  n.toLocaleString("es-ES", {
    maximumFractionDigits: 2,
    useGrouping: "always",
  });
type Log = {
  theme?: number;
  id: number;
  at: number;
  cost: number;
  win: number;
  msg: string;
};
export function blank() {
  return {
    rev: 0,
    balance: 10000,
    initial: 10000,
    volume: 0,
    speed: 1,
    vibrate: false,
    chip: 10,
    games: {} as Record<number, State>,
    history: [] as Log[],
    ledger: [] as { key: string; delta: number }[],
    seconds: titles.map(() => 0),
  };
}
export type Data = ReturnType<typeof blank>;
const key = "alon-v1";
export function read(): Data {
  return { ...blank(), ...JSON.parse(localStorage.getItem(key) || "null") };
}
export function save(d: Data) {
  if (read().rev !== d.rev)
    throw Error("Datos actualizados en otra pestaña. Repite la acción.");
  d.rev++;
  localStorage.setItem(key, JSON.stringify(d));
}
export function transact(d: Data, id: number, run: Engine, a: string) {
  const s = structuredClone(d.games[id] ?? fresh()),
    old = s.active ? s.cost : 0,
    round = s.round,
    was = s.active;
  s.ms = 0;
  if (was && (a.startsWith("choose") || a.startsWith("opt") || a === "deal"))
    return;
  if (a.startsWith("choose")) {
    s.choice = +a.slice(6);
    s.draw = [];
    s.msg = "";
    s.point = 0;
    d.games[id] = s;
    return;
  }
  if (a.startsWith("opt")) {
    s.option = +a.slice(3);
    d.games[id] = s;
    return;
  }
  run(s, a, d.chip, d.balance);
  if (!was && round === s.round) {
    d.games[id] = s;
    return;
  }
  const charge = s.cost - old;
  if (charge > d.balance && (s.active || s.msg))
    throw Error("Fichas insuficientes. Pulsa + para recargar gratis.");
  d.games[id] = s;
  if (s.active || s.msg) {
    const key =
      id + "-" + s.round + "-" + s.cost + "-" + (s.active ? "stake" : "close");
    if (!s.active || charge) {
      if (d.ledger.some((entry) => entry.key === key))
        throw Error("Movimiento ya contabilizado");
      d.ledger.push({ key, delta: (s.active ? 0 : s.win) - charge });
    }
    d.balance = Math.round((d.balance - charge) * 100) / 100;
    if (!s.active) {
      d.balance = Math.round((d.balance + s.win) * 100) / 100;
      d.history.unshift({
        id,
        at: Date.now(),
        cost: s.cost,
        win: s.win,
        msg: s.msg,
        theme: id === 2 ? s.choice : undefined,
      });
    }
  }
}
