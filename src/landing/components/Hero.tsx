import { useEffect, useState, type CSSProperties, type PointerEvent } from 'react';
import { LuArrowRight, LuCheck } from 'react-icons/lu';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { TextMorph } from 'torph/react';
import { MCP_URL } from '../config';
import { ChatMock } from './ChatMock';
import { CopyButton } from './ui';

const BADGES = ['Без регистрации и API-ключей', 'Оплата и чек — на стороне WB'];

/** Декор в духе промо WB: объёмные сферы и стеклянные пузыри на CSS. */
export function Orbs({ variant = 'hero' }: { variant?: 'hero' | 'cta' | 'dark' }) {
  return (
    <div className={`orbs orbs--${variant}`} aria-hidden="true">
      <span className="orb orb--glow orb--a" />
      <span className="orb orb--glow orb--b" />
      <span className="orb orb--sphere orb--c" />
      <span className="orb orb--sphere orb--d" />
      <span className="orb orb--glass orb--e" />
      <span className="orb orb--glass orb--f" />
      <span className="orb orb--ring orb--g" />
    </div>
  );
}

const ASSISTANTS = ['ИИ-ассистентов', 'Claude', 'ChatGPT', 'Cursor', 'Codex', 'Perplexity', 'Grok'];
const TITLE = ['WB', 'в\u00a0вашем', 'ИИ\u2011ассистенте'];

export function Hero() {
  const reduce = useReducedMotion();
  const [who, setWho] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => setWho((n) => (n + 1) % ASSISTANTS.length), 2400);
    return () => window.clearInterval(t);
  }, [reduce]);

  // Параллакс: сферы и окно чата слегка следуют за курсором.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 90, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 90, damping: 18, mass: 0.6 });
  const orbX = useTransform(sx, (v) => v * -34);
  const orbY = useTransform(sy, (v) => v * -26);
  const tiltY = useTransform(sx, (v) => v * 7);
  const tiltX = useTransform(sy, (v) => v * -6);
  const chatX = useTransform(sx, (v) => v * 10);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero__card" onPointerMove={onMove} onPointerLeave={onLeave}>
          <motion.div className="hero__orbs" style={{ x: orbX, y: orbY }}>
            <Orbs />
          </motion.div>
          <div className="hero__grid">
            <div className="hero__copy">
              <p className="eyebrow hero__rise" style={{ '--i': 0 } as CSSProperties}>
                <span className="eyebrow__tag">Бета</span>
                <span>
                  MCP для{' '}
                  <TextMorph as="span" className="eyebrow__who">
                    {ASSISTANTS[who]}
                  </TextMorph>
                </span>
              </p>
              <h1 className="hero__title" id="hero-title">
                {TITLE.map((w, i) => (
                  <span key={w}>
                    <span className="hero__word" style={{ '--i': i + 1 } as CSSProperties}>
                      {w}
                    </span>
                    {i < TITLE.length - 1 && ' '}
                  </span>
                ))}
              </h1>
              <p className="hero__lead hero__rise" style={{ '--i': 4 } as CSSProperties}>
                Опишите, что нужно, своими словами — ассистент подберёт товары из каталога WB, соберёт корзину
                и передаст её в оформление WB
              </p>

              <div className="urlfield urlfield--labeled hero__rise" style={{ '--i': 5 } as CSSProperties}>
                <div className="urlfield__row">
                  <div className="urlfield__text">
                    <span className="urlfield__label" id="mcp-url-label">
                      Адрес MCP-сервера
                    </span>
                    <code className="urlfield__url" aria-labelledby="mcp-url-label">
                      {MCP_URL}
                    </code>
                  </div>
                  <CopyButton text={MCP_URL} what="адрес MCP-сервера" variant="solid" />
                </div>
              </div>

              <div className="hero__actions hero__rise" style={{ '--i': 6 } as CSSProperties}>
                <a className="btn btn--white btn--lg btn--sheen" href="#connect">
                  Перейти к подключению
                  <LuArrowRight aria-hidden="true" />
                </a>
              </div>

              <ul className="hero__badges hero__rise" style={{ '--i': 7 } as CSSProperties}>
                {BADGES.map((b) => (
                  <li key={b} className="hbadge">
                    <span className="hbadge__icon" aria-hidden="true">
                      <LuCheck />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            <motion.div className="hero__visual" style={{ rotateX: tiltX, rotateY: tiltY, x: chatX, transformPerspective: 1400 }}>
              <ChatMock />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
