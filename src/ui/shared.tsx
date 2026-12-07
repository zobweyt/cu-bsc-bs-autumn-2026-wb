// Общие типы данных тулов, хелперы и мелкие компоненты гостевых вьюх.
import { useEffect, useState, type ReactNode } from 'react';
import type { App as McpApp } from '@modelcontextprotocol/ext-apps';
import type { IconType } from 'react-icons';
import { LuBadgeCheck, LuHeart, LuMessageCircle, LuPackage, LuShoppingCart, LuStore, LuThumbsUp, LuTrash2, LuTruck, LuWallet } from 'react-icons/lu';
import {
  PiApertureDuotone, PiBackpackDuotone, PiBatteryChargingDuotone, PiBootDuotone, PiCameraDuotone, PiDeviceMobileDuotone,
  PiDeviceTabletDuotone, PiDiscDuotone, PiDroneDuotone, PiGameControllerDuotone, PiHandbagDuotone, PiHardDrivesDuotone,
  PiHeadphonesDuotone, PiKeyboardDuotone, PiLampDuotone, PiLaptopDuotone, PiLegoDuotone, PiMicrophoneDuotone,
  PiMonitorDuotone, PiMouseSimpleDuotone, PiPackageDuotone, PiPantsDuotone, PiScooterDuotone, PiSneakerDuotone,
  PiSoccerBallDuotone, PiSpeakerHighDuotone, PiTShirtDuotone, PiTelevisionDuotone, PiUsbDuotone, PiWatchDuotone, PiWebcamDuotone,
} from 'react-icons/pi';

export type Spec = { key: string; label: string; value: string };
// Все витринные поля приходят с сервера — вьюха ничего не досчитывает,
// чтобы карточка и ответ ассистента совпадали.
export type Product = {
  id: string;
  title: string;
  brand: string;
  price: number;
  oldPrice: number;
  discount: number;
  rating: number;
  reviews: number;
  stock: number;
  deliveryDays: number;
  image: string;
  tags: string[];
  specs: Spec[];
  favorite: boolean;
};
export type CartLine = {
  id: string;
  title: string;
  brand: string;
  price: number;
  oldPrice: number;
  image: string;
  qty: number;
  deliveryDays: number;
  favorite: boolean;
};
export type Cart = { lines: CartLine[]; total: number; count: number };
export type OrderItem = { id: string; title: string; brand: string; image: string; price: number; qty: number };
export type OrderView = {
  id: string;
  date: string;
  total: number;
  items: OrderItem[];
  stage: number;
  stageLabel: string;
  eta: string | null;
  etaDay: string | null;
  source: string;
  mock: boolean;
};
export type Stats = {
  totals: {
    searches: number;
    views: number;
    adds: number;
    unitsAdded: number;
    orders: number;
    revenue: number;
    avgOrderValue: number;
  };
  conversion: { searchToOrder: number | null; cartToOrder: number | null };
  searches: { complex: number; noExact: number };
  funnel: { count: number; avgMs: number | null; minMs: number | null; maxMs: number | null };
  topQueries: { query: string; count: number }[];
  topProducts: { id: string; title: string; qty: number }[];
  recent: { id: string; date: string; total: number; items: number; durationMs: number | null }[];
};

export const STAGES = ['Оформлен в WB', 'Сборка', 'В пути', 'Доставлен'];

export function fmt(n: number): string {
  return n.toLocaleString('ru-RU') + ' ₽';
}

export function fmtDur(ms: number | null): string {
  if (ms == null) return '—';
  const s = Math.round(ms / 1000);
  if (s < 60) return s + ' c';
  return Math.floor(s / 60) + ' мин ' + (s % 60) + ' c';
}

export function pct(x: number | null): string {
  return x == null ? '—' : Math.round(x * 100) + '%';
}

export function deliveryDate(days: number): string {
  return new Date(Date.now() + days * 86400000).toLocaleString('ru-RU', { day: 'numeric', month: 'long' });
}

export function fmtRating(r: number): string {
  return r.toFixed(1).replace('.', ',');
}

export function fmtDay(ts: number): string {
  return new Date(ts).toLocaleString('ru-RU', { day: 'numeric', month: 'short' });
}

export function fmtDayLong(ts: number): string {
  return new Date(ts).toLocaleString('ru-RU', { day: 'numeric', month: 'long' });
}

export function plural(n: number, forms: [string, string, string]): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return forms[0];
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return forms[1];
  return forms[2];
}

export function ViewHead({ title, sub }: { title: string; sub?: string }): ReactNode {
  return (
    <div className="view-head">
      <span className="view-mark" aria-hidden="true">
        WB
      </span>
      <div className="view-headtext">
        <h2 className="view-title">{title}</h2>
        {sub && <p className="view-sub">{sub}</p>}
      </div>
      <span className="view-tag">тестовый каталог</span>
    </div>
  );
}

// Иллюстрация товара. В тестовом каталоге фотографий нет (в данных — цветные
// заглушки), поэтому вьюха рисует пиктограмму категории по названию товара.
const ART: [RegExp, IconType][] = [
  [/мыш|трекбол/i, PiMouseSimpleDuotone],
  [/клавиатур/i, PiKeyboardDuotone],
  [/монитор|экран/i, PiMonitorDuotone],
  [/наушник|гарнитур/i, PiHeadphonesDuotone],
  [/колонк|саундбар/i, PiSpeakerHighDuotone],
  [/микрофон/i, PiMicrophoneDuotone],
  [/винил/i, PiDiscDuotone],
  [/ноутбук|ультрабук/i, PiLaptopDuotone],
  [/планшет/i, PiDeviceTabletDuotone],
  [/смартфон|телефон|чехол|стекло|держатель|селфи/i, PiDeviceMobileDuotone],
  [/часы|браслет/i, PiWatchDuotone],
  [/веб-камер/i, PiWebcamDuotone],
  [/квадрокоптер|дрон/i, PiDroneDuotone],
  [/объектив/i, PiApertureDuotone],
  [/камер|фотоаппарат|штатив/i, PiCameraDuotone],
  [/рюкзак/i, PiBackpackDuotone],
  [/сумк/i, PiHandbagDuotone],
  [/кроссовк/i, PiSneakerDuotone],
  [/ботинк/i, PiBootDuotone],
  [/футболк|худи|куртк/i, PiTShirtDuotone],
  [/джинс|брюк/i, PiPantsDuotone],
  [/самокат/i, PiScooterDuotone],
  [/мяч/i, PiSoccerBallDuotone],
  [/конструктор/i, PiLegoDuotone],
  [/игров|геймпад/i, PiGameControllerDuotone],
  [/powerbank|заряд|аккумулятор/i, PiBatteryChargingDuotone],
  [/usb|кабель|хаб|док-станц|картридер/i, PiUsbDuotone],
  [/диск|карта памяти|ssd/i, PiHardDrivesDuotone],
  [/ламп|свет/i, PiLampDuotone],
  [/телевизор|приставк/i, PiTelevisionDuotone],
];

// Фото товара поверх пиктограммы: пока оно грузится или если хост его не отдал, видна пиктограмма.
export function ProductArt({ title, seed, image, className }: { title: string; seed: string; image?: string; className?: string }): ReactNode {
  const [state, setState] = useState<'wait' | 'ok' | 'fail'>('wait');
  const src = image && /^https:/.test(image) && state !== 'fail' ? image : undefined;
  const Icon = ART.find(([re]) => re.test(title))?.[1] ?? PiPackageDuotone;
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return (
    <span className={'art art-' + (h % 5) + (className ? ' ' + className : '')} role="img" aria-label={title}>
      <Icon aria-hidden="true" />
      {src && (
        <img
          className={'art-photo' + (state === 'ok' ? ' art-photo-on' : '')}
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          ref={(el) => {
            if (el?.complete && el.naturalWidth > 0 && state === 'wait') setState('ok');
          }}
          onLoad={() => setState('ok')}
          onError={() => setState('fail')}
        />
      )}
    </span>
  );
}

export function Stock({ left }: { left: number }): ReactNode {
  const low = left < 8;
  return (
    <span className={'stock ' + (low ? 'stock-low' : 'stock-ok')}>
      {low ? `Осталось ${left} шт` : 'В наличии'}
    </span>
  );
}

export function Star(): ReactNode {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="#ff8a1f" aria-hidden="true">
      <path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z" />
    </svg>
  );
}

export const CartIcon = (): ReactNode => <LuShoppingCart size={17} aria-hidden="true" />;
export const HeartIcon = (): ReactNode => <LuHeart size={22} aria-hidden="true" />;
export const CheckBadge = (): ReactNode => <LuBadgeCheck size={14} aria-hidden="true" />;
export const ThumbUp = (): ReactNode => <LuThumbsUp size={12} aria-hidden="true" />;
export const ChatIcon = (): ReactNode => <LuMessageCircle size={13} aria-hidden="true" />;
export const WalletIcon = (): ReactNode => <LuWallet size={18} aria-hidden="true" />;
export const BoxIcon = (): ReactNode => <LuPackage size={15} aria-hidden="true" />;
export const ShopIcon = (): ReactNode => <LuStore size={15} aria-hidden="true" />;
export const TruckIcon = (): ReactNode => <LuTruck size={14} aria-hidden="true" />;

/** Пустое состояние: пиктограмма, заголовок и подсказка, что сказать ассистенту. */
export function Empty({ icon, title, hint }: { icon: ReactNode; title: string; hint?: string }): ReactNode {
  return (
    <div className="empty">
      <span className="empty-icon" aria-hidden="true">
        {icon}
      </span>
      <p className="empty-title">{title}</p>
      {hint && <p className="empty-hint">{hint}</p>}
    </div>
  );
}

/** Сердечко «в избранное»: на фото карточки и в строке корзины. */
export function FavButton({
  on,
  disabled,
  title,
  onToggle,
  className,
}: {
  on: boolean;
  disabled?: boolean;
  title: string;
  onToggle: () => void;
  className?: string;
}): ReactNode {
  return (
    <button
      type="button"
      className={'fav' + (on ? ' fav-on' : '') + (className ? ' ' + className : '')}
      aria-pressed={on}
      aria-label={on ? `Убрать ${title} из избранного` : `Добавить ${title} в избранное`}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
    >
      <LuHeart aria-hidden="true" />
    </button>
  );
}

export const TrashIcon = (): ReactNode => <LuTrash2 size={18} aria-hidden="true" />;

/** Карточка товара как на витрине WB: фото с сердечком, цена, бренд / название, рейтинг, кнопка с датой доставки. */
export function ProductCard({
  p,
  index = 0,
  inCart,
  adding,
  favBusy,
  onAdd,
  onFav,
  onOpen,
}: {
  p: Product;
  index?: number;
  inCart: boolean;
  adding: boolean;
  favBusy: boolean;
  onAdd: () => void;
  onFav: () => void;
  onOpen: () => void;
}): ReactNode {
  return (
    <article className="pcard" style={{ animationDelay: index * 70 + 'ms' }}>
      <div className="pcard-media">
        <button type="button" className="pcard-open" onClick={onOpen} aria-label={`Открыть карточку: ${p.title}`}>
          <ProductArt title={p.title} seed={p.id} image={p.image} />
        </button>
        <FavButton on={p.favorite} disabled={favBusy} title={p.title} onToggle={onFav} />
        {p.discount >= 15 && <span className="sale">Распродажа</span>}
      </div>
      <div className="pcard-prices">
        <span className="price-hot">{fmt(p.price)}</span>
        {p.oldPrice > p.price && <span className="price-old">{fmt(p.oldPrice)}</span>}
      </div>
      <p className="pcard-name">
        <b>{p.brand}</b> / {p.title}
      </p>
      <p className="pcard-rating">
        <Star />
        <b>{fmtRating(p.rating)}</b>
        <span>
          · {p.reviews.toLocaleString('ru-RU')} {plural(p.reviews, ['оценка', 'оценки', 'оценок'])}
        </span>
      </p>
      <button
        type="button"
        className={'btn' + (inCart ? ' btn-done' : '')}
        disabled={inCart || adding}
        onClick={onAdd}
        aria-label={inCart ? `${p.title} уже в корзине` : `Добавить ${p.title} в корзину, доставка ${deliveryDate(p.deliveryDays)}`}
      >
        <CartIcon />
        {inCart ? 'В корзине' : adding ? 'Добавляем…' : deliveryDate(p.deliveryDays)}
      </button>
    </article>
  );
}

export function Loading({ text = 'Загрузка…' }: { text?: string }): ReactNode {
  return (
    <div className="loading" role="status">
      <span className="loading-dot" />
      <span className="loading-dot" />
      <span className="loading-dot" />
      <span className="loading-text">{text}</span>
    </div>
  );
}

// Тема вьюхи: по умолчанию её выбирает сам браузер через
// `color-scheme: light dark` + `light-dark()` в CSS (ноль JS).
// Этот хук лишь форсит схему, которую прислал хост (Claude),
// и откатывает обратно, когда хост молчит.
export function useHostTheme(app: McpApp | null): void {
  useEffect(() => {
    if (!app) return;
    const root = document.documentElement;
    const apply = (theme: unknown) => {
      root.style.colorScheme = theme === 'light' || theme === 'dark' ? theme : '';
    };
    apply((app.getHostContext() as { theme?: unknown } | undefined)?.theme);
    const prev = app.onhostcontextchanged;
    app.onhostcontextchanged = (ctx) => {
      prev?.(ctx);
      apply((ctx as { theme?: unknown })?.theme);
    };
    return () => {
      root.style.colorScheme = '';
    };
  }, [app]);
}

// Если хост не отвечает дольше N мс — показываем диагноз вместо вечной
// загрузки. true, пока мост ещё не поднялся и ошибки нет.
export function useStuckNotice(waiting: boolean, ms = 10000): boolean {
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    if (!waiting) return;
    const t = setTimeout(() => setStuck(true), ms);
    return () => clearTimeout(t);
  }, [waiting, ms]);
  return stuck && waiting;
}

export function Stuck(): ReactNode {
  return (
    <div className="panel">
      <div className="muted">
        Вьюха загрузилась, но хост не отвечает на подключение.
        Похоже, этот клиент не поддерживает интерактивные виджеты —
        данные выше текстом, кнопки тут не оживут.
      </div>
    </div>
  );
}

export function ErrorBox({ message }: { message: string }): ReactNode {
  return <div className="error">{message}</div>;
}

export function Stepper({
  qty,
  disabled,
  onChange,
}: {
  qty: number;
  disabled?: boolean;
  onChange: (qty: number) => void;
}): ReactNode {
  return (
    <div className="stepper">
      <button disabled={disabled || qty <= 1} aria-label="Убавить" onClick={() => onChange(qty - 1)}>
        −
      </button>
      <span className="qty">{qty}</span>
      <button disabled={disabled} aria-label="Прибавить" onClick={() => onChange(qty + 1)}>
        +
      </button>
    </div>
  );
}

// Заголовок доставки, как в разделе «Доставки» WB: дата прибытия, пока заказ в пути.
export function orderHeadline(o: { stage: number; etaDay: string | null }): string {
  return o.stage >= 3 || !o.etaDay ? 'Доставлен' : `Ожидается ${o.etaDay}`;
}

export function OrderStatus({ stage, label }: { stage: number; label: string }): ReactNode {
  return <span className={'ostatus' + (stage >= 3 ? ' ostatus-done' : '')}>{label}</span>;
}

// Миниатюры товаров заказа с количеством.
export function OrderThumbs({ items }: { items: OrderItem[] }): ReactNode {
  return (
    <div className="thumbs othumbs">
      {items.map((it) => (
        <span className="othumb" key={it.id}>
          <ProductArt title={it.title} seed={it.id} image={it.image} />
          {it.qty > 1 && <span className="othumb-qty">×{it.qty}</span>}
        </span>
      ))}
    </div>
  );
}

export function Track({ stage }: { stage: number }): ReactNode {
  return (
    <ol className="track" aria-label={`Этап ${stage + 1} из ${STAGES.length}: ${STAGES[stage]}`}>
      {STAGES.map((s, i) => (
        <li key={s} className={'track-step' + (i < stage ? ' done' : '') + (i === stage ? ' now' : '')}>
          <span className="track-bar" />
          <span className="track-label">{s}</span>
        </li>
      ))}
    </ol>
  );
}
