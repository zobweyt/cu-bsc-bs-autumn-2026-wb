import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useApp } from '@modelcontextprotocol/ext-apps/react';
import type { App as McpApp } from '@modelcontextprotocol/ext-apps';
import { LuRefreshCw } from 'react-icons/lu';
import { fmt, plural, ProductArt, Loading, useStuckNotice, Stuck, ViewHead, Track, OrderStatus, OrderThumbs, orderHeadline, type OrderView, useHostTheme } from '../shared';

function OrderDetailView() {
  const [order, setOrder] = useState<OrderView | null>(null);
  const [busy, setBusy] = useState(false);

  const { app, error } = useApp({
    appInfo: { name: 'shop', version: '3.2.0' },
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
      <ViewHead title="Доставка" sub={`Заказ ${order.id} · от ${order.date}`} />
      <div className="panel dlv">
        <div className="dlv-head">
          <div>
            <h2 className="dlv-title">{orderHeadline(order)}</h2>
            <OrderStatus stage={order.stage} label={order.stageLabel} />
          </div>
          <button type="button" className="icon-btn dlv-refresh" disabled={busy} onClick={refresh} aria-label="Обновить статус заказа">
            <LuRefreshCw size={18} aria-hidden="true" className={busy ? 'spin' : ''} />
          </button>
        </div>
        <OrderThumbs items={order.items} />
        <Track stage={order.stage} />
        <p className="dlv-note">Тестовый заказ · деньги не списаны</p>
      </div>
      <div className="panel">
        <h2>Товары</h2>
        {order.items.map((it) => (
          <div className="crow" key={it.id}>
            <ProductArt title={it.title} seed={it.id} image={it.image} />
            <div className="crow-info">
              <p className="crow-title">{it.title}</p>
              <p className="crow-variant">{it.brand}</p>
              <p className="crow-date">
                {it.qty} шт × {fmt(it.price)}
              </p>
            </div>
            <div className="crow-price">
              <span className="price-plain">{fmt(it.price * it.qty)}</span>
            </div>
          </div>
        ))}
        <div className="summary">
          <div className="summary-row">
            <span>
              Товары, {count} {plural(count, ['штука', 'штуки', 'штук'])}
            </span>
            <span>{fmt(order.total)}</span>
          </div>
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
