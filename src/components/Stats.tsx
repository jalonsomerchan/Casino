import { useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Coins,
  Wallet,
  ChevronDown,
} from "lucide-react";
import { type Data, fmt } from "../core/store";
import { summary, totals } from "../core/stats";
import { machines } from "../themes/machines";
const plural = (v: number, word: string) =>
  v + " " + word + (v === 1 ? "" : "s");
const signed = (v: number) => (v > 0 ? "+" : "") + fmt(v);
const duration = (seconds: number) =>
  seconds < 60
    ? seconds + " s"
    : Math.floor(seconds / 60) + " min " + (seconds % 60) + " s";
const metrics = ["net", "loss", "bet", "gain", "count"] as const;
const labels = ["Balance", "Pérdidas", "Apostado", "Ganancias", "Partidas"];
function Figures({ t }: { t: ReturnType<typeof totals> }) {
  return (
    <div className="figures">
      {[
        ["Apostado", fmt(t.bet)],
        ["Cobrado", fmt(t.returned)],
        ["Ganancias", fmt(t.gain)],
        ["Pérdidas", fmt(t.loss)],
        ["Victorias", t.wins],
        ["Derrotas", t.losses],
        ["Empates", t.ties],
        ["% victorias", fmt(t.rate) + " %"],
        ["Mejor ronda", signed(t.best)],
        ["Peor ronda", signed(-t.worst)],
        ["Apuesta media", fmt(t.bet / (t.count || 1))],
        ["Retorno", t.bet ? fmt(t.rtp) + " %" : "—"],
      ].map(([label, v]) => (
        <span key={label}>
          {label}
          <b>{v}</b>
        </span>
      ))}
    </div>
  );
}
export function Stats({ data }: { data: Data }) {
  const [metric, index] = useState(0),
    [period, change] = useState(0);
  const [today] = useState(() => Date.now());
  const date = new Date(today);
  date.setHours(0, 0, 0, 0);
  const since = period
    ? date.setDate(date.getDate() - [0, 0, 6, 29][period])
    : 0;
  const { all, games, pending } = summary(data, since);
  const key = metrics[metric];
  const sorted = games.sort(
    (a, b) =>
      Number(!!b.count) - Number(!!a.count) ||
      (metric === 0 ? a.net - b.net : b[key] - a[key]),
  );
  const max = Math.max(1, ...sorted.map((g) => Math.abs(g[key])));
  const min = Math.min(...games.map((g) => g.net));
  const worst = games.filter((g) => g.net === min).map((g) => g.title);
  return (
    <div className="stats">
      <div className="statFilters">
        {["Todo", "Hoy", "7 días", "30 días"].map((l, i) => (
          <button
            key={l}
            className={period === i ? "selected" : ""}
            onClick={() => change(i)}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="summary">
        {[
          { label: "Fichas apostadas", v: fmt(all.bet), Icon: Coins },
          { label: "Balance neto", v: signed(all.net), Icon: Wallet },
          { label: "Fichas perdidas", v: fmt(all.loss), Icon: ArrowDownRight },
          { label: "Fichas ganadas", v: fmt(all.gain), Icon: ArrowUpRight },
        ].map(({ label, v, Icon }) => (
          <div key={label}>
            <Icon size={18} />
            {label}
            <b>{v}</b>
          </div>
        ))}
      </div>
      <p className="worst">
        {!all.count ? (
          "Todavía no hay rondas cerradas en este periodo."
        ) : min < 0 ? (
          <>
            Mayor pérdida neta · <b>{worst.join(", ")}</b> {signed(min)}{" "}
            {worst.length > 1 ? "por juego" : ""}
          </>
        ) : (
          "Ningún juego tiene balance negativo en este periodo."
        )}
      </p>
      <details>
        <summary>
          {plural(all.count, "partida")} · {fmt(all.returned)} fichas cobradas ·
          Ver detalle
        </summary>
        <Figures t={all} />
      </details>
      <p>
        Las pérdidas suman lo perdido en las rondas con saldo negativo. El
        balance resta lo apostado a lo cobrado. Solo cuentan partidas cerradas,
        sin recargas.
        {pending > 0 && " En juego ahora: " + fmt(pending) + " fichas."}
      </p>
      <h3>Por juego</h3>
      <div className="statFilters">
        {labels.map((l, i) => (
          <button
            key={l}
            className={metric === i ? "selected" : ""}
            onClick={() => index(i)}
          >
            {l}
          </button>
        ))}
      </div>
      {sorted.map((g) => (
        <details key={g.id} className="gameStats">
          <summary>
            <div
              className="thumb"
              style={{
                backgroundPosition:
                  ((g.id % 4) * 100) / 3 +
                  "% " +
                  (Math.floor(g.id / 4) * 100) / 3 +
                  "%",
              }}
            />
            <div className="trackStat">
              <div>
                {g.title}
                <b>{metric ? fmt(g[key]) : signed(g.net)}</b>
              </div>
              <div className="meter">
                <div
                  style={{
                    width: (100 * Math.abs(g[key])) / max + "%",
                    background:
                      metric === 1 || (!metric && g.net < 0)
                        ? "#ff957e"
                        : metric === 3 || (!metric && g.net > 0)
                          ? "#6ee7b5"
                          : "#eec573",
                  }}
                />
              </div>
              <small>
                {plural(g.count, "partida")} · {plural(g.wins, "victoria")} ·{" "}
                {plural(g.losses, "derrota")}
              </small>
            </div>
            <ChevronDown size={16} />
          </summary>
          <Figures t={g} />
          <p>
            Balance {signed(g.net)} fichas · Tiempo histórico{" "}
            {duration(data.seconds[g.id])}
          </p>
          {g.id === 2 &&
            machines.map(([name], i) => {
              const t = totals(
                data.history.filter(
                  (h) => h.at >= since && h.id === 2 && h.theme === i,
                ),
              );
              return t.count ? (
                <p key={i}>
                  {name} · {plural(t.count, "partida")} · {signed(t.net)} fichas
                </p>
              ) : null;
            })}
        </details>
      ))}
    </div>
  );
}
