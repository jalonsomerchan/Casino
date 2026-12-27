import { useEffect, useRef } from "react";
import { Application, Sprite, Texture } from "pixi.js";
import { colors } from "./engine";
import { seq } from "../../core/engine";
import type { Props } from "../../components/Table";
function frame(color: string, k: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 160;
  canvas.height = 100;
  const c = canvas.getContext("2d")!,
    phase = (k * Math.PI) / 6;
  c.translate(0, 4 * Math.cos(phase));
  c.lineCap = "round";
  function path(d: string, fill: string, width = 0) {
    const p = new Path2D(d);
    c.fillStyle = c.strokeStyle = fill;
    c.lineWidth = width;
    if (width) c.stroke(p);
    else c.fill(p);
  }
  for (let j = 0; j < 4; j++) {
    const x = j < 2 ? 48 : 97,
      t = phase + (j % 2) * 0.94 + (j < 2 ? Math.PI : 0),
      knee = x + 17 * Math.sin(t),
      foot = knee + 19 * Math.sin(t - 0.9);
    path(
      `M${x} 51L${knee} 69L${foot} ${85 + 8 * Math.cos(t)}`,
      j % 2 ? "#592916" : "#301916",
      7,
    );
  }
  path(
    "M44 48Q26 29 3 62Q20 51 44 55M35 55Q30 31 64 41L91 42L116 21L119 12L125 23L148 37L143 46L122 42L110 62Q98 70 66 61Q37 74 35 55",
    "#6c331c",
  );
  path("M44 43L98 44L85 54L59 51", color);
  path("M74 43L93 20L109 32L87 43", color);
  path("M83 43L95 48L78 62", "#fff4d8", 7);
  path("M101 28L116 38L129 36", color, 5);
  c.beginPath();
  c.arc(106, 17, 10, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
  return Texture.from(canvas);
}
export default function Track({ p }: { p: Props }) {
  const ref = useRef<HTMLDivElement>(null);
  const { busy, duration, s } = p;
  const encoded = JSON.stringify([s.draw, s.pile]);
  useEffect(() => {
    const [draw, pile]: number[][] = JSON.parse(encoded);
    const app = new Application();
    let cancelled = false;
    const textures: Texture[][] = [];
    app.init({ width: 840, height: 480, backgroundAlpha: 0 }).then(() => {
      if (cancelled) {
        app.destroy();
        return;
      }
      ref.current?.appendChild(app.canvas);
      const sprites = colors.map((color, i) => {
        textures.push(seq(12).map((k) => frame(color, k)));
        const sprite = new Sprite(textures[i][0]);
        sprite.scale.set(0.78);
        sprite.y = i * 80;
        app.stage.addChild(sprite);
        return sprite;
      });
      const start = performance.now();
      app.ticker.add(() => {
        const t = busy
          ? Math.min(1, (performance.now() - start) / duration)
          : draw.length
            ? 1
            : 0;
        sprites.forEach((v, i) => {
          const r = draw.indexOf(i),
            phase = pile[i] || 0;
          v.x =
            Math.min(1, t / (0.81 + r * 0.034)) * 641 +
            Math.sin(t * 10 + phase) *
              Math.sin(Math.PI * Math.min(1, t / (0.81 + r * 0.034))) *
              55 +
            Math.max(0, t - 0.81 - r * 0.034) * 360;
          v.texture = textures[i][Math.floor(t * 260 + phase) % 12];
        });
        if (!busy || t === 1) app.stop();
      });
    });
    return () => {
      cancelled = true;
      if (app.renderer) {
        app.destroy(true, { children: true });
        textures.flat().forEach((t) => t.destroy(true));
      }
    };
  }, [busy, duration, encoded]);
  return <div className="track" ref={ref} />;
}
