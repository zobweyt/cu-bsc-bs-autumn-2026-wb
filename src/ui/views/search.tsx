import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useApp } from '@modelcontextprotocol/ext-apps/react';
import type { App as McpApp } from '@modelcontextprotocol/ext-apps';
import {
  fmt,
  fmtRating,
  deliveryDate,
  plural,
  Star,
  TruckIcon,
  Empty,
  CartIcon,
  Checks,
  ProductArt,
  Loading,
  Stuck,
  ViewHead,
  useStuckNotice,
  useHostTheme,
  type SearchHit,
} from '../shared';

type Result = { conditions: string[]; exact: boolean; products: SearchHit[] };
const EMPTY: Result = { conditions: [], exact: true, products: [] };

function SearchView() {
  const [result, setResult] = useState<Result>(EMPTY);
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<Record<string, boolean>>({});

  const { app, error } = useApp({
    appInfo: { name: 'shop', version: '3.1.0' },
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

  async function add(p: SearchHit) {
    setBusy((b) => ({ ...b, [p.id]: true }));
    try {
      await app!.callServerTool({ name: 'cart_add', arguments: { id: p.id, qty: 1 } });
      setAdded((a) => ({ ...a, [p.id]: true }));
    } finally {
      setBusy((b) => ({ ...b, [p.id]: false }));
    }
  }

  const sub = !products.length
    ? 'Ничего не найдено'
    : exact
      ? `Подходят под все условия: ${products.length}`
      : 'Полностью подходящих нет — ближайшие варианты';

  // Просим ассистента открыть карточку: вьюха сама другой тул не показывает.
  const details = (p: SearchHit) =>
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
        {products.map((p, i) => {
          const done = !!added[p.id];
          const loading = !!busy[p.id];
          const met = p.checks.filter((c) => c.ok === true).length;
          const all = p.checks.length;
          const full = all > 0 && met === all;
          return (
            <article className={'product-card' + (full ? ' product-card-full' : '')} key={p.id} style={{ animationDelay: i * 70 + 'ms' }}>
              <div className="product-media">
                <ProductArt title={p.title} seed={p.id} />
                {all > 0 && (
                  <span className={'match ' + (full ? 'match-full' : 'match-part')}>
                    {full ? 'Все условия' : `${met} из ${all} условий`}
                  </span>
                )}
              </div>
              <div className="product-body">
                <div className="prices">
                  <span className="price-hot">{fmt(p.price)}</span>
                  <span className="price-old">{fmt(p.oldPrice)}</span>
                  <span className="badge-discount">−{p.discount}%</span>
                </div>
                <h3 className="product-title">
                  <b>{p.brand}</b> {p.title}
                </h3>
                <Checks checks={p.checks} />
                <div className="product-meta">
                  <span className="rating">
                    <Star />
                    <b>{fmtRating(p.rating)}</b>
                    <span>
                      ({p.reviews.toLocaleString('ru-RU')} {plural(p.reviews, ['оценка', 'оценки', 'оценок'])})
                    </span>
                  </span>
                  <span className="delivery">
                    <TruckIcon /> {deliveryDate(p.deliveryDays)}
                  </span>
                </div>
                <div className="product-actions">
                  <button
                    className={'btn' + (done ? ' btn-done' : '')}
                    disabled={done || loading}
                    onClick={() => add(p)}
                    aria-label={done ? `${p.title} уже в корзине` : `Добавить ${p.title} в корзину`}
                  >
                    <CartIcon />
                    {done ? 'В корзине' : loading ? 'Добавляем…' : 'В корзину'}
                  </button>
                  <button className="btn-link" onClick={() => details(p)}>
                    Подробнее
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {products.length > 0 && <p className="meta-line foot-line">Данные из каталога WB · тестовый каталог</p>}
    </>
  );
}

createRoot(document.getElementById('root')!).render(<SearchView />);
