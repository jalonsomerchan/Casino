import { seq, shuffle, start, finish, type Engine } from "../../core/engine";
export function ticket() {
  const cols = shuffle(seq(9)),
    a = seq(27).fill(0);
  for (let row = 0; row < 3; row++) {
    const mandatory = cols.slice(row * 3, row * 3 + 3);
    for (const i of [
      ...mandatory,
      ...shuffle(cols.filter((c) => !mandatory.includes(c))).slice(0, 2),
    ])
      a[row * 9 + i] = 1;
  }
  for (let i = 0; i < 9; i++) {
    const numbers = shuffle(seq(i === 8 ? 11 : i ? 10 : 9, i ? 10 * i : 1))
      .slice(0, a[i] + a[i + 9] + a[i + 18])
      .sort((x, y) => x - y);
    for (let j = i; j < 27; j += 9) if (a[j]) a[j] = numbers.shift()!;
  }
  return a;
}
export const run: Engine = (s, a, b) => {
  if (a === "deal") {
    start(s, b * (1 + s.option));
    s.tickets = seq(1 + s.option).map(ticket);
    s.turn = 0;
    s.marks = [];
    s.draw = [];
    s.pile = shuffle(seq(90, 1));
    s.line = false;
    return;
  }
  if (a === "batch" && s.choice) {
    for (let i = 0; i < 10 && s.active && s.pile.length; i++)
      run(s, "ball", b, 0);
    return;
  }
  if (a === "ball" && s.pile.length) {
    s.draw.push(s.pile.pop()!);
    s.ms = 400;
  }
  if (a === "auto") s.choice = 1 - s.choice;
  if (s.choice) s.marks = s.draw.slice();
  else if (s.draw.includes(+a) && !s.marks.includes(+a)) s.marks.push(+a);
  const marked = (v: number) => !v || s.marks.includes(v);
  if (
    s.draw.length <= 42 &&
    s.tickets.some((t) =>
      [0, 9, 18].some((i) => t.slice(i, i + 9).every(marked)),
    )
  )
    s.line = true;
  const bingo = s.tickets.some((t) => t.every(marked));
  if (bingo || a === "close" || (s.choice && s.draw.length === 90))
    finish(
      s,
      s.bet *
        ((s.line ? 1 : 0) +
          (bingo
            ? s.draw.length <= 75
              ? 5
              : s.draw.length <= 82
                ? 2
                : 0
            : 0)),
      bingo ? "¡Bingo!" : s.line ? "Línea" : "Fin del sorteo",
    );
};
