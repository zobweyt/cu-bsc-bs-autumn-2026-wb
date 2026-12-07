import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useApp } from '@modelcontextprotocol/ext-apps/react';
import type { App as McpApp } from '@modelcontextprotocol/ext-apps';
import { Empty, CartIcon, ProductCard, Loading, Stuck, ViewHead, useStuckNotice, useHostTheme, type Product } from '../shared';

type Result = { conditions: string[]; exact: boolean; products: Product[] };
const EMPTY: Result = { conditions: [], exact: true, products: [] };

function SearchView() {
  const [result, setResult] = useState<Result>(EMPTY);
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [favBusy, setFavBusy] = useState<Record<string, boolean>>({});

  const { app, error } = useApp({
    appInfo: { name: 'shop', version: '3.2.0' },
    capabilities: {},
    onAppCreated: (a: McpApp) => {
      a.ontoolresult = (res) => {
        const sc = (res as unknown as { structuredContent?: Partial<Result> }).structuredContent;
        setResult({ ...EMPTY, ...sc, products: sc?.products ?? [] });
      };
    },
  });
  const stuck = useStuckNotice(!app && !error);
  useHostTheme(app);

  if (error) return <div className="muted">Ошибка: {error.message}</div>;
  if (!app) return stuck ? <Stuck /> : <Loading />;

  const { conditions, exact, products } = result;

  async function add(p: Product) {
    setBusy((b) => ({ ...b, [p.id]: true }));
    try {
      await app!.callServerTool({ name: 'cart_add', arguments: { id: p.id, qty: 1 } });
      setAdded((a) => ({ ...a, [p.id]: true }));
    } finally {
      setBusy((b) => ({ ...b, [p.id]: false }));
    }
  }

  async function fav(p: Product) {
    const on = !p.favorite;
    const mark = (value: boolean) =>
      setResult((r) => ({ ...r, products: r.products.map((x) => (x.id === p.id ? { ...x, favorite: value } : x)) }));
    setFavBusy((b) => ({ ...b, [p.id]: true }));
    mark(on);
    try {
      const res = await app!.callServerTool({ name: 'favorites_toggle', arguments: { id: p.id, on } });
      if (res.isError) mark(!on);
    } catch {
      mark(!on);
    } finally {
      setFavBusy((b) => ({ ...b, [p.id]: false }));
    }
  }

  const sub = !products.length
    ? 'Ничего не найдено'
    : exact
      ? `Подходят под запрос: ${products.length}`
      : 'Полностью подходящих нет — ближайшие варианты';

  // Просим ассистента открыть карточку: вьюха сама другой тул не показывает.
  const details = (p: Product) =>
    app!.sendMessage({ role: 'user', content: [{ type: 'text', text: `Покажи карточку товара «${p.title}» (#${p.id}).` }] });

  return (
    <>
      <ViewHead title="Подбор" sub={sub} />
      {conditions.length > 0 && (
        <ul className="conditions" aria-label="Условия покупателя">
          {conditions.map((c) => (
            <li key={c} className="condition">
              {c}
            </li>
          ))}
        </ul>
      )}
      {!products.length && (
        <Empty icon={<CartIcon />} title="По этим условиям ничего нет" hint="Попробуйте ослабить одно из условий — например, поднять бюджет." />
      )}
      <div className="product-grid">
        {products.map((p, i) => (
          <ProductCard
            key={p.id}
            p={p}
            index={i}
            inCart={!!added[p.id]}
            adding={!!busy[p.id]}
            favBusy={!!favBusy[p.id]}
            onAdd={() => add(p)}
            onFav={() => fav(p)}
            onOpen={() => details(p)}
          />
        ))}
      </div>
      {products.length > 0 && <p className="meta-line foot-line">Данные из каталога WB · тестовый каталог</p>}
    </>
  );
}

createRoot(document.getElementById('root')!).render(<SearchView />);
