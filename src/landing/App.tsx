import { useEffect, useState } from 'react';
import { Faq, Cta } from './components/Faq';
import { Developers } from './components/Developers';
import { Features } from './components/Features';
import { Footer } from './components/Footer';
import { Header, Ribbon } from './components/Header';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { Security } from './components/Security';
import { ToastProvider, useTapHaptics } from './components/ui';
import { Wizard } from './components/Wizard';
import { MotionConfig } from 'motion/react';

const SECTIONS = ['connect', 'features', 'security', 'faq', 'dev'];

/** Появление блоков при скролле: помечаем `[data-reveal]`, когда блок входит в экран. */
function useReveal() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    const show = (el: HTMLElement) => el.setAttribute('data-reveal', 'in');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      nodes.forEach(show);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          show(e.target as HTMLElement);
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
}

/** Блик на карточках: передаём координаты курсора в CSS-переменные карточки под ним. */
function useSpotlight() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const el = (e.target as Element | null)?.closest<HTMLElement>('.feature, .safe__card, .step, .screen');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => document.removeEventListener('pointermove', onMove);
  }, []);
}

/** Какой раздел сейчас на экране — для подсветки пункта в шапке. */
function useActiveSection(): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const visible = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        setActive(SECTIONS.find((id) => visible.has(id)) ?? null);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const id of SECTIONS) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);
  return active;
}

export function App() {
  useReveal();
  useTapHaptics();
  useSpotlight();
  const active = useActiveSection();
  return (
    <MotionConfig reducedMotion="user">
    <ToastProvider>
      <a className="skip" href="#main">
        К содержанию
      </a>
      <div id="top" />
      <Ribbon />
      <Header active={active} />
      <main id="main">
        <Hero />
        <HowItWorks />
        <Wizard />
        <Features />
        <Security />
        <Faq />
        <Developers />
        <Cta />
      </main>
      <Footer />
    </ToastProvider>
    </MotionConfig>
  );
}
