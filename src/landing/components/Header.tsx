import { useEffect, useRef, useState } from 'react';
import { LuMenu, LuX } from 'react-icons/lu';
import { motion, useScroll, useSpring } from 'motion/react';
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
  // Полоска прогресса чтения под шапкой.
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });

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
        <nav className="nav" aria-label="Разделы страницы" onPointerLeave={() => setHover(null)}>
          {NAV.map((n) => {
            const id = n.href.slice(1);
            // Черта одна на всё меню: переезжает к пункту под курсором, иначе — к текущему разделу.
            const marked = (hover ?? active) === id;
            return (
              <a
                key={n.href}
                className="nav__link"
                href={n.href}
                aria-current={active === id ? 'true' : undefined}
                onPointerEnter={() => setHover(id)}
                onFocus={() => setHover(id)}
                onBlur={() => setHover(null)}
              >
                {n.label}
                {marked && (
                  <motion.span
                    className="nav__line"
                    layoutId="nav-line"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                  />
                )}
              </a>
            );
          })}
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
      <motion.span className="header__progress" style={{ scaleX: progress }} aria-hidden="true" />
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
