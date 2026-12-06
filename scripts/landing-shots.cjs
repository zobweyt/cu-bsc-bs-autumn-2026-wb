// Скриншоты лендинга и макетов для презентации + og-картинка.
// Нужен запущенный сервер и Playwright с Chromium (в проект не входит):
//   PORT=3000 bun run start &
//   node scripts/landing-shots.cjs [http://localhost:3000]
// Результат: docs/landing-shots/*.png и src/landing/public/og.png (после — пересобрать лендинг).
const { chromium } = require('playwright');
const { mkdirSync, existsSync } = require('node:fs');
const path = require('node:path');

const BASE = process.argv[2] || 'http://localhost:3000';
const OUT = 'docs/landing-shots';
const only = process.argv[3]; // необязательный фильтр по имени файла

/** Прокрутить страницу до конца, чтобы сработали появления блоков и догрузились картинки. */
async function settle(page) {
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.6);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 90));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    await Promise.all(Array.from(document.images, (img) => (img.complete ? null : new Promise((r) => (img.onload = img.onerror = r)))));
    await document.fonts.ready;
  });
  await page.waitForTimeout(4200);
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const errors = [];

  // Скриншоты виджетов MCP для лендинга и README: docs/screens/*.png.
  // Источник — dist/ui-preview (собирает `bun scripts/ui-preview.tsx <адрес сервера>`).
  const preview = path.resolve('dist/ui-preview');
  if (existsSync(preview) && (!only || 'screens'.includes(only))) {
    const ctx = await browser.newContext({ viewport: { width: 480, height: 600 }, deviceScaleFactor: 2.5, locale: 'ru-RU' });
    const page = await ctx.newPage();
    const names = { search: '01_search', product: '02_product', cart: '03_cart', order: '04_order', stats: '05_stats' };
    for (const [view, file] of Object.entries(names)) {
      await page.goto('file://' + path.join(preview, view + '.html'));
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(1300);
      await page.screenshot({ path: `docs/screens/${file}.png`, clip: { x: 0, y: 0, width: 480, height: 600 } });
    }
    await ctx.close();
  }

  async function open(path, viewport, scale = 2) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: scale, locale: 'ru-RU' });
    const page = await ctx.newPage();
    page.on('console', (m) => m.type() === 'error' && errors.push(`${path}: ${m.text()}`));
    page.on('pageerror', (e) => errors.push(`${path}: ${e.message}`));
    page.on('requestfailed', (r) => errors.push(`${path}: request failed ${r.url()}`));
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    return { ctx, page };
  }

  /** Для снимка одного блока: липкая шапка не должна попадать в кадр. */
  async function unstick(page) {
    await page.addStyleTag({ content: '.header{position:static!important}.skip{display:none!important}' });
    await page.waitForTimeout(100);
  }

  const want = (name) => !only || name.includes(only);

  // Лендинг целиком на трёх ширинах
  for (const [w, h] of [[1440, 900], [768, 1024], [360, 780]]) {
    const name = `landing-${w}.png`;
    if (!want(name)) continue;
    const { ctx, page } = await open('/', { width: w, height: h }, w === 1440 ? 1 : 2);
    await settle(page);
    await page.screenshot({ path: `${OUT}/${name}`, fullPage: true });
    if (w === 1440) await page.screenshot({ path: `${OUT}/hero-1440.png` });
    if (w === 360) await page.screenshot({ path: `${OUT}/hero-360.png` });
    await ctx.close();
  }

  // Мастер подключения: состояние задаётся хэшем в адресе
  for (const [id, w] of [['claude-code', 1440], ['gigaagent', 1440], ['claude-code', 360], ['gigaagent', 360]]) {
    const name = `wizard-${id}-${w}.png`;
    if (!want(name)) continue;
    const { ctx, page } = await open(`/#connect/${id}`, { width: w, height: w === 360 ? 780 : 1000 });
    await settle(page);
    await unstick(page);
    await page.locator('#connect').screenshot({ path: `${OUT}/${name}` });
    await ctx.close();
  }
  if (want('wizard-check')) {
    const { ctx, page } = await open('/#connect/claude-code/check', { width: 1440, height: 1000 });
    await settle(page);
    await unstick(page);
    await page.locator('#connect').screenshot({ path: `${OUT}/wizard-check-1440.png` });
    await ctx.close();
  }
  if (want('wizard-select')) {
    const { ctx, page } = await open('/', { width: 1440, height: 1000 });
    await settle(page);
    await unstick(page);
    await page.locator('#connect').screenshot({ path: `${OUT}/wizard-select-1440.png` });
    await ctx.close();
  }

  // Макеты для презентации
  if (want('mock-banner')) {
    const { ctx, page } = await open('/mock-banner', { width: 1440, height: 1000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.locator('#banner-desktop').screenshot({ path: `${OUT}/mock-banner-desktop-1200x300.png` });
    await page.locator('#banner-mobile').screenshot({ path: `${OUT}/mock-banner-mobile-360x180.png` });
    await page.locator('#ctx-desktop').screenshot({ path: `${OUT}/mock-banner-on-wb-desktop.png` });
    await page.locator('#ctx-mobile').screenshot({ path: `${OUT}/mock-banner-on-wb-mobile.png` });
    await page.screenshot({ path: `${OUT}/mock-banner-page.png`, fullPage: true });
    await ctx.close();
  }
  if (want('mock-push')) {
    const { ctx, page } = await open('/mock-push', { width: 1000, height: 1100 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.locator('.phone').screenshot({ path: `${OUT}/mock-push.png`, omitBackground: true });
    await page.locator('#push-card').screenshot({ path: `${OUT}/mock-push-card.png` });
    await ctx.close();
  }

  // og-картинка: hero в окне 1200×630, без ленты и шапки
  if (want('og')) {
    const { ctx, page } = await open('/', { width: 1200, height: 630 }, 1);
    await page.addStyleTag({
      content: `.ribbon,.header,.skip{display:none!important}
        .hero{padding:0!important}.hero .container{width:100%!important}
        .hero__card{border-radius:0!important;min-height:630px;padding:44px 52px!important;display:grid;align-items:center}
        .hero__grid{gap:44px!important}.hero__title{font-size:66px!important}.hero__lead{font-size:19px!important}
        .hero__actions,.eyebrow{display:none!important}.urlfield{margin-top:22px!important}.hero__badges{margin-top:18px!important}
        .chat__input{display:none!important}.orb{animation:none!important}`,
    });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1900);
    await page.screenshot({ path: 'src/landing/public/og.png', clip: { x: 0, y: 0, width: 1200, height: 630 } });
    await ctx.close();
  }

  await browser.close();
  if (errors.length) {
    console.error('Ошибки в консоли/сети:\n' + errors.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`готово: ${OUT}/ — ошибок в консоли нет`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
