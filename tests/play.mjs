import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.setDefaultTimeout(5000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const url = process.env.URL || "http://127.0.0.1:5175/";
await page.goto(url);
await page.waitForSelector(".tile");
await page.locator("[aria-label=Ajustes]").click();
await page.getByText("×4", { exact: true }).click();
await page.locator(".close").click();
const data = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("alon-v1")));
const action = async (text) => {
  await page
    .locator(".actions button")
    .filter({ hasText: text })
    .first()
    .click();
  await page.locator(".actions").waitFor();
};
for (let id = 0; id < 13; id++) {
  await page.locator(".tile").nth(id).click();
  await page.waitForSelector(".felt");
  if (id === 1) await page.locator(".roulette .roulette button").nth(8).click();
  if (id === 9) await page.locator(".keno .keno button").nth(10).click();
  if (id === 11) await action("Mostrar");
  await page.locator(".actions>button").last().click();
  await page.locator(".actions").waitFor();
  if (id === 8) {
    await page.locator(".card").first().click();
    await page.reload();
    await page.locator(".tile").nth(id).click();
    await page.waitForSelector(".held");
  }
  for (let n = 0; (await data()).games[id].active && n < 90; n++) {
    await action(
      [
        /Plantarse/,
        null,
        /Cobrar|Terminar/,
        /Igualar|Pasar/,
        /Lanzar/,
        null,
        n === 0 ? /Manual/ : /Hasta 10|Cerrar/,
        null,
        /Cambiar/,
      ][id],
    );
  }
  const v = await data();
  assert.equal(v.history.length, id + 1);
  assert.equal(v.history[0].id, id);
  assert.equal(
    v.balance,
    Math.round(v.history.reduce((a, h) => a + h.win - h.cost, 10000) * 100) /
      100,
  );
  console.log("OK", id, v.history[0].msg);
  await page.locator(".backBtn").click();
}
if (process.env.OFFLINE) {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.context().setOffline(true);
  await page.reload();
  await page.waitForSelector(".tile");
  await page.locator(".tile").nth(7).click();
  await page.waitForSelector("canvas");
  console.log("Offline OK");
}
await browser.close();
assert.deepEqual(errors, []);
