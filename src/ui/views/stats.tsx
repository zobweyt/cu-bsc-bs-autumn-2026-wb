import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useApp } from '@modelcontextprotocol/ext-apps/react';
import type { App as McpApp } from '@modelcontextprotocol/ext-apps';
import { fmt,  fmtDur,  pct,  Loading,  useStuckNotice,  Stuck,  ViewHead,  type Stats,  useHostTheme } from '../shared';

function StatsView() {
  const [stats, setStats] = useState<Stats | null>(null);

  const { app, error } = useApp({
    appInfo: { name: 'shop', version: '3.1.0' },
    capabilities: {},
    onAppCreated: (a: McpApp) => {
      a.ontoolresult = (res) => {
        const sc = (res as unknown as { structuredContent?: unknown }).structuredContent;
        setStats((sc as { stats?: Stats } | undefined)?.stats ?? null);
      };
    },
  });
  const stuck = useStuckNotice(!app && !error);

  useHostTheme(app);

  if (error) return <div className="muted">Ошибка: {error.message}</div>;
  if (!app) return stuck ? <Stuck /> : <Loading />;
  if (!stats) return <div className="muted">Нет данных</div>;

  const t = stats.totals;
  const f = stats.funnel;
  const c = stats.conversion;
  const tiles: [string, string][] = [
    ['Заказы', String(t.orders)],
    ['Средний чек', fmt(t.avgOrderValue)],
    ['Время до оформления', fmtDur(f.avgMs)],
  ];
  // Воронка маршрута покупки: ширина полосы — доля от числа поисков.
  const funnel: [string, number][] = [
    ['Поиски', t.searches],
    ['Просмотры карточек', t.views],
    ['Добавления в корзину', t.adds],
    ['Заказы', t.orders],
  ];
  const top = Math.max(1, ...funnel.map(([, n]) => n));
  const maxQuery = Math.max(1, ...stats.topQueries.map((q) => q.count));
  const maxQty = Math.max(1, ...stats.topProducts.map((p) => p.qty));

  return (
    <>
      <ViewHead title="Метрики" sub={t.orders ? 'Маршрут покупки в прототипе' : 'Пока пусто — оформите первый заказ'} />
      <div className="stat-hero">
        <div className="stat-label">Оборот (тест)</div>
        <div className="stat-big">{fmt(t.revenue)}</div>
        <div className="stat-hero-row">
          {tiles.map(([label, value]) => (
            <div key={label}>
              <div className="stat-value">{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <h2>Воронка</h2>
        {funnel.map(([label, n]) => (
          <div className="bar-row" key={label}>
            <div className="bar-head">
              <span>{label}</span>
              <b>{n}</b>
            </div>
            <div className="bar">
              <i style={{ width: Math.max(2, (n / top) * 100) + '%' }} />
            </div>
          </div>
        ))}
        <div className="kv-grid">
          <div>
            <b>{pct(c.searchToOrder)}</b>
            <span>поиск → заказ</span>
          </div>
          <div>
            <b>{pct(c.cartToOrder)}</b>
            <span>корзина → заказ</span>
          </div>
          <div>
            <b>
              {stats.searches.complex} из {t.searches}
            </b>
            <span>поисков с 3+ условиями</span>
          </div>
          <div>
            <b>{stats.searches.noExact}</b>
            <span>без полного совпадения</span>
          </div>
        </div>
        {f.count > 1 && (
          <p className="meta-line">
            До оформления: быстрее всего {fmtDur(f.minMs)}, дольше всего {fmtDur(f.maxMs)}, замеров {f.count}
          </p>
        )}
      </div>

      {!!stats.topQueries.length && (
        <div className="panel">
          <h2>Топ запросов</h2>
          {stats.topQueries.map((q) => (
            <div className="bar-row" key={q.query}>
              <div className="bar-head">
                <span>{q.query || 'весь каталог'}</span>
                <b>{q.count}</b>
              </div>
              <div className="bar bar-soft">
                <i style={{ width: (q.count / maxQuery) * 100 + '%' }} />
              </div>
            </div>
          ))}
        </div>
      )}
      {!!stats.topProducts.length && (
        <div className="panel">
          <h2>Топ товаров</h2>
          {stats.topProducts.map((p) => (
            <div className="bar-row" key={p.id}>
              <div className="bar-head">
                <span>{p.title}</span>
                <b>{p.qty} шт</b>
              </div>
              <div className="bar bar-soft">
                <i style={{ width: (p.qty / maxQty) * 100 + '%' }} />
              </div>
            </div>
          ))}
        </div>
      )}
      {!!stats.recent.length && (
        <div className="panel">
          <h2>Последние заказы</h2>
          {stats.recent.map((o) => (
            <div className="list-row" key={o.id}>
              <div className="list-info">
                <div className="list-title">{o.id}</div>
                <div className="list-sub">
                  {o.date} · {o.items} шт · до оформления {fmtDur(o.durationMs)}
                </div>
              </div>
              <div className="list-sum">{fmt(o.total)}</div>
            </div>
          ))}
        </div>
      )}
      <p className="meta-line foot-line">
        Метрики прототипа показывают маршрут покупки, но не доказывают, что заказы новые — это меряет только A/B на трафике WB.
      </p>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<StatsView />);
