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

        {/* Ограничения беты — в виде кассового чека: позиция, что с ней сейчас, и итог 0 ₽. */}
        <div className="limits" id="limits" data-reveal="">
          <div className="limits__copy">
            <span className="limits__tag">
              <LuFlaskConical aria-hidden="true" />
              Бета
            </span>
            <h3 className="limits__title">Что пока не по-настоящему</h3>
            <p className="limits__lead">
              Прототип работает на тестовых данных. Выписали ограничения отдельным чеком — чтобы не искать их мелким
              шрифтом.
            </p>
          </div>

          <div className="receipt" role="group" aria-label="Ограничения беты">
            <p className="receipt__shop">WB · MCP</p>
            <p className="receipt__meta">
              <span>Чек беты</span>
              <span>№ 000001</span>
            </p>
            <dl className="receipt__rows">
              {LIMITS.map((l, i) => (
                <div className="receipt__row" key={l.item} style={{ '--i': i } as CSSProperties}>
                  <dt>
                    <span>{l.item}</span>
                  </dt>
                  <dd>{l.value}</dd>
                  <p className="receipt__note">{l.note}</p>
                </div>
              ))}
            </dl>
            <p className="receipt__total">
              <span>Итого к оплате</span>
              <b>0&nbsp;₽</b>
            </p>
            <p className="receipt__thanks">Деньги не списываются · спасибо, что тестируете</p>
            <span className="receipt__stamp" aria-hidden="true">
              тест
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
