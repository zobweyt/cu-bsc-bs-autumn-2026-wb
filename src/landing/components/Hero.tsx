import { ArrowRight, Check } from 'lucide-react';
import { MCP_URL } from '../config';
import { ChatMock } from './ChatMock';
import { CopyButton } from './ui';

const BADGES = ['Без регистрации и API-ключей', 'Оплата и чек — только в WB', 'Честно скажет, если подходящего нет'];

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

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero__card">
          <Orbs />
          <div className="hero__grid">
            <div className="hero__copy">
              <p className="eyebrow">
                <span className="eyebrow__tag">Бета</span>
                MCP для ИИ-ассистентов
              </p>
              <h1 className="hero__title" id="hero-title">
                WB в&nbsp;вашем ИИ&#8209;ассистенте
              </h1>
              <p className="hero__lead">
                Опишите, что нужно, своими словами — ассистент подберёт товары из каталога WB, покажет, какие условия
                выполнены, и передаст корзину в оформление WB
              </p>

              <div className="urlfield">
                <span className="urlfield__label" id="mcp-url-label">
                  Адрес MCP-сервера
                </span>
                <div className="urlfield__row">
                  <code className="urlfield__url" aria-labelledby="mcp-url-label">
                    {MCP_URL}
                  </code>
                  <CopyButton text={MCP_URL} what="адрес MCP-сервера" variant="solid" />
                </div>
              </div>

              <div className="hero__actions">
                <a className="btn btn--white btn--lg" href="#connect">
                  Перейти к подключению
                  <ArrowRight aria-hidden="true" />
                </a>
              </div>

              <ul className="hero__badges">
                {BADGES.map((b) => (
                  <li key={b} className="hbadge">
                    <span className="hbadge__icon" aria-hidden="true">
                      <Check />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            <div className="hero__visual">
              <ChatMock />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
