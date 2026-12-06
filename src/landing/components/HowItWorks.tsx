import type { CSSProperties } from 'react';
import { LuMessageSquareText, LuPlug, LuShoppingBag } from 'react-icons/lu';
import { SCREENS, STEPS } from '../data/content';
import { SectionHead } from './ui';

const ICONS = { plug: LuPlug, chat: LuMessageSquareText, bag: LuShoppingBag } as const;

export function HowItWorks() {
  return (
    <section className="section" id="how" aria-labelledby="how-title">
      <div className="container">
        <SectionHead id="how-title" eyebrow="Три шага" title="Как это работает" />
        <ol className="steps">
          {STEPS.map((s, i) => {
            const Icon = ICONS[s.icon];
            return (
              <li className="step" key={s.title} data-reveal="" style={{ '--d': i } as CSSProperties}>
                <div className="step__top">
                  <span className="step__icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <span className="step__num" aria-hidden="true">
                    {i + 1}
                  </span>
                </div>
                <h3 className="step__title">{s.title}</h3>
                <p className="step__text">{s.text}</p>
              </li>
            );
          })}
        </ol>

        <div className="screens" data-reveal="">
          <div className="screens__head">
            <h3 className="screens__title">Так это выглядит в чате</h3>
            <p className="screens__note">Скриншоты работающего прототипа</p>
          </div>
          <ul className="screens__list" tabIndex={0} aria-label="Скриншоты прототипа, список прокручивается">
            {SCREENS.map((s) => (
              <li className="screen" key={s.file}>
                <div className="screen__frame">
                  <img src={`./assets/${s.file}`} alt={`Скриншот прототипа. ${s.title}`} loading="lazy" decoding="async" width="1200" height="1500" />
                </div>
                <p className="screen__title">{s.title}</p>
                <p className="screen__text">{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
