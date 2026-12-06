import { useEffect, useState } from 'react';
import { Faq, Cta } from './components/Faq';
import { Features } from './components/Features';
import { Footer } from './components/Footer';
import { Header, Ribbon } from './components/Header';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { Security } from './components/Security';
import { ToastProvider } from './components/ui';
import { Wizard } from './components/Wizard';

const SECTIONS = ['connect', 'features', 'security', 'faq'];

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
  const active = useActiveSection();
  return (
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
        <Cta />
      </main>
      <Footer />
    </ToastProvider>
  );
}
