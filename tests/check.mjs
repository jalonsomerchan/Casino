import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
const browser = await (process.env.WEBKIT ? webkit : chromium).launch();
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => {
  errors.push(e.message);
  console.error(e.message);
});
await page.goto(process.env.URL || "http://127.0.0.1:5175/");
await page.waitForSelector(".tile");
for (const width of [1440, 390, 320, 768, 844]) {
  await page.setViewportSize({ width, height: width === 844 ? 390 : 850 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: "/tmp/lobby" + width + ".png" });
  for (let i = 0; i < 13; i++) {
    await page.locator(".tile").nth(i).click({ force: true });
    await page.waitForSelector(".felt", { timeout: 8000 });
    if (width === 390) await page.waitForTimeout(700);
    if (width === 390)
      await page.screenshot({ path: "/tmp/game" + i + ".png" });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    if (overflow > 1) errors.push([width, i, overflow]);
    await page.locator(".backBtn").click();
  }
  console.log(width, errors);
}
await browser.close();
assert.deepEqual(errors, []);
