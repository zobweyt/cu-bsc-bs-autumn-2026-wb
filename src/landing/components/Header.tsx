import { useEffect, useRef, useState } from 'react';
import { LuMenu, LuX } from 'react-icons/lu';
import { motion } from 'motion/react';
import { DISCLAIMER, NAV } from '../config';
import { Wordmark, cx } from './ui';

/** Тонкая лента-дисклеймер над шапкой. */
export function Ribbon() {
  return (
    <p className="ribbon">
      <span className="ribbon__in">{DISCLAIMER}</span>
    </p>
  );
}

export function Header({ active }: { active: string | null }) {
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const [hover, setHover] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  // Положение черты под пунктом меню: под курсором, иначе — под текущим разделом.
  const [line, setLine] = useState({ x: 0, w: 0, on: false, jump: true });
  const [focus, setFocus] = useState<string | null>(null);
  // Курсор главнее всего: пока он на пункте, черта не уезжает ни к фокусу, ни к текущему разделу.
  const marked = hover ?? focus ?? active;
  useEffect(() => {
    const el = marked ? navRef.current?.querySelector<HTMLElement>(`[data-nav="${marked}"]`) : null;
    setLine((prev) =>
      el
        ? // если черта была скрыта, ставим её под пункт сразу, без переезда через всё меню
          { x: el.offsetLeft + 12, w: el.offsetWidth - 24, on: true, jump: !prev.on }
        : { ...prev, on: false, jump: false },
    );
  }, [marked]);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Меню закрывается по Escape, по клику мимо и при расширении окна.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      ref.current?.querySelector<HTMLButtonElement>('.burger')?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const mq = window.matchMedia('(min-width: 900px)');
    const onMq = () => mq.matches && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    mq.addEventListener('change', onMq);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
      mq.removeEventListener('change', onMq);
    };
  }, [open]);

  return (
    <header className={cx('header', stuck && 'is-stuck', open && 'is-open')} ref={ref}>
      <div className="container header__in">
        <Wordmark />
        <nav className="nav" aria-label="Разделы страницы" ref={navRef} onPointerLeave={() => setHover(null)}>
          {NAV.map((n) => {
            const id = n.href.slice(1);
            return (
              <a
                key={n.href}
                className="nav__link"
                href={n.href}
                data-nav={id}
                aria-current={active === id ? 'true' : undefined}
                onPointerEnter={() => setHover(id)}
                onFocus={(e) => e.currentTarget.matches(':focus-visible') && setFocus(id)}
                onBlur={() => setFocus(null)}
              >
                {n.label}
              </a>
            );
          })}
          {/* Черта одна на всё меню: плавно появляется, переезжает между пунктами и так же плавно исчезает. */}
          <motion.span
            className="nav__line"
            aria-hidden="true"
            initial={false}
            animate={{ x: line.x, width: line.w, opacity: line.on ? 1 : 0, scaleX: line.on ? 1 : 0.2 }}
            transition={{
              x: line.jump ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 24 },
              width: line.jump ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 30 },
              opacity: { duration: 0.3, ease: 'easeOut' },
              scaleX: { type: 'spring', stiffness: 320, damping: 18 },
            }}
          />
        </nav>
        <button
          type="button"
          className="burger"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <LuX aria-hidden="true" /> : <LuMenu aria-hidden="true" />}
        </button>
      </div>
      <nav className="mnav" id="mobile-nav" aria-label="Разделы страницы" hidden={!open}>
        <div className="container mnav__in">
          {NAV.map((n) => (
            <a key={n.href} className="mnav__link" href={n.href} onClick={() => setOpen(false)}>
              {n.label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
