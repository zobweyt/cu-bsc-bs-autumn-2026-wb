import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useApp } from '@modelcontextprotocol/ext-apps/react';
import type { App as McpApp } from '@modelcontextprotocol/ext-apps';
import { plural, Empty, HeartIcon, ProductCard, Loading, Stuck, ViewHead, useStuckNotice, useHostTheme, type Product } from '../shared';

type Result = { favorites?: Product[] };

function FavoritesView() {
  const [items, setItems] = useState<Product[]>([]);
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [favBusy, setFavBusy] = useState<Record<string, boolean>>({});

  const { app, error } = useApp({
    appInfo: { name: 'shop', version: '3.2.0' },
    capabilities: {},
    onAppCreated: (a: McpApp) => {
      a.ontoolresult = (res) => {
        const sc = (res as unknown as { structuredContent?: Result }).structuredContent;
        setItems(sc?.favorites ?? []);
      };
    },
  });
  const stuck = useStuckNotice(!app && !error);
  useHostTheme(app);

  if (error) return <div className="muted">Ошибка: {error.message}</div>;
  if (!app) return stuck ? <Stuck /> : <Loading />;

  async function add(p: Product) {
    setBusy((b) => ({ ...b, [p.id]: true }));
    try {
      await app!.callServerTool({ name: 'cart_add', arguments: { id: p.id, qty: 1 } });
      setAdded((a) => ({ ...a, [p.id]: true }));
    } finally {
      setBusy((b) => ({ ...b, [p.id]: false }));
    }
  }

  // В избранном сердечко только убирает товар из списка.
  async function remove(p: Product) {
    setFavBusy((b) => ({ ...b, [p.id]: true }));
    try {
      const res = await app!.callServerTool({ name: 'favorites_toggle', arguments: { id: p.id, on: false } });
      const sc = res.structuredContent as Result | undefined;
      if (!res.isError) setItems(sc?.favorites ?? items.filter((x) => x.id !== p.id));
    } finally {
      setFavBusy((b) => ({ ...b, [p.id]: false }));
    }
  }

  const details = (p: Product) =>
    app!.sendMessage({ role: 'user', content: [{ type: 'text', text: `Покажи карточку товара «${p.title}» (#${p.id}).` }] });

  return (
    <>
      <ViewHead
        title="Избранное"
        sub={items.length ? `${items.length} ${plural(items.length, ['товар', 'товара', 'товаров'])}` : undefined}
      />
      {!items.length && (
        <Empty icon={<HeartIcon />} title="В избранном пока пусто" hint="Нажмите на сердечко на карточке товара — он появится здесь." />
      )}
      <div className="product-grid">
        {items.map((p, i) => (
          <ProductCard
            key={p.id}
            p={{ ...p, favorite: true }}
            index={i}
            inCart={!!added[p.id]}
            adding={!!busy[p.id]}
            favBusy={!!favBusy[p.id]}
            onAdd={() => add(p)}
            onFav={() => remove(p)}
            onOpen={() => details(p)}
          />
        ))}
      </div>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<FavoritesView />);
