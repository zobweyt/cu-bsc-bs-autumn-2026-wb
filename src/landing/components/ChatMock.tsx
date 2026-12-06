import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { TextMorph } from 'torph/react';
import { AnimatePresence, motion } from 'motion/react';
import { findAssistant } from '../data/assistants';
import { LogoBadge } from './ui';
import { LuArrowUp, LuCheck, LuPlus, LuShoppingBag, LuX } from 'react-icons/lu';

// Данные карточек — из ответа прототипа на этот же запрос в тестовом каталоге:
// под все три условия товара нет, ассистент показывает три ближайших.
const PRODUCTS = [
  {
    brand: 'ClickMate',
    name: 'Мышь Silent Pro M330',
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
    name: 'Мышь Slim Travel',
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
    name: 'Мышь Quiet Click S2',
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

/** Окно в моке — чат стороннего ассистента, а не интерфейс WB: показываем это названием. */
const CHAT_HOSTS = ['claude', 'chatgpt', 'perplexity', 'grok'].map((id) => findAssistant(id)!);

const FOLLOW_UPS = [
  'Что изменится, если поднять бюджет до 4\u00a0000\u00a0₽?',
  'Сравни первые два варианта',
  'Положи ClickMate в корзину',
  'А есть такая же, но с Bluetooth?',
];

/** Ответ ассистента по словам: он «печатается», как в настоящем чате, — слова проявляются одно за другим. */
const ANSWER =
  'Под все три условия в каталоге ничего нет. Ближе всего — ClickMate: беспроводная и бесшумная, но дороже бюджета на 490\u00a0₽.'.split(
    ' ',
  );

/** Момент (мс от старта), когда появляется каждая часть диалога. */
const TIMELINE = [350, 1100, 2500, 3800, 5100];
const DONE = TIMELINE.length;

/**
 * Живой мок окна ассистента в hero: запрос, «думает», честный ответ, три карточки.
 * В готовом HTML диалог показан целиком; после загрузки он проигрывается по шагам.
 */
export function ChatMock() {
  // phase: сколько частей диалога уже показано. На сервере и без анимаций — все.
  const [phase, setPhase] = useState(DONE);
  const [hint, setHint] = useState(0);
  const [host, setHost] = useState(0);
  const figRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // До этого момента диалог скрыт стилями (html.js:not(.app)), чтобы готовый HTML не мигал перед проигрыванием.
    const root = document.documentElement;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add('app');
      return;
    }
    setPhase(0);
    requestAnimationFrame(() => root.classList.add('app'));
    // Диалог проигрывается один раз — когда окно чата действительно попало на экран
    // (на телефоне оно ниже первого экрана).
    let timers: number[] = [];
    const play = () => {
      timers = TIMELINE.map((ms, i) => window.setTimeout(() => setPhase(i + 1), ms));
    };
    const el = figRef.current;
    if (!el || !('IntersectionObserver' in window)) {
      play();
      return () => timers.forEach((t) => window.clearTimeout(t));
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        play();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  useEffect(() => {
    if (phase < DONE || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setHint((h) => (h + 1) % FOLLOW_UPS.length), 3600);
    const t2 = window.setInterval(() => setHost((h) => (h + 1) % CHAT_HOSTS.length), 4200);
    return () => {
      window.clearInterval(t);
      window.clearInterval(t2);
    };
  }, [phase]);

  const on = (n: number) => (phase >= n ? ' is-on' : '');

  return (
    <figure className="chat" ref={figRef} aria-label="Пример диалога в стороннем ИИ-ассистенте: он подбирает мышь в каталоге WB">
      <div className="chat__bar">
        <span className="chat__avatar" aria-hidden="true">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={CHAT_HOSTS[host].id}
              className="chat__logo"
              initial={{ opacity: 0, scale: 0.5, rotate: -30, filter: 'blur(6px)' }}
              animate={{ opacity: 1, scale: 1, rotate: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.5, rotate: 30, filter: 'blur(6px)' }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            >
              <LogoBadge logo={CHAT_HOSTS[host].logo} />
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="chat__who">
          <TextMorph as="span" className="chat__name">
            {CHAT_HOSTS[host].name}
          </TextMorph>
        </span>
      </div>

      <div className="chat__body">
        <p className={'chat__user chat__in' + on(1)}>Нужна беспроводная бесшумная мышь до 3&nbsp;000&nbsp;₽</p>

        <div className={'chat__answer chat__in' + on(2)}>
          {/* Текст ответа всегда в разметке и держит высоту: «думает» ложится поверх, окно не прыгает. */}
          <div className="chat__reply">
            <p className={'chat__text' + (phase === 2 ? ' is-hidden' : '')}>
              {ANSWER.map((w, i) => (
                <span key={i}>
                  <span className="chat__w" style={{ '--w': i } as CSSProperties}>
                    {w}
                  </span>
                  {i < ANSWER.length - 1 && ' '}
                </span>
              ))}
            </p>
            {phase === 2 && (
              <p className="chat__thinking" aria-hidden="true">
                <span className="chat__dots">
                  <i />
                  <i />
                  <i />
                </span>
                Ищу в каталоге WB
              </p>
            )}
          </div>
          <p className={'chat__tool' + (phase === 2 ? ' is-busy' : '')}>WB · search_products</p>
        </div>

        <ul className={'chat__cards' + on(4)}>
          {PRODUCTS.map((p, i) => (
            <li className="pcard" key={p.name} style={{ '--i': i } as CSSProperties}>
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
                  {p.checks.map((c, k) => (
                    <li key={c.text} className={c.ok ? 'chk chk--ok' : 'chk chk--no'} style={{ '--k': k } as CSSProperties}>
                      {c.ok ? <LuCheck aria-hidden="true" /> : <LuX aria-hidden="true" />}
                      <span className="sr-only">{c.ok ? 'Выполнено: ' : 'Не выполнено: '}</span>
                      {c.text}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>

        <div className={'chat__cta chat__in' + on(5)}>
          <span className="chat__checkout">
            <LuShoppingBag aria-hidden="true" />
            Перейти к оформлению в WB
          </span>
          <p className="chat__fine">Подтверждение, оплата и чек — на стороне WB</p>
        </div>
      </div>

      <div className="chat__input" aria-hidden="true">
        <LuPlus />
        <TextMorph as="span" className="chat__hint">
          {FOLLOW_UPS[hint]}
        </TextMorph>
        <span className="chat__send">
          <LuArrowUp />
        </span>
      </div>
    </figure>
  );
}
