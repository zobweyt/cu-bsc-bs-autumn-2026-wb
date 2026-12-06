import { useState } from 'react';
import { LuArrowRight, LuChevronDown } from 'react-icons/lu';
import { MCP_URL } from '../config';
import { FAQ } from '../data/content';
import { Orbs } from './Hero';
import { CopyButton, cx } from './ui';

export function Faq() {
  // Первый вопрос открыт сразу: видно, что список раскрывается.
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="section" id="faq" aria-labelledby="faq-title">
      <div className="container faq">
        <div className="shead faq__head" data-reveal="">
          <p className="shead__eyebrow">Вопросы</p>
          <h2 className="shead__title" id="faq-title">
            Частые вопросы
          </h2>
          <p className="shead__lead">Коротко о том, что спрашивают чаще всего.</p>
          <a className="faq__more" href="#limits">
            Что пока не работает
            <LuArrowRight aria-hidden="true" />
          </a>
        </div>
        <div className="faq__list" data-reveal="">
          {FAQ.map((item, i) => {
            const isOpen = open === i;
            return (
              <div className={cx('qa', isOpen && 'is-open')} key={item.q}>
                <h3 className="qa__h">
                  <button
                    type="button"
                    className="qa__btn"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <span>{item.q}</span>
                    <span className="qa__chev" aria-hidden="true">
                      <LuChevronDown />
                    </span>
                  </button>
                </h3>
                {/* Закрытая панель скрыта через visibility в CSS — так высота анимируется. */}
                <div className="qa__panel" id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
                  <div className="qa__inner">
                    <p className="qa__a">{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** Финальный призыв: адрес сервера ещё раз, чтобы не листать наверх. */
export function Cta() {
  return (
    <section className="section section--cta" aria-labelledby="cta-title">
      <div className="container">
        <div className="cta" data-reveal="">
          <Orbs variant="cta" />
          <div className="cta__in">
            <h2 className="cta__title" id="cta-title">
              Попробуйте — это пара минут
            </h2>
            <p className="cta__lead">Скопируйте адрес, вставьте в настройки ассистента и задайте первый вопрос.</p>
            <div className="cta__row">
              <div className="urlfield urlfield--cta">
                <div className="urlfield__row">
                  <code className="urlfield__url">{MCP_URL}</code>
                  <CopyButton text={MCP_URL} what="адрес MCP-сервера" variant="solid" />
                </div>
              </div>
              <a className="btn btn--white btn--lg" href="#connect">
                К инструкции
                <LuArrowRight aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
