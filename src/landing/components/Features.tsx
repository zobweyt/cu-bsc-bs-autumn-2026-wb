import type { CSSProperties } from 'react';
import { LuCheck, LuCopy, LuFileSearch, LuMessageCircleHeart, LuPackageCheck, LuShoppingCart, LuSlidersHorizontal, LuTable2 } from 'react-icons/lu';
import { FEATURES, PROMPTS } from '../data/content';
import { SectionHead, cx, useCopy } from './ui';

const ICONS = {
  sliders: LuSlidersHorizontal,
  honest: LuMessageCircleHeart,
  source: LuFileSearch,
  table: LuTable2,
  cart: LuShoppingCart,
  checkout: LuPackageCheck,
} as const;

function PromptChip({ text }: { text: string }) {
  const [done, copy] = useCopy();
  return (
    <button type="button" className={cx('chip', done && 'is-done')} onClick={() => copy(text)} aria-label={`Скопировать запрос: ${text}`}>
      <span className="chip__text">{text}</span>
      <span className="chip__icon" aria-hidden="true">
        {done ? <LuCheck /> : <LuCopy />}
      </span>
    </button>
  );
}

export function Features() {
  return (
    <section className="section" id="features" aria-labelledby="features-title">
      <div className="container">
        <SectionHead
          id="features-title"
          eyebrow="Возможности"
          title="Что умеет WB в ассистенте"
          lead="От первого вопроса до корзины — в одном диалоге."
        />
        <ul className="features">
          {FEATURES.map((f, i) => {
            const Icon = ICONS[f.icon];
            return (
              <li className="feature" key={f.title} data-reveal="" style={{ '--d': i % 3 } as CSSProperties}>
                <span className="feature__icon" aria-hidden="true">
                  <Icon />
                </span>
                <h3 className="feature__title">{f.title}</h3>
                <p className="feature__text">{f.text}</p>
              </li>
            );
          })}
        </ul>

        <div className="try" data-reveal="">
          <div className="try__head">
            <h3 className="try__title">Попробуйте спросить</h3>
            <p className="try__note">Нажмите на пример — он скопируется, останется вставить в чат</p>
          </div>
          <ul className="try__list">
            {PROMPTS.map((p) => (
              <li key={p}>
                <PromptChip text={p} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
