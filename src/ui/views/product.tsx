import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useApp } from '@modelcontextprotocol/ext-apps/react';
import type { App as McpApp } from '@modelcontextprotocol/ext-apps';
import { fmt, fmtRating, deliveryDate, ProductArt, ViewHead, plural, Star, BoxIcon, CartIcon, FavButton, Stock, Loading, Stuck, ErrorBox, useStuckNotice, useHostTheme, type Product } from '../shared';

function ProductView() {
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);
  const [buying, setBuying] = useState(false);
  const [more, setMore] = useState(false);
  const [err, setErr] = useState('');

  const { app, error } = useApp({
    appInfo: { name: 'shop', version: '3.2.0' },
    capabilities: {},
    onAppCreated: (a: McpApp) => {
      a.ontoolresult = (res) => {
        const sc = (res as unknown as { structuredContent?: unknown }).structuredContent;
        setProduct((sc as { product?: Product } | undefined)?.product ?? null);
        setQty(1);
        setAdded(false);
      };
    },
  });
  const stuck = useStuckNotice(!app && !error);
  useHostTheme(app);

  if (error) return <div className="muted">Ошибка: {error.message}</div>;
  if (!app) return stuck ? <Stuck /> : <Loading />;
  if (!product) return <div className="muted">Товар не найден</div>;

  const delivery = deliveryDate(product.deliveryDays);

  async function add() {
    setBusy(true);
    try {
      await app!.callServerTool({ name: 'cart_add', arguments: { id: product!.id, qty } });
      setAdded(true);
      setQty(1);
      setTimeout(() => setAdded(false), 1500);
    } finally {
      setBusy(false);
    }
  }

  async function fav() {
    const on = !product!.favorite;
    setProduct((p) => (p ? { ...p, favorite: on } : p));
    try {
      const res = await app!.callServerTool({ name: 'favorites_toggle', arguments: { id: product!.id, on } });
      if (res.isError) setProduct((p) => (p ? { ...p, favorite: !on } : p));
    } catch {
      setProduct((p) => (p ? { ...p, favorite: !on } : p));
    }
  }

  async function buyNow() {
    setBuying(true);
    setErr('');
    try {
      await app!.callServerTool({ name: 'cart_add', arguments: { id: product!.id, qty } });
      const res = (await app!.callServerTool({ name: 'checkout', arguments: {} })) as {
        isError?: boolean;
        content?: { type: string; text?: string }[];
        structuredContent?: { order?: { id: string } };
      };
      if (res?.isError) {
        const first = res?.content?.[0];
        throw new Error((first && first.text) || 'Не удалось перейти к оформлению');
      }
      const id = res?.structuredContent?.order?.id;
      await app!.sendMessage({
        role: 'user',
        content: [
          {
            type: 'text',
            text: id
              ? `Я оформил ${product!.title} в WB, заказ ${id}. Покажи статус заказа.`
              : `Я оформил ${product!.title} в WB.`,
          },
        ],
      });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBuying(false);
    }
  }

  const article = product.id;
  const rows = [
    ...product.specs,
    { key: 'delivery', label: 'Доставка', value: `${delivery} (${product.deliveryDays} дн.)` },
    { key: 'return', label: 'Возврат', value: '14 дней, по правилам WB' },
    { key: 'article', label: 'Артикул', value: article },
  ];
  const shown = more ? rows : rows.slice(0, 4);

  return (
    <>
      <ViewHead title="Товар" sub={`${product.tags[0] ?? 'Каталог'} · ${article}`} />
      <div className="product-page">
        <div className="panel product-detail">
          <div className="hero-media">
            <ProductArt title={product.title} seed={product.id} image={product.image} className="art-hero" />
            <FavButton on={product.favorite} title={product.title} onToggle={fav} />
            {product.discount >= 15 && <span className="sale">Распродажа</span>}
          </div>
          <div className="brand-row">
            <span className="brand-pill">{product.brand}</span>
            <Stock left={product.stock} />
          </div>
          <h2>{product.title}</h2>
          <div className="rating-line">
            <span className="rating">
              <Star />
              <b>{fmtRating(product.rating)}</b>
              <span>
                ({product.reviews.toLocaleString('ru-RU')} {plural(product.reviews, ['оценка', 'оценки', 'оценок'])})
              </span>
            </span>
          </div>
          <dl className="specs">
            {product.specs.length === 0 && <p className="meta-line">Характеристик в данных карточки нет</p>}
            {shown.map((sp) => (
              <div className="spec" key={sp.key}>
                <dt className="spec-name">{sp.label}</dt>
                <span className="spec-dots" aria-hidden="true" />
                <dd className="spec-value">{sp.value}</dd>
              </div>
            ))}
          </dl>
          {rows.length > 4 && (
            <button className="btn-link" onClick={() => setMore((v) => !v)} aria-expanded={more}>
              {more ? 'Свернуть' : `Все характеристики (${rows.length})`}
            </button>
          )}
        </div>

        <div className="panel buybox">
          <div className="prices">
            <span className="price-wallet">{fmt(product.price)}</span>
            {product.oldPrice > product.price && <span className="price-old">{fmt(product.oldPrice)}</span>}
          </div>
          <p className="delivery-line">
            <BoxIcon /> Доставка {delivery}
          </p>
          <div className="buy-row">
            <div className="stepper">
              <button aria-label="Убавить" disabled={busy || buying || qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>
                −
              </button>
              <span className="qty">{qty}</span>
              <button aria-label="Прибавить" disabled={busy || buying} onClick={() => setQty((q) => Math.min(99, q + 1))}>
                +
              </button>
            </div>
            <button className={'btn btn-lg' + (added ? ' btn-done' : '')} disabled={busy || buying} onClick={add}>
              <CartIcon />
              {busy ? 'Добавляем…' : added ? 'Добавлено' : `В корзину · ${fmt(product.price * qty)}`}
            </button>
          </div>
          <button className="btn-secondary" disabled={busy || buying} onClick={buyNow}>
            {buying ? 'Передаём в WB…' : 'Оформить в WB сразу'}
          </button>
          {err && <ErrorBox message={err} />}
          <p className="note">Оформление и оплата — на стороне WB. Тестовый каталог: переход имитируется, деньги не списываются</p>
        </div>
      </div>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<ProductView />);
