import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || undefined,
  args: ["--no-sandbox"],
});
const errors = [];
const sizes = [
  [320, 568],
  [390, 844],
  [768, 1024],
  [568, 320],
  [844, 390],
];
const primary = [
  [".bjDealer .cards", ".bjHands", ".bjHand:first-child .cards"],
  [".rotor", ".roulette .roulette"],
  [".machine", ".reels"],
  [".bots", ".felt > .cards"],
  [".dice", ".crapsOptions"],
  [".baccarat .felt > div:first-child .cards"],
  [".drum", ".ticket", ".balls"],
  [".course"],
  [".paytable", ".felt > .cards"],
  [".keno .keno"],
  [".dice", ".sicTabs", ".felt > .pick"],
  [".felt > .cards"],
  [".rotor"],
];
for (const [width, height] of sizes) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(5000);
  await page.goto(process.env.URL || "http://127.0.0.1:4183/");
  await page.locator("[aria-label=Ajustes]").click();
  await page.getByText("×4", { exact: true }).click();
  await page.locator(".close").click();
  const data = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("alon-v1")));
  for (let id = 0; id < 13; id++) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator(".tile").nth(id).click();
    await page.locator(".felt").waitFor();
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(400);
    const measure = () =>
      page.evaluate(
        async (selectors) => {
          await new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
          const values = {};
          for (const selector of selectors) {
            const e = document.querySelector(selector);
            if (!e) throw Error("Falta " + selector);
            const b = e.getBoundingClientRect();
            values[selector] = [b.x, b.y, b.width, b.height];
          }
          return values;
        },
        [".felt", ...primary[id]],
      );
    const before = await measure();
    const check = async (phase) => {
      const after = await measure();
      for (const key of Object.keys(before)) {
        const changes = after[key].map((x, i) => Math.abs(x - before[key][i]));
        if (changes.some((x) => x > 1.5)) {
          const error = [
            width,
            height,
            id,
            phase,
            key,
            before[key],
            after[key],
          ];
          errors.push(error);
          console.log("Cambio:", error);
        }
      }
    };
    const action = async (matcher) => {
      const btn = page
        .locator(".actions button")
        .filter({ hasText: matcher })
        .first();
      await btn.click();
      await page.locator(".actions").waitFor();
    };
    if (id === 1)
      await page.locator(".roulette .roulette button").nth(8).click();
    if (id === 9) await page.locator(".keno .keno button").nth(10).click();
    if (id === 10) {
      await page.getByText("Sumas", { exact: true }).click();
      await check("sumas");
    }
    await page.locator(".actions > button").last().click();
    await page.locator(".actions").waitFor();
    await page.waitForTimeout(400);
    await check("primera acción");
    if (id === 8) {
      await page.locator(".card").first().click();
      await action(/Cambiar/);
    }
    if (id === 11) await action(/Mayor/);
    if (id === 10) await action(/Lanzar/);
    if (id === 6) {
      await action(/Sacar bola/);
      await check("bola");
      await action(/Manual|Automático/);
    }
    if (id === 2) await action(/Cobrar|Terminar/);
    if (id === 0 && (await data()).games[id].active) {
      await action(/Pedir/);
      await check("pedir");
      if ((await data()).games[id].active) await action(/Plantarse/);
    }
    if (id === 3 && (await data()).games[id].active) await action(/Retirarse/);
    await page.waitForTimeout(400);
    await check("segunda acción");
    await page.locator(".backBtn").click();
  }
  console.log("Pantalla estable comprobada:", width, height);
  await page.close();
}
await browser.close();
assert.deepEqual(errors, []);
