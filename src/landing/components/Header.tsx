import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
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
        <nav className="nav" aria-label="Разделы страницы">
          {NAV.map((n) => (
            <a key={n.href} className="nav__link" href={n.href} aria-current={active === n.href.slice(1) ? 'true' : undefined}>
              {n.label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="burger"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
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
