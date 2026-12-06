import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useApp } from '@modelcontextprotocol/ext-apps/react';
import type { App as McpApp } from '@modelcontextprotocol/ext-apps';
import { fmt, plural, Empty, BoxIcon, Track,  Loading,  useStuckNotice,  Stuck,  ViewHead,  type OrderView,  useHostTheme } from '../shared';

type OrderListItem = {
  id: string;
  date: string;
  total: number;
  stage: number;
  stageLabel: string;
  items: { qty: number }[];
  eta: string | null;
};

function OrdersView() {
  const [list, setList] = useState<OrderListItem[]>([]);
  const [opened, setOpened] = useState<Record<string, OrderView>>({});
  const [busyId, setBusyId] = useState('');

  const { app, error } = useApp({
    appInfo: { name: 'shop', version: '3.1.0' },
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
                <div className="order-id">{o.id}</div>
                <div className="status-sub">
                  {o.date} · {count} {plural(count, ['товар', 'товара', 'товаров'])}
                  {o.eta ? ` · прибудет ${o.eta}` : ''}
                </div>
              </div>
              <div className="order-sum">{fmt(o.total)}</div>
            </div>
            <div className="order-foot">
              <span className={'pill' + (o.stage >= 3 ? ' pill-done' : '')}>{o.stageLabel}</span>
              <span className="mini-track" aria-hidden="true">
                {[0, 1, 2, 3].map((n) => (
                  <i key={n} className={n <= o.stage ? 'on' : ''} />
                ))}
              </span>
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
