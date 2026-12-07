// Превью гостевых вьюх без хоста: собирает их с подменённым `useApp` и
// настоящими данными тулов в dist/ui-preview/<view>.html.
// Нужен запущенный сервер: `bun scripts/ui-preview.tsx http://localhost:3000`.
// Дальше `node scripts/landing-shots.cjs` снимает с них docs/screens/*.png.
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const base = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '');
let rpcId = 0;

async function call(name: string, args: Record<string, unknown> = {}): Promise<any> {
  const res = await fetch(base + '/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++rpcId, method: 'tools/call', params: { name, arguments: args } }),
  });
  const text = await res.text();
  const line = text.split('\n').find((l) => l.startsWith('data: '));
  const json = JSON.parse(line ? line.slice(6) : text);
  if (json.error) throw new Error(name + ': ' + JSON.stringify(json.error));
  return json.result.structuredContent;
}

await fetch(base + '/reset', { method: 'POST' }).catch(() => {});
const probe = await call('search_products', { query: 'мышь', wireless: true, silent: true, maxPrice: 3000 });
// Один товар из подборки и пара соседних — в избранном, чтобы на скриншотах было видно сердечко.
await call('favorites_toggle', { id: probe.products[1].id, on: true });
await call('favorites_toggle', { id: probe.products[2].id, on: true });
const search = await call('search_products', { query: 'мышь', wireless: true, silent: true, maxPrice: 3000 });
const first = search.products[0];
const product = await call('show_product', { id: first.id });
await call('cart_add', { id: first.id, qty: 1 });
await call('cart_add', { id: search.products[1].id, qty: 2 });
const cart = await call('show_cart');
const favorites = await call('show_favorites');
const checkout = await call('checkout');
const order = await call('show_order', { id: checkout.order.id });
const orders = await call('show_orders');
const stats = await call('show_stats');
const fixtures: Record<string, unknown> = { search, product, cart, favorites, order, orders, stats };

const mock = `
import { useEffect, useState } from 'react';
export function useApp(opts) {
  const [app, setApp] = useState(null);
  useEffect(() => {
    const a = {
      ontoolresult: null,
      onhostcontextchanged: null,
      getHostContext: () => ({ theme: new URLSearchParams(location.search).get('theme') ?? 'light' }),
      callServerTool: async () => ({ structuredContent: window.__FIXTURE__, content: [] }),
      sendMessage: async () => {},
    };
    opts.onAppCreated?.(a);
    setApp(a);
    setTimeout(() => a.ontoolresult?.({ structuredContent: window.__FIXTURE__ }), 0);
  }, []);
  return { app, error: null };
}`;

const views = Object.keys(fixtures);
const b = await Bun.build({
  entrypoints: views.map((v) => `src/ui/views/${v}.tsx`),
  minify: true,
  target: 'browser',
  format: 'iife',
  plugins: [
    {
      name: 'mock-host',
      setup(build) {
        build.onResolve({ filter: /^@modelcontextprotocol\/ext-apps\/react$/ }, () => ({ path: 'mock-host', namespace: 'mock' }));
        build.onLoad({ filter: /.*/, namespace: 'mock' }, () => ({ contents: mock, loader: 'js' }));
      },
    },
  ],
});
if (!b.success) {
  console.error(b.logs);
  process.exit(1);
}

const css = await Bun.file('src/ui/styles.css').text();
const out = join('dist', 'ui-preview');
await mkdir(out, { recursive: true });
for (let i = 0; i < views.length; i++) {
  const js = (await b.outputs[i].text()).replace(/<\/script/gi, '<\\/script');
  const data = JSON.stringify(fixtures[views[i]]).replace(/</g, '\\u003c');
  await Bun.write(
    join(out, views[i] + '.html'),
    `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="color-scheme" content="light dark"><meta name="viewport" content="width=device-width,initial-scale=1">` +
      `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400..700&display=swap">` +
      `<style>${css}</style><style>body{background:light-dark(#fff,#150d22);max-width:640px;margin:0 auto;padding:12px}</style></head>` +
      `<body><div class="page"><div id="root"></div></div><script>window.__FIXTURE__=${data}</script><script>${js}</script></body></html>`,
  );
}
console.log('ui preview built: dist/ui-preview/*.html');
