import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useApp } from '@modelcontextprotocol/ext-apps/react';
import type { App as McpApp } from '@modelcontextprotocol/ext-apps';
import { fmt, plural, Empty, BoxIcon, Track, OrderStatus, OrderThumbs, orderHeadline, Loading, useStuckNotice, Stuck, ViewHead, type OrderItem, type OrderView, useHostTheme } from '../shared';

type OrderListItem = {
  id: string;
  date: string;
  total: number;
  stage: number;
  stageLabel: string;
  items: OrderItem[];
  eta: string | null;
  etaDay: string | null;
};

function OrdersView() {
  const [list, setList] = useState<OrderListItem[]>([]);
  const [opened, setOpened] = useState<Record<string, OrderView>>({});
  const [busyId, setBusyId] = useState('');

  const { app, error } = useApp({
    appInfo: { name: 'shop', version: '3.2.0' },
    capabilities: {},
    onAppCreated: (a: McpApp) => {
      a.ontoolresult = (res) => {
        const sc = (res as unknown as { structuredContent?: unknown }).structuredContent;
        setList((sc as { orders?: OrderListItem[] } | undefined)?.orders ?? []);
      };
    },
  });
  const stuck = useStuckNotice(!app && !error);

  useHostTheme(app);

  if (error) return <div className="muted">Ошибка: {error.message}</div>;
  if (!app) return stuck ? <Stuck /> : <Loading />;

  async function toggle(o: OrderListItem) {
    if (opened[o.id]) {
      setOpened((prev) => {
        const next = { ...prev };
        delete next[o.id];
        return next;
      });
      return;
    }
    setBusyId(o.id);
    try {
      const res = await app!.callServerTool({ name: 'show_order', arguments: { id: o.id } });
      const sc = res.structuredContent as { order: OrderView };
      setOpened((prev) => ({ ...prev, [o.id]: sc.order }));
    } finally {
      setBusyId('');
    }
  }

  const active = list.filter((o) => o.stage < 3).length;

  if (!list.length) {
    return (
      <>
        <ViewHead title="Заказы" />
        <Empty icon={<BoxIcon />} title="Заказов пока нет" hint="Соберите корзину и перейдите к оформлению в WB — заказ появится здесь." />
      </>
    );
  }

  return (
    <>
      <ViewHead title="Заказы" sub={`Всего ${list.length} · в пути и сборке: ${active}`} />
      {list.map((o) => {
        const count = o.items.reduce((n, it) => n + it.qty, 0);
        const open = opened[o.id];
        return (
          <div className="panel order-item" key={o.id}>
            <div className="status-row">
              <div>
                <div className="dlv-title">{orderHeadline(o)}</div>
                <div className="status-sub">
                  {o.id} · от {o.date} · {count} {plural(count, ['товар', 'товара', 'товаров'])}
                </div>
              </div>
              <div className="order-sum">{fmt(o.total)}</div>
            </div>
            <OrderThumbs items={o.items} />
            <div className="order-foot">
              <OrderStatus stage={o.stage} label={o.stageLabel} />
              <button className="btn-link" disabled={busyId === o.id} onClick={() => toggle(o)} aria-expanded={!!open}>
                {open ? 'Свернуть' : busyId === o.id ? 'Загружаем…' : 'Детали'}
              </button>
            </div>
            {open && (
              <div className="order-details">
                <Track stage={open.stage} />
                {open.items.map((it) => (
                  <div className="list-row" key={it.id}>
                    <div className="list-info">
                      <div className="list-title">{it.title}</div>
                      <div className="list-sub">
                        {it.qty} шт × {fmt(it.price)}
                      </div>
                    </div>
                    <div className="list-sum">{fmt(it.price * it.qty)}</div>
                  </div>
                ))}
                <p className="note">Тестовый заказ · деньги не списаны</p>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

createRoot(document.getElementById('root')!).render(<OrdersView />);
