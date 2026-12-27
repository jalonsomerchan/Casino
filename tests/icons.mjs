import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const browser = await chromium.launch();
const page = await browser.newPage();
for (const width of [192, 512]) {
  await page.setViewportSize({ width, height: width });
  await page.setContent(
    '<body style="margin:0">' +
      readFileSync("public/icon.svg", "utf8") +
      "</body>",
  );
  await page.screenshot({ path: "public/icon" + width + ".png" });
}
await browser.close();
