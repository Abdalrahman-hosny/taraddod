#!/usr/bin/env node
/**
 * Browser walkthrough + screenshots.
 *
 *   npm run build && npm start
 *   node scripts/e2e.mjs
 *
 * Needs Chrome available locally (CHROME_PATH, default /usr/bin/google-chrome)
 * and puppeteer-core installed outside the project (NODE_PATH=/tmp/browser/node_modules).
 * Screenshots land in SHOT_DIR (default ./shots).
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const puppeteer = require("puppeteer-core");

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const SHOT_DIR = process.env.SHOT_DIR ?? path.join(process.cwd(), "shots");
const CHROME = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";

let passed = 0;
let failed = 0;

function check(name, condition, detail = "") {
  if (condition) {
    passed += 1;
    console.log(`  ok   ${name}`);
  } else {
    failed += 1;
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function shot(page, name) {
  await sleep(450);
  const file = path.join(SHOT_DIR, `${name}.png`);
  await page.screenshot({ path: file, fullPage: false });
  console.log(`  shot ${name}`);
}

async function clickByText(page, selector, text) {
  const handle = await page.evaluateHandle(
    (sel, wanted) => [...document.querySelectorAll(sel)].find((element) => element.textContent?.includes(wanted)),
    selector,
    text
  );
  const element = handle.asElement();
  if (!element) throw new Error(`no ${selector} containing "${text}"`);
  await element.click();
}

async function main() {
  await mkdir(SHOT_DIR, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  const consoleErrors = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(String(error)));

  console.log("\nDesktop walkthrough");
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  check("home renders headline", (await page.title()).includes("تردد"));
  check("home shows hero copy", await page.evaluate(() => document.body.innerText.includes("صوت نضيف")));
  await shot(page, "01-home-desktop");

  await page.goto(`${BASE}/shop`, { waitUntil: "networkidle0" });
  check("shop lists products", (await page.$$eval("article.pcard", (nodes) => nodes.length)) >= 9);
  await shot(page, "02-shop-desktop");

  await page.click('a[href="/shop?category=audio"]');
  await page.waitForNetworkIdle();
  check("category filter applied", page.url().includes("category=audio"));
  await shot(page, "02b-shop-filtered");

  await page.goto(`${BASE}/product/vanta-a1`, { waitUntil: "networkidle0" });
  check("product page shows name", await page.evaluate(() => document.body.innerText.includes("فانتا A1")));
  const variants = await page.$$eval("button[aria-pressed]", (nodes) => nodes.length);
  check("variant picker rendered", variants >= 2, `variants=${variants}`);
  await shot(page, "03-product-desktop");

  await clickByText(page, "button", "أضف للسلة");
  await page.waitForFunction(() => document.body.innerText.includes("اتضافت للسلة"));
  await page
    .waitForFunction(() => document.querySelector('a[href="/cart"] span')?.textContent?.trim() === "1", { timeout: 8000 })
    .catch(() => null);
  const badge = await page.$eval('a[href="/cart"] span', (node) => node.textContent?.trim());
  check("cart badge updated after add", badge === "1", `badge=${badge}`);

  await page.goto(`${BASE}/cart`, { waitUntil: "networkidle0" });
  await page.type("#coupon", "TARADDOD10");
  await clickByText(page, "button", "طبّق");
  await page.waitForFunction(() => document.body.innerText.includes("TARADDOD10 · 10%"), { timeout: 8000 });
  check("coupon applied in cart", true);
  await shot(page, "04-cart-desktop");

  await page.click('a[href="/checkout"]');
  await page.waitForSelector("#name");
  await page.evaluate(() => {
    const set = (selector, value) => {
      const input = document.querySelector(selector);
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("#name", "أحمد محمود");
    set("#phone", "01012345678");
    set("#email", "ahmed@example.com");
    set("#city", "الفشن");
  });
  await page.evaluate(() => {
    const area = document.querySelector("#address");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
    setter.call(area, "شارع الجمهورية، عمارة ١٢، الدور الثالث، أمام مسجد النور");
    area.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await clickByText(page, "button", "املأ بيانات تجريبية");
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, "05-checkout-desktop");
  await page.evaluate(() => {
    const section = [...document.querySelectorAll("h2")].find((node) => node.textContent?.includes("٣. الدفع"));
    section?.scrollIntoView({ block: "start" });
    window.scrollBy(0, -120);
  });
  await shot(page, "05b-checkout-payment");

  await clickByText(page, "button", "أكّد الطلب");
  await page.waitForFunction(() => location.pathname.startsWith("/orders/"), { timeout: 15000 });
  const orderNumber = await page.evaluate(() => document.querySelector(".font-mono")?.textContent?.trim() ?? "");
  check("order confirmation reached", page.url().includes("/orders/"));
  check("order number looks right", /^TD-/.test(orderNumber), orderNumber);
  check("confirmation shows totals", await page.evaluate(() => document.body.innerText.includes("الإجمالي")));
  await shot(page, "06-order-desktop");

  console.log("\nAdmin walkthrough");
  await page.goto(`${BASE}/admin`, { waitUntil: "networkidle0" });
  check("admin area redirects anonymous visitors", page.url().includes("/admin/login"));

  await page.type("#admin-password", "Admin#1234");
  await clickByText(page, "button", "دخول لوحة الإدارة");
  await page.waitForFunction(() => location.pathname === "/admin", { timeout: 15000 });
  check("admin dashboard loads", await page.evaluate(() => document.body.innerText.includes("إجمالي المبيعات")));
  await shot(page, "07-admin-dashboard");

  await page.goto(`${BASE}/admin/orders`, { waitUntil: "networkidle0" });
  check("admin orders table renders", (await page.$$eval("tbody tr", (rows) => rows.length)) > 0);
  await shot(page, "08-admin-orders");

  const firstOrderLink = await page.$eval('a[href^="/admin/orders/"]', (node) => node.getAttribute("href"));
  await page.goto(`${BASE}${firstOrderLink}`, { waitUntil: "networkidle0" });
  check("admin order detail renders", await page.evaluate(() => document.body.innerText.includes("تغيير الحالة")));
  await shot(page, "09-admin-order-detail");

  await page.goto(`${BASE}/admin/products`, { waitUntil: "networkidle0" });
  const editHref = await page.$eval('a[href^="/admin/products/"]', (node) => node.getAttribute("href"));
  await page.goto(`${BASE}${editHref}`, { waitUntil: "networkidle0" });
  check("admin product form loads", await page.evaluate(() => document.body.innerText.includes("الاختيارات والمخزون")));
  await shot(page, "10-admin-product-edit");

  console.log("\nCustomer account");
  await page.evaluate(() => fetch("/api/auth/logout", { method: "POST" }));
  await page.goto(`${BASE}/account/login`, { waitUntil: "networkidle0" });
  await page.waitForSelector("#email", { timeout: 15000 });
  await page.evaluate(() => {
    const set = (selector, value) => {
      const input = document.querySelector(selector);
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("#email", "sara@example.com");
    set("#password", "Demo#1234");
  });
  await clickByText(page, "button", "تسجيل الدخول");
  await page.waitForFunction(() => location.pathname === "/account", { timeout: 15000 });
  check("customer login lands on account", await page.evaluate(() => document.body.innerText.includes("أهلًا")));
  await shot(page, "11-account");

  console.log("\nMobile viewport");
  const mobile = await browser.newPage();
  await mobile.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await mobile.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await shot(mobile, "12-home-mobile");
  await mobile.click("button[aria-controls='mobile-nav']");
  await mobile.waitForSelector("#mobile-nav");
  check("mobile menu opens", await mobile.evaluate(() => document.body.innerText.includes("تتبع طلب")));
  await shot(mobile, "13-mobile-menu");
  await mobile.click("button[aria-controls='mobile-nav']");

  await mobile.goto(`${BASE}/product/vanta-a1`, { waitUntil: "networkidle0" });
  await shot(mobile, "14-product-mobile");
  await mobile.goto(`${BASE}/cart`, { waitUntil: "networkidle0" });
  await shot(mobile, "15-cart-mobile");
  await mobile.goto(`${BASE}/shop`, { waitUntil: "networkidle0" });
  await shot(mobile, "16-shop-mobile");

  console.log("\nReduced motion");
  const reduced = await browser.newPage();
  await reduced.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await reduced.setViewport({ width: 1280, height: 800 });
  await reduced.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  const motion = await reduced.evaluate(() => {
    const track = document.querySelector(".marquee-track");
    const reveal = document.querySelector(".reveal");
    const trackStyle = track ? getComputedStyle(track) : null;
    const revealStyle = reveal ? getComputedStyle(reveal) : null;
    return {
      marquee: trackStyle ? parseFloat(trackStyle.animationDuration) : 0,
      revealTransition: revealStyle ? parseFloat(revealStyle.transitionDuration) : 0,
      revealOpacity: revealStyle ? revealStyle.opacity : "1",
    };
  });
  check("marquee animation disabled for reduced motion", motion.marquee < 0.01, JSON.stringify(motion));
  check("reveal transition disabled", motion.revealTransition < 0.01, JSON.stringify(motion));
  check("reveal content visible without motion", motion.revealOpacity === "1", JSON.stringify(motion));

  console.log("\nKeyboard");
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await page.keyboard.press("Tab");
  const focused = await page.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 40) ?? "");
  check("skip link receives first focus", focused.includes("تخطَّ"), focused);

  const realErrors = consoleErrors.filter((error) => !error.includes("favicon") && !error.includes("404"));
  check("no console errors during the walkthrough", realErrors.length === 0, realErrors.slice(0, 3).join(" | "));

  await browser.close();
  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
