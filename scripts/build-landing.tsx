// Сборка лендинга «WB | MCP» в статическую папку dist/landing.
// Запуск: `bun run build:landing` (вшит в dev/start/build).
//
// Результат можно отдавать и встроенным сервером (src/server.ts → `/`),
// и как отдельный статический сайт: внутри только относительные пути.
//   dist/landing/index.html        — лендинг: HTML отрисован заранее, CSS и JS заинлайнены
//   dist/landing/mock-banner.html  — макет баннера на главной WB (для слайдов)
//   dist/landing/mock-push.html    — макет пуш-уведомления (для слайдов)
//   dist/landing/assets/*          — og.png, favicon, скриншоты прототипа
import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { App } from '../src/landing/App';
import { DESCRIPTION, SITE_URL, TITLE } from '../src/landing/config';
import { MockBanner } from '../src/landing/mocks/banner';
import { MockPush } from '../src/landing/mocks/push';

const SRC = 'src/landing';
const OUT = 'dist/landing';

const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

async function bundle(entry: string): Promise<string> {
  const b = await Bun.build({
    entrypoints: [entry],
    minify: true,
    target: 'browser',
    format: 'iife',
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  if (!b.success) {
    console.error(b.logs);
    process.exit(1);
  }
  return b.outputs[0].text();
}

/** Делит список селекторов по запятым верхнего уровня (запятые внутри :is(...) не трогает). */
function splitSelectors(list: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of list) {
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (ch === ',' && depth === 0) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

/**
 * Стили :hover применяются только там, где есть настоящий курсор: на телефоне
 * после касания кнопка не остаётся «зажатой» в состоянии наведения.
 */
function hoverOnlyWithPointer(cssText: string): string {
  return cssText.replace(/([^{}@;]*:hover[^{}]*)\{([^{}]*)\}/g, (_m, sel: string, body: string) => {
    const parts = splitSelectors(sel);
    const hover = parts.filter((s) => s.includes(':hover'));
    const rest = parts.filter((s) => !s.includes(':hover'));
    return (rest.length ? `${rest.join(',')}{${body}}` : '') + `@media (hover:hover){${hover.join(',')}{${body}}}`;
  });
}

/** Собирает и минифицирует CSS-файл (вместе с его @import). */
async function css(entry: string): Promise<string> {
  const b = await Bun.build({ entrypoints: [entry], minify: true });
  if (!b.success) {
    console.error(b.logs);
    process.exit(1);
  }
  const out = b.outputs.find((o) => o.path.endsWith('.css')) ?? b.outputs[0];
  return hoverOnlyWithPointer((await out.text()).trim());
}

const shell = await Bun.file(`${SRC}/shell.html`).text();

function page(opts: { title: string; description: string; css: string; body: string; head?: string; bodyAttrs?: string }): string {
  // Функции-заменители: в подставляемом тексте `$&` и `$1` не должны срабатывать.
  return shell
    .replace(/<!--TITLE-->/g, () => escapeAttr(opts.title))
    .replace(/<!--DESCRIPTION-->/g, () => escapeAttr(opts.description))
    .replace(/<!--SITE_URL-->/g, () => SITE_URL)
    .replace('<!--HEAD-->', () => opts.head ?? '')
    .replace('<!--CSS-->', () => opts.css)
    .replace('<!--BODY_ATTRS-->', () => opts.bodyAttrs ?? '')
    .replace('<!--BODY-->', () => opts.body);
}

await rm(OUT, { recursive: true, force: true });
await mkdir(`${OUT}/assets`, { recursive: true });

// Статика: свои файлы лендинга + скриншоты прототипа (общие с README).
await cp(`${SRC}/public`, `${OUT}/assets`, { recursive: true });
for (const f of await readdir('docs/screens')) {
  if (f.endsWith('.png')) await cp(`docs/screens/${f}`, `${OUT}/assets/${f}`);
}

// ── Лендинг ────────────────────────────────────────────────────────────────
const landingCss = await css(`${SRC}/styles/landing.css`);
// HTML вставляется в документ как есть, поэтому `</script` и `<!--` внутри
// бандла экранируем — как в scripts/build-ui.ts.
const landingJs = (await bundle(`${SRC}/client.tsx`)).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const appHtml = renderToString(<App />);

// До загрузки бандла помечаем <html class="js">: скрытые до скролла блоки
// появятся анимацией. Если скрипт так и не запустился — показываем всё через 4 с.
const bootScript =
  "<script>(function(){var d=document.documentElement,c=d.classList,done=function(){c.add('fonts')};try{Promise.all(['400 16px \"Google Sans\"','700 16px \"Google Sans\"','400 16px \"Google Sans Code\"','500 16px \"JetBrains Mono\"'].map(function(f){return document.fonts.load(f,'Жa1')})).then(done,done)}catch(e){done()}setTimeout(done,1200)})();document.documentElement.classList.add('js');setTimeout(function(){if(!window.__wbApp)document.documentElement.classList.add('reveal-all','app')},4000)</script>";

await Bun.write(
  `${OUT}/index.html`,
  page({
    title: TITLE,
    description: DESCRIPTION,
    css: landingCss,
    head: bootScript,
    body: `<div id="root">${appHtml}</div>\n<script>${landingJs}</script>`,
  }),
);

// ── Макеты для презентации ─────────────────────────────────────────────────
const mocksCss = await css(`${SRC}/styles/mocks.css`);
const mocks = [
  { file: 'mock-banner.html', title: 'Макет баннера на главной WB — WB | MCP', node: <MockBanner /> },
  { file: 'mock-push.html', title: 'Макет пуш-уведомления WB — WB | MCP', node: <MockPush /> },
];
for (const m of mocks) {
  await Bun.write(
    `${OUT}/${m.file}`,
    page({
      title: m.title,
      description: 'Макет для презентации проекта. Не является официальным материалом Wildberries.',
      css: mocksCss,
      head: '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400..700&family=Roboto:wght@400;500&display=swap">',
      body: renderToStaticMarkup(m.node),
      bodyAttrs: ' class="mockpage"',
    }),
  );
}

const size = (await Bun.file(`${OUT}/index.html`).arrayBuffer()).byteLength;
console.log(`landing built: ${OUT}/ (index.html ${(size / 1024).toFixed(0)} KB)`);
