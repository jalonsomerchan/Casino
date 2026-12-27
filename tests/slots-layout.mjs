import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || undefined,
  args: ["--no-sandbox"],
});
const errors = [];
for (const [width, height] of [
  [320, 568],
  [360, 640],
  [390, 844],
  [412, 732],
  [768, 1024],
  [568, 320],
  [844, 390],
]) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: true,
    hasTouch: true,
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.env.URL || "http://127.0.0.1:4183/");
  await page.locator(".tile").nth(2).click();
  await page.locator(".slots .machine").waitFor();
  await page.waitForTimeout(500);
  const metrics = async () =>
    await page.evaluate(async () => {
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      );
      const rect = (sel) => {
        const b = document.querySelector(sel).getBoundingClientRect();
        return [b.x, b.y, b.width, b.height];
      };
      const out = [
        ...document.querySelectorAll(
          ".slots .machine,.slots .reels,.slots .bar button,.slots .chips button,.slots .nudgeControls button,.slots .slotPays,.slots .settlement",
        ),
      ]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return (
            r.width &&
            getComputedStyle(el).visibility !== "hidden" &&
            (r.left < -1 ||
              r.top < -1 ||
              r.right > innerWidth + 1 ||
              r.bottom > innerHeight + 1)
          );
        })
        .map((el) => el.className || el.textContent);
      return {
        machine: rect(".machine"),
        reels: rect(".reels"),
        header: rect(".machine h2"),
        out,
        overflow: document.documentElement.scrollHeight - innerHeight,
      };
    });
  const initial = await metrics();
  const checks = [];
  const check = async (phase) => {
    const v = await metrics();
    checks.push([phase, v]);
    if (process.env.CAPTURE && ["active", "result"].includes(phase))
      await page.screenshot({
        path: "/tmp/casino-" + width + "-" + phase + ".png",
      });
  };
  await page.getByRole("button", { name: "Girar", exact: true }).click();
  await check("spin");
  await page.getByRole("button", { name: "Omitir »" }).click();
  await check("active");
  for (let i = 0; i < 2; i++) {
    await page.getByRole("button", { name: "Avanzar rodillo 1" }).click();
    await page.getByRole("button", { name: "Omitir »" }).click();
    await check("nudge " + i);
  }
  await page.locator(".actions>button").click();
  await page.getByRole("button", { name: "Omitir »" }).click();
  await check("result");
  await page.getByRole("button", { name: "Clásica", exact: true }).click();
  await check("classic");
  await page.getByRole("button", { name: "Girar", exact: true }).click();
  await check("classic spin");
  await page.getByRole("button", { name: "Omitir »" }).click();
  await check("classic result");
  for (const [phase, v] of [["initial", initial], ...checks]) {
    for (const key of ["machine", "reels", "header"])
      if (v[key].some((x, i) => Math.abs(x - initial[key][i]) > 1))
        errors.push(
          `${width}x${height} ${phase} ${key}: ${initial[key]} → ${v[key]}`,
        );
    if (v.out.length || v.overflow > 1)
      errors.push(
        `${width}x${height} ${phase} overflow: ${v.out.join(", ")} ${v.overflow}`,
      );
  }
  console.log(`${width}x${height}`, initial.machine, initial.reels);
  await page.close();
}
await browser.close();
assert.deepEqual(errors, []);
console.log("Slot layout stable in all phases");
