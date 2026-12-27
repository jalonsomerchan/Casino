import { deck, start, finish, rank, type Engine } from "../../core/engine";
export const run: Engine = (s, a, b) => {
  if (a === "new") {
    s.pile = deck();
    s.cards = [s.pile.pop()!];
    s.msg = "";
    s.streak = 0;
    return;
  }
  start(s, b);
  const c = s.pile.pop()!,
    diff = rank(c) - rank(s.cards.at(-1)!);
  s.cards.push(c);
  const ok = a === "up" ? diff > 0 : diff < 0;
  s.streak = ok ? s.streak + 1 : diff ? 0 : s.streak;
  finish(
    s,
    ok ? 2 * b : diff ? 0 : b,
    diff ? (ok ? "Acierto" : "Fallo") : "Empate",
  );
};
