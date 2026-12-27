import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
const browser = await (process.env.WEBKIT ? webkit : chromium).launch();
const page = await browser.newPage({ isMobile: true, hasTouch: true });
const url = process.env.URL || "http://127.0.0.1:4183/";
await page.goto(url);
await page.waitForSelector(".tile");
await page.locator("[aria-label=Ajustes]").click();
await page.getByText("×4", { exact: true }).click();
await page.locator(".close").click();
await page.evaluate(() => {
  const d = JSON.parse(localStorage.getItem("alon-v1"));
  const base = {
    cards: [],
    house: [],
    stakes: [],
    hands: [],
    tickets: [],
    picks: [],
    marks: [],
    draw: [],
    pile: [],
    players: [],
    active: false,
    round: 2,
    turn: 0,
    choice: 0,
    option: 0,
    cost: 10,
    bet: 10,
    win: 0,
    msg: "Gana la banca",
  };
  const players = Array.from({ length: 6 }, (_, i) => ({
    name: ["Tú", "Leo", "Eva", "Max", "Luz", "Sol"][i],
    left: 4300,
    cards: [0, 1],
    paid: 1000,
    fold: false,
  }));
  d.games = {
    0: {
      ...base,
      house: [5, 9, 2],
      hands: [
        [0, 1, 2, 3],
        [5, 18, 4],
      ],
      stakes: [5, 5],
    },
    3: {
      ...base,
      msg: "Leo · Eva · Max · Escalera de color",
      players,
      choice: 3,
      cards: [1, 2, 3, 4, 5],
    },
    6: {
      ...base,
      line: true,
      draw: Array.from({ length: 89 }, (_, i) => i + 1),
      tickets: Array.from({ length: 3 }, () =>
        Array.from({ length: 27 }, (_, i) => i + 1),
      ),
      option: 2,
    },
    7: { ...base, draw: [1, 2, 3, 4, 5, 0] },
    8: { ...base, cards: [3, 4, 5, 6, 7] },
    9: { ...base, picks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
    10: { ...base, draw: [5, 6, 1] },
  };
  localStorage.setItem("alon-v1", JSON.stringify(d));
});
await page.reload();
const errors = [];
for (const id of [3, 6, 0, 7, 8, 9, 10]) {
  await page.locator(".tile").nth(id).click();
  await page.waitForSelector(".felt");
  await page.waitForTimeout(600);
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [568, 320],
    [667, 375],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    const result = await page.evaluate(async () => {
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
      const b = document.querySelector(".felt").getBoundingClientRect();
      const outside = [
        ...document.querySelectorAll(
          ".felt button,.felt label,.felt .balls,.felt .course,.felt .paytable,.bar button,.chips button,.settlement",
        ),
      ].filter((e) => {
        const r = e.getBoundingClientRect();
        if (!r.width || e.closest("dialog")) return false;
        return (
          r.top < -1 ||
          r.bottom > innerHeight + 1 ||
          r.left < -1 ||
          r.right > innerWidth + 1 ||
          (e.closest(".felt") &&
            (r.top < b.top - 1 ||
              r.bottom > b.bottom + 1 ||
              r.left < b.left - 1 ||
              r.right > b.right + 1))
        );
      });
      return [
        document.documentElement.scrollHeight - innerHeight,
        document.documentElement.scrollWidth - innerWidth,
        ...outside.slice(0, 3).map((e) => e.className || e.textContent),
      ];
    });
    if (result[0] > 1 || result[1] > 1 || result.length > 2) {
      errors.push([id, width, ...result]);
      console.log(errors.at(-1));
    }
    if (width === 320 || width === 568)
      await page.screenshot({ path: "/tmp/dense" + id + "-" + width + ".png" });
  }
  await page.locator(".backBtn").click();
}
await browser.close();
assert.deepEqual(errors, []);
