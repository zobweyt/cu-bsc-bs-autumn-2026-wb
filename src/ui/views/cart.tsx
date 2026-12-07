import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useApp } from '@modelcontextprotocol/ext-apps/react';
import type { App as McpApp } from '@modelcontextprotocol/ext-apps';
import {
  fmt,
  plural,
  deliveryDate,
  Empty,
  CartIcon,
  CheckBadge,
  FavButton,
  TrashIcon,
  WalletIcon,
  ProductArt,
  Loading,
  useStuckNotice,
  Stuck,
  ViewHead,
  ErrorBox,
  Stepper,
  type Cart,
  type CartLine,
  useHostTheme,
} from '../shared';

const EMPTY: Cart = { lines: [], total: 0, count: 0 };

function CartView() {
  const [cart, setCart] = useState<Cart>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [doneId, setDoneId] = useState('');

  const { app, error } = useApp({
    appInfo: { name: 'shop', version: '3.2.0' },
    capabilities: {},
    onAppCreated: (a: McpApp) => {
      a.ontoolresult = (res) => {
        const sc = (res as unknown as { structuredContent?: unknown }).structuredContent;
        setCart((sc as { cart?: Cart } | undefined)?.cart ?? EMPTY);
        setBusy(false);
      };
    },
  });
  const stuck = useStuckNotice(!app && !error);

  useHostTheme(app);

  if (error) return <div className="muted">Ошибка: {error.message}</div>;
  if (!app) return stuck ? <Stuck /> : <Loading />;

  async function upd(id: string, qty: number) {
    if (busy) return;
    setBusy(true);
    try {
      const res = await app!.callServerTool({ name: 'cart_update', arguments: { id, qty: Math.max(0, qty) } });
      const sc = res.structuredContent as { cart?: Cart } | undefined;
      setCart(sc?.cart ?? EMPTY);
    } finally {
      setBusy(false);
    }
  }

  // Сердечко в строке корзины: отмечаем сразу, откатываем, если сервер отказал.
  async function fav(l: CartLine) {
    const on = !l.favorite;
    const mark = (value: boolean) =>
      setCart((c) => ({ ...c, lines: c.lines.map((x) => (x.id === l.id ? { ...x, favorite: value } : x)) }));
    mark(on);
    try {
      const res = await app!.callServerTool({ name: 'favorites_toggle', arguments: { id: l.id, on } });
      if (res.isError) mark(!on);
    } catch {
      mark(!on);
    }
  }

  async function pay() {
    if (busy || !cart.lines.length) return;
    setBusy(true);
    setErr('');
    try {
      const res = await app!.callServerTool({ name: 'checkout', arguments: {} });
      if (res.isError) {
        const first = res.content[0];
        throw new Error(first && first.type === 'text' ? first.text : 'Не удалось перейти к оформлению');
      }
      const sc = res.structuredContent as { order: { id: string } };
      setDoneId(sc.order.id);
      setCart(EMPTY);
      await app!.sendMessage({
        role: 'user',
        content: [{ type: 'text', text: `Я перешёл к оформлению в WB, заказ ${sc.order.id}. Покажи статус заказа.` }],
      });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  const savings = cart.lines.reduce((n, l) => n + (l.oldPrice - l.price) * l.qty, 0);
  const showOrder = () =>
    app!.sendMessage({ role: 'user', content: [{ type: 'text', text: `Покажи статус заказа ${doneId}.` }] });

  return (
    <>
      <ViewHead
        title="Корзина"
        sub={cart.lines.length ? `${cart.count} ${plural(cart.count, ['товар', 'товара', 'товаров'])} на ${fmt(cart.total)}` : undefined}
      />
      {doneId && (
        <div className="panel success" role="status">
          <span className="success-icon" aria-hidden="true">
            <CheckBadge />
          </span>
          <div className="success-text">
            <b>Корзина передана в оформление WB</b>
            <span>Заказ {doneId} · тестовый, деньги не списаны</span>
          </div>
          <button className="btn-small" onClick={showOrder}>
            Статус заказа
          </button>
        </div>
      )}
      {!cart.lines.length ? (
        !doneId && <Empty icon={<CartIcon />} title="Корзина пуста" hint="Попросите ассистента подобрать товар — например, «беспроводная мышь до 3 000 ₽»." />
      ) : (
        <div className="cart">
          <div className="panel cart-list">
            <h2>Товары</h2>
            {cart.lines.map((l) => (
              <div className="crow" key={l.id}>
                <ProductArt title={l.title} seed={l.id} image={l.image} />
                <div className="crow-info">
                  <p className="crow-title">{l.title}</p>
                  <p className="crow-variant">{l.brand}</p>
                  <p className="crow-date">{deliveryDate(l.deliveryDays)}</p>
                  <div className="crow-controls">
                    <Stepper qty={l.qty} disabled={busy} onChange={(q) => upd(l.id, q)} />
                    <FavButton on={l.favorite} title={l.title} onToggle={() => fav(l)} className="fav-plain" />
                    <button
                      type="button"
                      className="icon-btn"
                      disabled={busy}
                      onClick={() => upd(l.id, 0)}
                      aria-label={`Убрать ${l.title} из корзины`}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>
                <div className="crow-price">
                  <span className="price-hot">
                    <WalletIcon />
                    {fmt(l.price * l.qty)}
                  </span>
                  {l.oldPrice > l.price && <span className="price-old">{fmt(l.oldPrice * l.qty)}</span>}
                </div>
              </div>
            ))}
          </div>
          <div className="panel cart-summary">
            <h2>Товаров в заказе: {cart.count}</h2>
            <div className="thumbs">
              {cart.lines.map((l) => (
                <ProductArt key={l.id} title={l.title} seed={l.id} image={l.image} />
              ))}
            </div>
            {savings > 0 && (
              <p className="cart-save">
                <span>Выгода по скидкам</span>
                <span>−{fmt(savings)}</span>
              </p>
            )}
            <button className="btn btn-pay" disabled={busy} onClick={pay}>
              <span>{busy ? 'Передаём в WB…' : 'Перейти к оформлению в WB'}</span>
              <span className="btn-pay-sum">
                <WalletIcon />
                {fmt(cart.total)}
              </span>
            </button>
            <p className="note">Подтверждение, оплата и чек — на стороне WB. Тестовый режим: переход имитируется, деньги не списываются</p>
            {err && <ErrorBox message={err} />}
          </div>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')!).render(<CartView />);
