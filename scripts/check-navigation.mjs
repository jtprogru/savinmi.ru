import assert from "node:assert/strict";
import { resolve } from "node:path";
import test from "node:test";
import { ready, withBrowser } from "../vendor/mishka-ds/scripts/browser.mjs";

function mobileTest(path, check) {
  test(`${path} · 320 × 640`, () => withBrowser(async (newPage) => {
    const page = await newPage(320);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.route("**/*", (route) => new URL(route.request().url()).hostname === "127.0.0.1"
      ? route.continue() : route.abort());
    await page.goto(path);
    await ready(page);
    await check(page);
  }, resolve("dist")));
}

async function checkVisible(target, label) {
  const bounds = await target.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const ring = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
    return {
      top: rect.top - ring,
      bottom: rect.bottom + ring,
      left: rect.left - ring,
      right: rect.right + ring,
      header: document.querySelector(".site-header").getBoundingClientRect().bottom,
      height: innerHeight,
      width: innerWidth,
    };
  });
  const { top, bottom, left, right, header, height, width } = bounds;
  assert(top >= Math.max(0, header) && bottom <= height && bottom > top && left >= 0 && right <= width,
    `${label}: ${JSON.stringify(bounds)}`);
}

mobileTest("/experience/", async (page) => {
  const heading = page.locator("main h2", { hasText: "Comlogic" });
  const id = await heading.getAttribute("id");
  assert(id, "У заголовка Comlogic нет id");
  await page.evaluate((id) => { location.hash = id; }, id);
  await checkVisible(heading, "Comlogic");
});

mobileTest("/awards/", async (page) => {
  const links = page.locator("main a");
  await links.nth(18).focus();
  for (let i = 17; i >= 0; i--) {
    await page.keyboard.press("Shift+Tab");
    const link = links.nth(i);
    const label = `Ссылка №${i + 1}`;
    assert(await link.evaluate((el) => el === document.activeElement), `${label}: нет фокуса`);
    await checkVisible(link, label);
  }
});
