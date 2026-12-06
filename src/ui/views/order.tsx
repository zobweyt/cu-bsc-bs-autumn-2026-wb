import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useApp } from '@modelcontextprotocol/ext-apps/react';
import type { App as McpApp } from '@modelcontextprotocol/ext-apps';
import { fmt, plural, ProductArt,  Loading,  useStuckNotice,  Stuck,  ViewHead,  Track,  type OrderView,  useHostTheme } from '../shared';

function OrderDetailView() {
  const [order, setOrder] = useState<OrderView | null>(null);
  const [busy, setBusy] = useState(false);

  const { app, error } = useApp({
    appInfo: { name: 'shop', version: '3.1.0' },
    capabilities: {},
    onAppCreated: (a: McpApp) => {
      a.ontoolresult = (res) => {
        const sc = (res as unknown as { structuredContent?: unknown }).structuredContent;
        setOrder((sc as { order?: OrderView } | undefined)?.order ?? null);
      };
    },
  });
  const stuck = useStuckNotice(!app && !error);

  useHostTheme(app);

  if (error) return <div className="muted">Ошибка: {error.message}</div>;
  if (!app) return stuck ? <Stuck /> : <Loading />;
  if (!order) return <div className="muted">Заказ не найден</div>;

  async function refresh() {
    setBusy(true);
    try {
      const res = await app!.callServerTool({ name: 'show_order', arguments: { id: order!.id } });
      const sc = res.structuredContent as { order: OrderView };
      setOrder(sc.order);
    } finally {
      setBusy(false);
    }
  }

  const count = order.items.reduce((n, it) => n + it.qty, 0);

  return (
    <>
      <ViewHead title={`Заказ ${order.id}`} sub={`${order.date} · ${count} ${plural(count, ['товар', 'товара', 'товаров'])}`} />
      <div className="panel">
        <div className="status-row">
          <div>
            <div className="status-label">{order.stageLabel}</div>
            <div className="status-sub">{order.eta ? `Прибудет ${order.eta}` : 'Оформлен на стороне WB'}</div>
          </div>
          <button className="btn-small" disabled={busy} onClick={refresh}>
            {busy ? 'Обновляем…' : 'Обновить'}
          </button>
        </div>
        <Track stage={order.stage} />
        <span className="pill pill-mock">Тестовый заказ · деньги не списаны</span>
      </div>
      <div className="panel">
        <h2>Состав заказа</h2>
        {order.items.map((it) => (
          <div className="card" key={it.id} data-flat="">
            <ProductArt title={it.title} seed={it.id} />
            <div className="card-info">
              <div className="card-title">{it.title}</div>
              <div className="card-meta">
                {it.qty} шт × {fmt(it.price)}
              </div>
            </div>
            <div className="price">{fmt(it.price * it.qty)}</div>
          </div>
        ))}
        <div className="summary">
          <div className="summary-row summary-total">
            <span>Итого</span>
            <span className="total-value">{fmt(order.total)}</span>
          </div>
        </div>
        <p className="note">Источник заказа: ассистент · оформление, оплата и чек — на стороне WB</p>
      </div>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<OrderDetailView />);
