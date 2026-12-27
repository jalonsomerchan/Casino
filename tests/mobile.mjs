import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
const browser = await (process.env.WEBKIT ? webkit : chromium).launch();
const page = await browser.newPage({ isMobile: true, hasTouch: true });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.setDefaultTimeout(6000);
await page.goto(process.env.URL || "http://127.0.0.1:4183/");
const sizes = [
  [320, 568],
  [360, 640],
  [390, 844],
  [412, 732],
  [768, 1024],
  [568, 320],
  [844, 390],
];
async function measure(id, stage) {
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const result = await page.evaluate(async () => {
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
      const b = document.querySelector(".felt").getBoundingClientRect();
      const outside = [
        ...document.querySelectorAll(
          ".felt button,.felt label,.machine,.reels,.rotor,.felt .balls,.felt .paytable,.felt .course,.felt .dice,.bar button,.chips button,.settlement",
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
      errors.push([id, stage, width, ...result]);
      console.log(errors.at(-1));
    }
    if ([1, 2].includes(id) && [320, 390, 568, 844].includes(width))
      await page.screenshot({ path: "/tmp/mob" + id + stage + width + ".png" });
  }
}
for (const id of [2, 1, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".tile").nth(id).click();
  await page.waitForSelector(".felt");
  await page.waitForTimeout(450);
  await measure(id, "start");
  if (id === 2) {
    await page.locator(".changeTheme").click();
    await page.locator(".themes button").nth(3).click();
    assert.match(await page.locator(".changeTheme").textContent(), /Piratas/);
  }
  if (id === 10) {
    await page.getByText("Sumas", { exact: true }).click();
    await page.locator(".felt>.pick button").last().click();
    assert.match(await page.locator(".felt label").textContent(), /17/);
  }
  if (id === 2 || id === 1) {
    await page.locator(".ruleButton").click();
    await page.locator("#tableRules .close").click();
    if (id === 1)
      await page.locator(".roulette .roulette button").nth(8).click();
    await page.locator(".actions>button").last().click();
    await page.locator(".bar>button").click();
    if (id === 2) {
      await measure(id, "active");
      await page.locator(".nudgeControls button").first().click();
      await page.locator(".actions button").last().click();
      await page.locator(".actions").waitFor();
    }
    await page.waitForTimeout(400);
    await measure(id, "result");
  }
  await page.locator(".backBtn").click();
}
await browser.close();
assert.deepEqual(errors, []);
console.log("Mobile layouts OK");
