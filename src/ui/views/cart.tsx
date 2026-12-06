import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useApp } from '@modelcontextprotocol/ext-apps/react';
import type { App as McpApp } from '@modelcontextprotocol/ext-apps';
import { fmt, plural, Empty, CartIcon, CheckBadge, ProductArt, Loading,  useStuckNotice,  Stuck,  ViewHead,  ErrorBox,  Stepper,  type Cart,  useHostTheme } from '../shared';

const EMPTY: Cart = { lines: [], total: 0, count: 0 };

function CartView() {
  const [cart, setCart] = useState<Cart>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [doneId, setDoneId] = useState('');

  const { app, error } = useApp({
    appInfo: { name: 'shop', version: '3.1.0' },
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
        <div className="panel">
          {cart.lines.map((l) => (
            <div className="card" key={l.id} data-flat="">
              <ProductArt title={l.title} seed={l.id} />
              <div className="card-info">
                <div className="card-title">{l.title}</div>
                <div className="card-meta">
                  {fmt(l.price)} / шт
                  {l.oldPrice > l.price && <span className="price-old">{fmt(l.oldPrice)}</span>}
                </div>
                <Stepper qty={l.qty} disabled={busy} onChange={(q) => upd(l.id, q)} />
              </div>
              <div className="card-side">
                <div className="price">{fmt(l.price * l.qty)}</div>
                <button className="btn-link btn-remove" disabled={busy} onClick={() => upd(l.id, 0)} aria-label={`Убрать ${l.title} из корзины`}>
                  Убрать
                </button>
              </div>
            </div>
          ))}
          <div className="summary">
            {savings > 0 && (
              <div className="summary-row summary-save">
                <span>Выгода по скидкам</span>
                <span>−{fmt(savings)}</span>
              </div>
            )}
            <div className="summary-row summary-total">
              <span>Итого</span>
              <span className="total-value">{fmt(cart.total)}</span>
            </div>
          </div>
          <button className="btn btn-lg" disabled={busy} onClick={pay}>
            {busy ? 'Передаём в WB…' : 'Перейти к оформлению в WB'}
          </button>
          <p className="note">Подтверждение, оплата и чек — на стороне WB. Тестовый режим: переход имитируется, деньги не списываются</p>
          {err && <ErrorBox message={err} />}
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')!).render(<CartView />);
