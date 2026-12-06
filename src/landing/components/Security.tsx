import type { CSSProperties } from 'react';
import { LuCreditCard, LuDatabase, LuEyeOff, LuFlaskConical, LuPower, LuThumbsUp } from 'react-icons/lu';
import { LIMITS, SECURITY } from '../data/content';
import { Orbs } from './Hero';

const ICONS = { card: LuCreditCard, eyeoff: LuEyeOff, confirm: LuThumbsUp, database: LuDatabase, power: LuPower } as const;

export function Security() {
  return (
    <section className="section" id="security" aria-labelledby="security-title">
      <div className="container">
        <div className="safe">
          <Orbs variant="dark" />
          <div className="shead shead--onDark" data-reveal="">
            <p className="shead__eyebrow">Безопасность</p>
            <h2 className="shead__title" id="security-title">
              Что вы разрешаете ассистенту
            </h2>
            <p className="shead__lead">
              Искать товары в каталоге и собирать корзину. Деньги, пароли и подтверждение заказа остаются у вас и у WB.
            </p>
          </div>
          <ul className="safe__grid">
            {SECURITY.map((s, i) => {
              const Icon = ICONS[s.icon];
              return (
                <li className="safe__card" key={s.title} data-reveal="" style={{ '--d': i % 3 } as CSSProperties}>
                  <span className="safe__icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <h3 className="safe__title">{s.title}</h3>
                  <p className="safe__text">{s.text}</p>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="limits" id="limits" data-reveal="">
          <div className="limits__head">
            <span className="limits__icon" aria-hidden="true">
              <LuFlaskConical />
            </span>
            <div>
              <h3 className="limits__title">Ограничения беты</h3>
              <p className="limits__lead">Говорим честно, чего пока нет.</p>
            </div>
          </div>
          <ul className="limits__list">
            {LIMITS.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
