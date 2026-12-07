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
  await page.waitForTimeout(5200);
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const errors = [];

  // Скриншоты виджетов MCP для лендинга и README: docs/screens/*.png.
  // Источник — dist/ui-preview (собирает `bun scripts/ui-preview.tsx <адрес сервера>`).
  const preview = path.resolve('dist/ui-preview');
  if (existsSync(preview) && (!only || 'screens'.includes(only))) {
    // Кадр всегда 1200×1500 (4:5). Ширину окна подбираем так, чтобы виджет помещался целиком:
    // если на 480px он выше кадра, окно расширяется, а масштаб уменьшается. Короткий виджет центрируется.
    const names = { search: '01_search', product: '02_product', cart: '03_cart', order: '04_order', stats: '05_stats', favorites: '06_favorites' };
    for (const [view, file] of Object.entries(names)) {
      let width = 480;
      for (; width <= 1040; width += 20) {
        const ctx = await browser.newContext({ viewport: { width, height: width * 1.25 }, deviceScaleFactor: 1200 / width, locale: 'ru-RU' });
        const page = await ctx.newPage();
        await page.goto('file://' + path.join(preview, view + '.html'));
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(1300);
        const height = await page.evaluate(() => Math.ceil(document.getElementById('root').getBoundingClientRect().bottom));
        if (height + 12 <= width * 1.25 || width === 1040) {
          if (height + 12 > width * 1.25) errors.push(`screens/${view}: не помещается в кадр (${height}px при ширине ${width}px)`);
          const top = await page.evaluate(() => Math.floor(document.getElementById('root').getBoundingClientRect().top));
          const pad = Math.max(0, Math.floor((width * 1.25 - (height - top)) / 2) - top);
          await page.addStyleTag({ content: `html{padding-top:${pad}px}` });
          await page.screenshot({ path: `docs/screens/${file}.png`, clip: { x: 0, y: 0, width, height: width * 1.25 } });
          await ctx.close();
          break;
        }
        await ctx.close();
      }
    }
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
    const { ctx, page } = await open('/mock-push', { width: 2200, height: 1400 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, (img) => (img.complete ? null : new Promise((r) => (img.onload = img.onerror = r)))));
    });
    await page.waitForTimeout(400);
    // общий вид для слайда и каждый телефон отдельно (фон прозрачный)
    await page.locator('#push-overview').screenshot({ path: `${OUT}/mock-push-overview.png` });
    for (let i = 1; i <= 4; i++) {
      await page.locator(`#iphone-${i}`).screenshot({ path: `${OUT}/mock-push-iphone-${i}.png`, omitBackground: true });
      await page.locator(`#pixel-${i}`).screenshot({ path: `${OUT}/mock-push-pixel-${i}.png`, omitBackground: true });
    }
    await ctx.close();
  }

  // og-картинка 1200×630: отдельная композиция — вордмарк, заголовок, адрес и окно чата с лендинга.
  if (want('og')) {
    const { ctx, page } = await open('/', { width: 1440, height: 1000 }, 2);
    await page.addStyleTag({ content: '.hero__card{zoom:1!important}.hero__visual{transform:none!important}' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(6800);
    const chat = (await page.locator('.chat').screenshot({ omitBackground: true })).toString('base64');
    await ctx.close();

    const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    await og.setContent(`<!doctype html><html lang="ru"><head><meta charset="utf-8">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400..700&family=JetBrains+Mono:wght@500;600&display=swap">
      <style>
        *{box-sizing:border-box;margin:0}
        body{width:1200px;height:630px;overflow:hidden;position:relative;color:#fff;font-family:'Google Sans',system-ui,sans-serif;
          background:radial-gradient(90% 80% at 0% 0%,#f55ad2 0%,rgba(245,90,210,0) 60%),radial-gradient(80% 110% at 100% 100%,#5a0be0 0%,rgba(90,11,224,0) 62%),linear-gradient(118deg,#ed3cca 0%,#c927dd 38%,#9a10f0 72%,#7a08f5 100%)}
        .orb{position:absolute;border-radius:50%}
        .s{background:radial-gradient(circle at 32% 28%,#ffd9f6 0%,#f472d6 28%,#b21fe6 62%,#5a0bd0 100%);box-shadow:0 30px 60px rgba(60,6,130,.35)}
        .g{background:radial-gradient(circle at 30% 26%,rgba(255,255,255,.75),rgba(255,255,255,.12) 55%,rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.4)}
        .ring{border:1.5px solid rgba(255,255,255,.22)}
        .copy{position:absolute;left:64px;top:60px;width:560px;height:510px;display:flex;flex-direction:column}
        .mark{display:flex;align-items:center;gap:16px;font-size:44px;font-weight:700;letter-spacing:-.03em}
        .mark i{width:2px;height:36px;background:rgba(255,255,255,.45);border-radius:2px}
        .mark b{font:600 30px 'JetBrains Mono',monospace;letter-spacing:.04em;color:rgba(255,255,255,.92)}
        h1{margin-top:auto;font-size:76px;line-height:1;font-weight:700;letter-spacing:-.035em}
        p{margin-top:22px;font-size:25px;line-height:1.35;color:rgba(255,255,255,.9);max-width:520px}
        .url{margin-top:30px;margin-bottom:6px;align-self:flex-start;padding:15px 24px;border-radius:18px;background:#fff;color:#1f1a2b;
          font:600 23px 'JetBrains Mono',monospace;box-shadow:0 18px 44px rgba(46,8,104,.35)}
        .shot{position:absolute;left:668px;top:54px;width:600px;border-radius:30px;box-shadow:0 40px 90px rgba(46,8,104,.5);transform:rotate(2.2deg);transform-origin:0 0}
      </style></head><body>
      <span class="orb ring" style="width:520px;height:520px;left:-260px;top:330px"></span>
      <span class="orb s" style="width:150px;height:150px;left:560px;top:-70px"></span>
      <span class="orb g" style="width:64px;height:64px;left:596px;top:400px"></span>
      <span class="orb s" style="width:230px;height:230px;left:1050px;top:500px"></span>
      <img class="shot" src="data:image/png;base64,${chat}" alt="">
      <div class="copy">
        <div class="mark">WB<i></i><b>MCP</b></div>
        <h1>WB в вашем ИИ‑ассистенте</h1>
        <p>Подбор товаров по вашим условиям, корзина и переход к оформлению — прямо в чате</p>
        <div class="url">wb-ai-lab.vercel.app/mcp</div>
      </div></body></html>`);
    await og.evaluate(() => document.fonts.ready);
    await og.waitForTimeout(400);
    await og.screenshot({ path: 'src/landing/public/og.png' });
    await og.close();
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
