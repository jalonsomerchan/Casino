import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
const browser = await (process.env.WEBKIT ? webkit : chromium).launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.setDefaultTimeout(7500);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(process.env.URL || "http://127.0.0.1:4183/");
const click = (selector) => page.locator(selector).first().click();
const data = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("alon-v1")));
const wait = () => page.waitForSelector(".actions");
const open = async (id) => {
  await page.locator(".tile").nth(id).click();
  await wait();
};
await open(2);
await click(".actions>button:last-child");
await wait();
await page.screenshot({ path: "/tmp/avance.png" });
const first = await data();
assert.equal(first.games[2].nudges, 2);
await click(".nudgeControls button");
await wait();
await page.reload();
await open(2);
const middle = await data();
assert.equal(middle.games[2].nudges, 1);
assert.equal(middle.games[2].draw[0], first.games[2].reserve[0]);
assert.equal(middle.balance, first.balance);
await click(".nudgeControls button");
await wait();
assert.equal((await data()).games[2].nudges, 0);
await click(".actions>button");
await wait();
assert.equal((await data()).history.length, 1);
await page.getByText("Clásica", { exact: true }).click();
await click(".actions>button:last-child");
await wait();
assert.equal((await data()).history.length, 2);
await click(".backBtn");
await open(1);
await click(".roulette .roulette button");
await click(".actions>button:last-child");
await wait();
await page.waitForTimeout(380);
await page.screenshot({ path: "/tmp/resultado.png" });
assert.equal(
  await page.locator(".winningPocket").textContent(),
  await page.locator(".hitNumber").textContent(),
);
await click(".backBtn");
await page.getByText("Estadísticas", { exact: true }).click();
await page.waitForSelector(".gameStats");
await page.screenshot({ path: "/tmp/estadisticas.png" });
for (const width of [320, 390, 768, 1440]) {
  await page.setViewportSize({ width, height: 800 });
  await page.locator(".statFilters button").last().click();
  await click(".gameStats summary");
  assert.ok(
    await page
      .locator(".statModal")
      .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
  );
}
assert.deepEqual(errors, []);
await browser.close();
console.log("Avances, recuperación, ruleta y estadísticas OK");
