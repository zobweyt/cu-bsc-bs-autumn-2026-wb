import type { CSSProperties } from 'react';
import { ArrowUp, Check, Plus, ShoppingBag, Sparkles, X } from 'lucide-react';

// Данные карточек — из ответа прототипа на этот же запрос в тестовом каталоге:
// под все три условия товара нет, ассистент показывает три ближайших.
const PRODUCTS = [
  {
    brand: 'ClickMate',
    name: 'Беспроводная бесшумная мышь',
    price: '3 490 ₽',
    old: '3 880 ₽',
    tone: 'graphite',
    checks: [
      { ok: true, text: 'беспроводная' },
      { ok: true, text: 'бесшумная' },
      { ok: false, text: 'дороже на 490 ₽' },
    ],
  },
  {
    brand: 'TravelMouse',
    name: 'Мышь для ноутбука компактная',
    price: '1 510 ₽',
    old: '1 840 ₽',
    tone: 'pearl',
    checks: [
      { ok: true, text: 'беспроводная' },
      { ok: false, text: 'не бесшумная' },
      { ok: true, text: 'до 3 000 ₽' },
    ],
  },
  {
    brand: 'ClickMate',
    name: 'Бесшумная мышь',
    price: '2 550 ₽',
    old: '3 190 ₽',
    tone: 'lilac',
    checks: [
      { ok: false, text: 'кабель USB' },
      { ok: true, text: 'бесшумная' },
      { ok: true, text: 'до 3 000 ₽' },
    ],
  },
] as const;

const TONES = {
  graphite: { a: '#5B556B', b: '#2A2633', wheel: '#D946EF', line: 'rgba(255,255,255,.22)' },
  pearl: { a: '#FFFFFF', b: '#DAD5E6', wheel: '#9A10F0', line: 'rgba(40,24,70,.16)' },
  lilac: { a: '#D9B8FF', b: '#9A5BF0', wheel: '#FFFFFF', line: 'rgba(255,255,255,.4)' },
} as const;

/** Иллюстрация товара вместо фото: мышь, вид сверху. */
export function MouseArt({ tone, id }: { tone: keyof typeof TONES; id: string }) {
  const t = TONES[tone];
  return (
    <svg className="pcard__art" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-body`} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor={t.a} />
          <stop offset="1" stopColor={t.b} />
        </linearGradient>
        <radialGradient id={`${id}-shine`} cx="0.32" cy="0.2" r="0.6">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="62" cy="106" rx="30" ry="6" fill="rgba(40,20,80,.16)" />
      <rect x="33" y="14" width="54" height="88" rx="27" fill={`url(#${id}-body)`} />
      <rect x="33" y="14" width="54" height="88" rx="27" fill={`url(#${id}-shine)`} />
      <path d="M60 15v33M34.5 50c8 3.5 17 5 25.5 5s17.5-1.5 25.5-5" fill="none" stroke={t.line} strokeWidth="1.6" strokeLinecap="round" />
      <rect x="56" y="25" width="8" height="16" rx="4" fill={t.wheel} />
    </svg>
  );
}

/** Живой мок окна ассистента в hero: запрос, честный ответ, три карточки. */
export function ChatMock() {
  return (
    <figure className="chat" aria-label="Пример диалога: ассистент подбирает мышь в каталоге WB">
      <div className="chat__bar">
        <span className="chat__avatar" aria-hidden="true">
          <Sparkles />
        </span>
        <span className="chat__who">
          <span className="chat__name">ИИ-ассистент</span>
          <span className="chat__status">
            <span className="chat__dot" aria-hidden="true" />
            WB подключён
          </span>
        </span>
        <span className="chat__chip">MCP</span>
      </div>

      <div className="chat__body">
        <p className="chat__user chat__in" style={{ '--i': 0 } as CSSProperties}>
          Нужна беспроводная бесшумная мышь до 3 000 ₽
        </p>

        <div className="chat__answer chat__in" style={{ '--i': 1 } as CSSProperties}>
          <p className="chat__text">
            Под все три условия в каталоге ничего нет. Ближе всего — ClickMate: беспроводная и бесшумная, но дороже
            бюджета на 490 ₽.
          </p>
          <p className="chat__tool">WB · search_products</p>
        </div>

        <ul className="chat__cards chat__in" style={{ '--i': 2 } as CSSProperties}>
          {PRODUCTS.map((p, i) => (
            <li className="pcard" key={p.name}>
              <div className={`pcard__img pcard__img--${p.tone}`}>
                <MouseArt tone={p.tone} id={`m${i}`} />
              </div>
              <div className="pcard__info">
                <p className="pcard__price">
                  <span className="pcard__now">{p.price}</span> <s className="pcard__old">{p.old}</s>
                </p>
                <p className="pcard__name">
                  <b>{p.brand}</b> / {p.name}
                </p>
                <ul className="pcard__checks">
                  {p.checks.map((c) => (
                    <li key={c.text} className={c.ok ? 'chk chk--ok' : 'chk chk--no'}>
                      {c.ok ? <Check aria-hidden="true" /> : <X aria-hidden="true" />}
                      <span className="sr-only">{c.ok ? 'Выполнено: ' : 'Не выполнено: '}</span>
                      {c.text}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>

        <div className="chat__cta chat__in" style={{ '--i': 3 } as CSSProperties}>
          <span className="chat__checkout">
            <ShoppingBag aria-hidden="true" />
            Перейти к оформлению в WB
          </span>
          <p className="chat__fine">Подтверждение, оплата и чек — на стороне WB</p>
        </div>
      </div>

      <div className="chat__input" aria-hidden="true">
        <Plus />
        <span>Что изменится, если поднять бюджет до 4 000 ₽?</span>
        <span className="chat__send">
          <ArrowUp />
        </span>
      </div>
    </figure>
  );
}
