import { track, analyticsNotice } from "./analytics";
import {
  lazy,
  Suspense,
  useState,
  useEffect,
  useRef,
  type ComponentType,
} from "react";
import { motion } from "motion/react";
import {
  CircleHelp,
  ChartNoAxesColumn,
  Settings,
  Plus,
  Clock3,
  LayoutGrid,
  Spade,
  Dices,
  Cherry,
  Trophy,
  Shuffle,
  ChevronRight,
  ArrowLeft,
  X,
  House,
  Volume2,
  VolumeX,
  Coins,
} from "lucide-react";
import {
  ids,
  titles,
  groups,
  fmt,
  read,
  save,
  transact,
  blank,
  type Data,
} from "./core/store";
import { fresh, rand, type Engine } from "./core/engine";
import type { Props } from "./components/Table";
import { Stats } from "./components/Stats";
import "./App.css";
import "./mobile.css";
const files = import.meta.glob<{ default: ComponentType<Props> }>(
  "./games/*/index.tsx",
);
const games = ids.map((k) => lazy(files["./games/" + k + "/index.tsx"]));
const categories = ["Todos", "Cartas", "Mesas", "Máquinas", "Otros"];
const icons = [LayoutGrid, Spade, Dices, Cherry, Trophy];
let ctx: AudioContext | undefined;
function sound(vol: number, win = false) {
  if (!vol) return;
  ctx ??= new AudioContext();
  const osc = ctx.createOscillator(),
    gain = ctx.createGain(),
    now = ctx.currentTime;
  osc.frequency.value = win ? 520 : 980;
  osc.frequency.exponentialRampToValueAtTime(win ? 1040 : 190, now + 0.12);
  gain.gain.value = 0.12 * vol;
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(now + 0.23);
}
export default function App() {
  const [d, set] = useState(read),
    [id, open] = useState(-1),
    [cat, filter] = useState(0),
    [modal, show] = useState(""),
    [duration, time] = useState(0),
    [flash, setFlash] = useState(false),
    [error, warn] = useState("");
  const current = useRef(id);
  useEffect(() => {
    current.current = id;
  }, [id]);
  const s = d.games[id] ?? fresh(),
    Game = games[id],
    busy = duration > 0;
  function update(change: (v: Data) => void) {
    try {
      const copy = structuredClone(d);
      change(copy);
      save(copy);
      set(copy);
      warn("");
      return true;
    } catch (e) {
      set(read());
      warn(String(e));
      return false;
    }
  }
  function go(a: string, run: Engine) {
    if (busy || read().rev !== d.rev) {
      set(read());
      return;
    }
    let delay = 0;
    let started = false, completed = false;
    if (
      update((v) => {
        transact(v, id, run, a);
        delay = v.games[id].ms / v.speed;
        started = v.games[id].round > s.round;
        completed = v.history.length > d.history.length;
      })
    ) {
      const variant = ids[id];
      if (started) track('game_start', { variant, mode: 'normal' });
      if (completed) {
        track('game_end', { variant, mode: 'normal' });
        track('round_complete', { variant, mode: 'normal' });
      }
      setFlash(delay > 0);
      time(delay);
      sound(d.volume);
      if (d.vibrate) navigator.vibrate?.(16);
    }
  }
  function enter(n: number) {
    setFlash(false);
    open(n);
    time(0);
    warn("");
    show("");
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    if (!duration) return;
    const t = setTimeout(() => {
      time(0);
      if (!s.active && s.win > s.cost) sound(d.volume, true);
    }, duration);
    return () => clearTimeout(t);
  }, [duration, s.active, s.win, s.cost, d.volume]);
  useEffect(() => {
    const refresh = () => set(read());
    window.addEventListener("storage", refresh);
    const t = setInterval(() => {
      if (current.current >= 0 && !document.hidden) {
        const v = read();
        v.seconds[current.current] += 5;
        save(v);
        set(v);
      }
    }, 5000);
    return () => {
      clearInterval(t);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  useEffect(() => {
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register(import.meta.env.BASE_URL + "sw.js", { updateViaCache: "none" })
        .then((reg) => {
          const check = () => {
            reg.update().catch(() => {});
            if (reg.waiting && current.current < 0)
              reg.waiting.postMessage({ type: "SKIP_WAITING" });
          };
          check();
          setInterval(check, 60000);
          let controlled = !!navigator.serviceWorker.controller;
          navigator.serviceWorker.addEventListener("controllerchange", () => {
            if (controlled && current.current < 0) location.reload();
            controlled = true;
          });
        });
    }
  }, []);
  const nav = (
    <nav>
      {[House, ChartNoAxesColumn, Clock3].map((Icon, i) => (
        <button
          key={i}
          className={i === 0 && id < 0 ? "active" : ""}
          onClick={() =>
            i ? show(i === 1 ? "Estadísticas" : "Historial") : enter(-1)
          }
        >
          <Icon />
          {["Salón", "Estadísticas", "Historial"][i]}
        </button>
      ))}
    </nav>
  );
  return (
    <>
      <header>
        <div className="wrap">
          {id < 0 ? (
            <button className="brand" onClick={() => filter(0)}>
              <span>♠</span>Alon <em>Casino</em>
            </button>
          ) : (
            <button className="backBtn" onClick={() => enter(-1)}>
              <ArrowLeft />
              {titles[id]}
            </button>
          )}
          {nav}
          <button className="wallet" onClick={() => show("Fichas virtuales")}>
            <Coins />
            {fmt(d.balance)}
            <Plus />
          </button>
          <button
            className="circle audio"
            aria-label="Sonido"
            onClick={() => {
              sound(d.volume ? 0 : 0.5);
              update((v) => (v.volume = v.volume ? 0 : 0.5));
            }}
          >
            {d.volume ? <Volume2 /> : <VolumeX />}
          </button>
          {id>=0&&<button className="circle ruleButton" aria-label="Reglas y pagos" onClick={()=>document.querySelector<HTMLDialogElement>('#tableRules')?.showModal()}><CircleHelp/></button>}
          <button
            aria-label="Ajustes"
            className="circle"
            onClick={() => show("Ajustes")}
          >
            <Settings />
          </button>
        </div>
      </header>
      {error && (
        <button className="error" onClick={() => warn("")}>
          {error} ×
        </button>
      )}
      <motion.main
        className="wrap"
        key={id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {id < 0 ? (
          <>
            <section className="hero">
              <small>♦ &nbsp; ALON CASINO &nbsp; ♦</small>
              <h1>Tu casino virtual</h1>
              <p>13 juegos de casino con fichas gratuitas.</p>
              <button className="gold" onClick={() => enter(rand(13))}>
                <Shuffle />
                Juego al azar
              </button>
            </section>
            <div className="filters">
              {categories.map((x, i) => {
                const Icon = icons[i];
                return (
                  <button
                    key={i}
                    className={cat === i ? "active" : ""}
                    onClick={() => filter(i)}
                  >
                    <Icon />
                    {x}
                  </button>
                );
              })}
            </div>
            <div className="gallery">
              {titles.map((v, i) =>
                !cat || groups[i] === cat ? (
                  <button key={v} onClick={() => enter(i)} className="tile">
                    <div
                      style={{
                        backgroundPosition:
                          ((i % 4) * 100) / 3 +
                          "% " +
                          (Math.floor(i / 4) * 100) / 3 +
                          "%",
                      }}
                    />
                    {d.games[i]?.active && <small>Continuar</small>}
                    <span>
                      {v}
                      <ChevronRight />
                    </span>
                  </button>
                ) : null,
              )}
            </div>
            <footer>
              Solo fichas virtuales gratuitas · Sin dinero real ni premios
              canjeables
            </footer>
          </>
        ) : (
          <div
            className={"room " + ids[id]} data-active={s.active}
            style={{ "--duration": duration + "ms" } as React.CSSProperties}
          >
            <Suspense fallback={<p>Preparando mesa…</p>}>
              <Game
                {...{
                  s,
                  go,
                  b: d.chip,
                  balance: d.balance,
                  busy,
                  duration,
                  game: id,
                  flash,
                  skip: () => {
                    setFlash(false);
                    time(0);
                  },
                }}
              />
            </Suspense>
            <div className="chips">
              <span>
                {s.active ? "En juego" : "Ficha"}{" "}
                <b>{fmt(s.active ? s.cost : d.chip)}</b>
              </span>
              {[1, 5, 10, 25, 100].map((v, i) => (
                <button
                  key={v}
                  disabled={busy || s.active}
                  className={d.chip === v ? "chosen" : ""}
                  style={
                    {
                      "--color": [
                        "#45639c",
                        "#c73947",
                        "#128665",
                        "#723fb3",
                        "#222c44",
                      ][i],
                    } as React.CSSProperties
                  }
                  onClick={() => update((x) => (x.chip = v))}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.main>
      {modal && (
        <div className="shade" onClick={() => show("")}>
          <section
            className={modal === "Estadísticas" ? "modal statModal" : "modal"}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="circle close" onClick={() => show("")}>
              <X />
            </button>
            <h2>{modal}</h2>
            {modal === "Fichas virtuales" ? (
              <>
                <p>
                  Saldo actual · {fmt(d.balance)} fichas gratuitas. Sin valor
                  monetario.
                </p>
                <p>Saldo inicial</p>
                {[1000, 10000, 50000].map((n) => (
                  <button
                    key={n}
                    className={d.initial === n ? "selected" : ""}
                    onClick={() => update((v) => (v.initial = n))}
                  >
                    {fmt(n)}
                  </button>
                ))}
                <p />
                <button
                  className="gold"
                  onClick={() => {
                    update((v) => {
                      v.history.unshift({
                        id: -1,
                        msg: "Reinicio de saldo",
                        win: v.initial,
                        cost: v.balance,
                        at: Date.now(),
                      });
                      v.balance = v.initial;
                    });
                    show("");
                  }}
                >
                  Restablecer a {fmt(d.initial)} gratis
                </button>
              </>
            ) : modal === "Ajustes" ? (
              <>
                <p>Velocidad de animación</p>
                {[0.5, 1, 2, 4].map((n) => (
                  <button
                    key={n}
                    className={d.speed === n ? "selected" : ""}
                    onClick={() => update((v) => (v.speed = n))}
                  >
                    ×{n}
                  </button>
                ))}
                <p>Volumen · {Math.round(d.volume * 100)} %</p>
                <input
                  aria-label="Volumen"
                  type="range"
                  min="0"
                  max="1"
                  step=".1"
                  value={d.volume}
                  onChange={(e) => {
                    sound(+e.target.value);
                    update((v) => (v.volume = +e.target.value));
                  }}
                />
                <p />
                <button onClick={() => update((v) => (v.vibrate = !v.vibrate))}>
                  Vibración · {d.vibrate ? "Sí" : "No"}
                </button>
                <p />
                <button onClick={() => show("Borrar todos los datos")}>
                  Reiniciar datos
                </button>
                <small>{analyticsNotice}</small>
              </>
            ) : modal === "Borrar todos los datos" ? (
              <>
                <p>
                  Se perderán las partidas, el saldo y el historial de este
                  dispositivo.
                </p>
                <button onClick={() => show("")}>Cancelar</button>
                <button
                  onClick={() => {
                    update((v) => Object.assign(v, blank(), { rev: d.rev }));
                    enter(-1);
                  }}
                >
                  Confirmar borrado
                </button>
              </>
            ) : modal === "Historial" ? (
              <>
                {!d.history.length && <p>Todavía no hay movimientos.</p>}
                {d.history.map((h, i) => (
                  <article key={i}>
                    {titles[h.id] || "Cartera"} · {h.msg}
                    <b>{fmt(h.win - h.cost)}</b>
                    <small>
                      {new Date(h.at).toLocaleString()} · {fmt(h.cost)} →{" "}
                      {fmt(h.win)}
                    </small>
                  </article>
                ))}
              </>
            ) : (
              <Stats data={d} />
            )}
          </section>
        </div>
      )}
    </>
  );
}
