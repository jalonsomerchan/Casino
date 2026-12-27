import { titles, type Data } from "./store";
type Rows = Data["history"];
export function totals(rows: Rows) {
  let cost = 0,
    returned = 0,
    loss = 0,
    gain = 0,
    wins = 0,
    losses = 0,
    best = 0,
    worst = 0,
    count = 0;
  for (const row of rows) {
    if (!titles[row.id]) continue;
    const bet = Math.round(row.cost * 100),
      payment = Math.round(row.win * 100),
      net = payment - bet;
    cost += bet;
    returned += payment;
    count++;
    if (net > 0) {
      wins++;
      gain += net;
      best = Math.max(best, net);
    }
    if (net < 0) {
      losses++;
      loss -= net;
      worst = Math.max(worst, -net);
    }
  }
  return {
    count,
    wins,
    losses,
    ties: count - wins - losses,
    bet: cost / 100,
    returned: returned / 100,
    net: (returned - cost) / 100,
    loss: loss / 100,
    gain: gain / 100,
    best: best / 100,
    worst: worst / 100,
    rate: count ? (100 * wins) / count : 0,
    rtp: cost ? (100 * returned) / cost : 0,
  };
}
export function summary(data: Data, since = 0) {
  const rows = data.history.filter((h) => h.at >= since && titles[h.id]);
  const games = titles.map((title, id) => ({
    title,
    id,
    ...totals(rows.filter((h) => h.id === id)),
  }));
  return {
    all: totals(rows),
    games,
    pending: Object.values(data.games).reduce(
      (a, s) => a + (s.active ? s.cost : 0),
      0,
    ),
  };
}
