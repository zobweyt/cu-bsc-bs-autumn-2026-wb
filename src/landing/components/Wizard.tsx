import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BadgeCheck, BookOpen, Check, CircleDashed, Info, RotateCcw } from 'lucide-react';
import { FIRST_PROMPT, SELF_CONNECT_PROMPT } from '../config';
import { ASSISTANTS, OTHER, findAssistant, type Assistant, type Step } from '../data/assistants';
import { CodeBlock, CopyButton, LogoBadge, PromptBlock, SectionHead, cx, rich } from './ui';

type StepNo = 1 | 2 | 3;

const STEP_LABELS = ['Ассистент', 'Инструкция', 'Проверка'] as const;

/** Насколько точно инструкция сверена с документацией ассистента — говорим об этом прямо. */
const VERIFIED_NOTE: Record<Assistant['verified'], string> = {
  docs: 'Шаги сверены с официальной документацией ассистента — декабрь 2026.',
  excerpt:
    'Шаги собраны по официальной справке ассистента. Интерфейс там меняется часто: если пункт называется иначе, сверьтесь с документацией.',
  principle: 'Здесь только общий принцип: точные названия пунктов меню смотрите в документации ассистента.',
};

/** `#connect/claude-code` → шаг 2, `#connect/claude-code/check` → шаг 3. */
function parseHash(hash: string): { id: string; step: StepNo } | null {
  const m = hash.match(/^#connect\/([a-z0-9-]+)(\/check)?$/);
  if (!m || !findAssistant(m[1])) return null;
  return { id: m[1], step: m[2] ? 3 : 2 };
}

function buildHash(id: string | null, step: StepNo): string {
  if (!id || step === 1) return '#connect';
  return `#connect/${id}${step === 3 ? '/check' : ''}`;
}

function StepList({ steps }: { steps: Step[] }) {
  return (
    <ol className="guide">
      {steps.map((s, i) => (
        <li className="guide__item" key={i}>
          <span className="guide__num" aria-hidden="true">
            {i + 1}
          </span>
          <div className="guide__body">
            <p className="guide__text">{rich(s.text)}</p>
            {s.code && <CodeBlock code={s.code} label={s.codeLabel} what={(s.codeLabel ?? 'код').toLowerCase()} />}
            {s.note && <p className="guide__note">{rich(s.note)}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

function SelfConnect() {
  return (
    <div className="selfc">
      <h4 className="selfc__title">Или попросите ассистента подключить самому</h4>
      <p className="selfc__text">
        Сработает у агентных ассистентов с доступом к терминалу и своим настройкам. Отправьте им эту фразу:
      </p>
      <div className="selfc__box">
        <p className="selfc__prompt">{SELF_CONNECT_PROMPT}</p>
        <CopyButton text={SELF_CONNECT_PROMPT} what="фразу для ассистента" variant="soft" />
      </div>
    </div>
  );
}

function Instruction({ a }: { a: Assistant }) {
  if (a.status === 'soon') {
    return (
      <div className="soon">
        <span className="badge badge--soon">Скоро</span>
        <h4 className="soon__title">После размещения в каталоге плагинов</h4>
        <p className="soon__text">
          После публикации WB в каталоге плагинов ГигаАгента достаточно найти «WB» и нажать «Подключить».
        </p>
        <button type="button" className="btn btn--primary" disabled>
          Подключить
          <span className="badge badge--soon badge--onbtn">Скоро</span>
        </button>
        <p className="soon__hint">А пока попробуйте в любом другом ассистенте — подключение занимает пару минут.</p>
      </div>
    );
  }
  return (
    <>
      <p className={cx('checked', `checked--${a.verified}`)}>
        {a.verified === 'docs' ? <BadgeCheck aria-hidden="true" /> : <Info aria-hidden="true" />}
        <span>{VERIFIED_NOTE[a.verified]}</span>
      </p>
      {a.requirement && (
        <p className="req">
          <Info aria-hidden="true" />
          <span>{rich(a.requirement)}</span>
        </p>
      )}
      {a.intro && <p className="wz__intro">{a.intro}</p>}
      <StepList steps={a.steps} />
      {a.alt && (
        <div className="alt">
          <h4 className="alt__title">{a.alt.title}</h4>
          <StepList steps={a.alt.steps} />
        </div>
      )}
      {a.id !== 'other' && <SelfConnect />}
    </>
  );
}

function Verify() {
  return (
    <div className="verify">
      <div className="verify__main">
        <p className="wz__intro">Откройте новый чат с ассистентом и отправьте первый запрос:</p>
        <PromptBlock text={FIRST_PROMPT} what="первый запрос" />
        <h4 className="verify__title">Что должно получиться</h4>
        <ul className="verify__list">
          <li>
            <Check aria-hidden="true" />
            <span>Ассистент обратится к WB и покажет до трёх товаров.</span>
          </li>
          <li>
            <Check aria-hidden="true" />
            <span>
              У каждого товара отмечены ваши условия: <b className="mark mark--ok">✓</b> выполнено,{' '}
              <b className="mark mark--no">✗</b> не выполнено или <b className="mark mark--na">нет данных</b>.
            </span>
          </li>
          <li>
            <Check aria-hidden="true" />
            <span>
              В тестовом каталоге нет мыши под все три условия сразу — ассистент честно скажет об этом и покажет
              ближайшие варианты.
            </span>
          </li>
        </ul>
        <p className="verify__fail">
          <CircleDashed aria-hidden="true" />
          <span>
            Ассистент отвечает без карточек и ссылается на интернет? Проверьте, что коннектор WB включён в этом чате, и
            попросите прямо: «Найди в WB…».
          </span>
        </p>
      </div>
      <figure className="verify__shot">
        <img src="./assets/01_search.png" alt="Ожидаемый ответ: три карточки с отметками условий" loading="lazy" decoding="async" width="1140" height="1296" />
        <figcaption>Так выглядит ответ в прототипе</figcaption>
      </figure>
    </div>
  );
}

export function Wizard() {
  // На сервере и при гидрации — всегда шаг 1 без выбора; хэш читаем после монтирования.
  const [aid, setAid] = useState<string | null>(null);
  const [step, setStep] = useState<StepNo>(1);
  const cardRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const userMoved = useRef(false);
  const a = findAssistant(aid);

  useEffect(() => {
    const apply = (initial: boolean) => {
      const parsed = parseHash(window.location.hash);
      if (!parsed) return;
      setAid(parsed.id);
      setStep(parsed.step);
      // У «#connect/…» нет элемента с таким id — прокручиваем к мастеру сами.
      const scroll = () => document.getElementById('connect')?.scrollIntoView({ behavior: initial ? 'auto' : 'smooth' });
      if (initial) requestAnimationFrame(scroll);
      else scroll();
    };
    apply(true);
    const onHash = () => apply(false);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // После действия пользователя: хэш в адресе, фокус на заголовке шага, мастер в поле зрения.
  useEffect(() => {
    if (!userMoved.current) return;
    userMoved.current = false;
    const hash = buildHash(aid, step);
    if (window.location.hash !== hash) window.history.replaceState(null, '', hash);
    headRef.current?.focus({ preventScroll: true });
    const card = cardRef.current;
    if (!card) return;
    const top = card.getBoundingClientRect().top;
    if (top < 76 || top > window.innerHeight * 0.6) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: window.scrollY + top - 88, behavior: reduce ? 'auto' : 'smooth' });
    }
  }, [aid, step]);

  const go = useCallback((next: StepNo, id?: string | null) => {
    userMoved.current = true;
    if (id !== undefined) setAid(id);
    setStep(next);
  }, []);

  const canNext = step === 1 ? Boolean(a) : step === 2;
  const titles: Record<StepNo, string> = {
    1: 'Выберите ассистента',
    2: a ? (a.id === 'other' ? 'Общий способ подключения' : `${a.name}: как подключить`) : 'Инструкция',
    3: 'Проверьте, что работает',
  };

  return (
    <section className="section section--tint" id="connect" aria-labelledby="connect-title">
      <div className="container">
        <SectionHead
          id="connect-title"
          eyebrow="Подключение"
          title="Подключите WB за пару минут"
          lead="Выберите своего ассистента — покажем точные шаги. Адрес сервера один для всех."
        />

        <div className="wz" ref={cardRef} data-reveal="">
          <ol className="stepper" aria-label="Шаги подключения">
            {STEP_LABELS.map((label, i) => {
              const n = (i + 1) as StepNo;
              const disabled = n > 1 && !a;
              const state = n === step ? 'current' : n < step ? 'done' : 'todo';
              return (
                <li className={cx('stepper__item', `is-${state}`)} key={label}>
                  <button
                    type="button"
                    className="stepper__btn"
                    onClick={() => go(n)}
                    disabled={disabled}
                    aria-current={n === step ? 'step' : undefined}
                  >
                    <span className="stepper__num" aria-hidden="true">
                      {state === 'done' ? <Check /> : n}
                    </span>
                    <span className="stepper__label">
                      <span className="sr-only">Шаг {n}: </span>
                      {label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="wz__panel" key={`${step}-${aid ?? ''}`}>
            <div className="wz__head">
              {step === 2 && a && <LogoBadge logo={a.logo} size="lg" />}
              <div className="wz__headtext">
                <p className="wz__kicker">Шаг {step} из 3</p>
                <h3 className="wz__title" ref={headRef} tabIndex={-1}>
                  {titles[step]}
                </h3>
              </div>
              {step === 2 && a?.docUrl && (
                <a className="doclink" href={a.docUrl} target="_blank" rel="noopener noreferrer">
                  <BookOpen aria-hidden="true" />
                  Документация ассистента
                  <span className="sr-only"> (откроется в новой вкладке)</span>
                </a>
              )}
            </div>

            {step === 1 && (
              <>
                <ul className="tiles">
                  {ASSISTANTS.map((it) => (
                    <li key={it.id}>
                      <button
                        type="button"
                        className={cx('tile', aid === it.id && 'is-selected')}
                        aria-pressed={aid === it.id}
                        onClick={() => go(2, it.id)}
                      >
                        <LogoBadge logo={it.logo} />
                        <span className="tile__text">
                          <span className="tile__name">{it.name}</span>
                          <span className="tile__sub">{it.sub}</span>
                        </span>
                        {it.status === 'soon' && <span className="badge badge--soon tile__badge">Скоро</span>}
                        <span className="tile__check" aria-hidden="true">
                          <Check />
                        </span>
                      </button>
                    </li>
                  ))}
                  <li className="tiles__wide">
                    <button
                      type="button"
                      className={cx('tile tile--wide', aid === OTHER.id && 'is-selected')}
                      aria-pressed={aid === OTHER.id}
                      onClick={() => go(2, OTHER.id)}
                    >
                      <LogoBadge logo={OTHER.logo} />
                      <span className="tile__text">
                        <span className="tile__name">Другой ассистент</span>
                        <span className="tile__sub">Общий способ — или попросите ассистента подключить WB самому</span>
                      </span>
                      <ArrowRight className="tile__arrow" aria-hidden="true" />
                    </button>
                  </li>
                </ul>
              </>
            )}

            {step === 2 && a && <Instruction a={a} />}
            {step === 3 && <Verify />}
          </div>

          <p className="wz__beta">
            <Info aria-hidden="true" />
            <span>
              Это бета: вход в аккаунт WB пока не нужен и не поддерживается — он появится после согласования с WB.
              Заказы в бете тестовые, деньги не списываются.
            </span>
          </p>

          <div className="wz__nav">
            <button type="button" className="btn btn--ghost" onClick={() => go((step - 1) as StepNo)} disabled={step === 1}>
              <ArrowLeft aria-hidden="true" />
              Назад
            </button>
            {step < 3 ? (
              <button type="button" className="btn btn--primary" onClick={() => go((step + 1) as StepNo)} disabled={!canNext}>
                {step === 2 && a?.status === 'soon' ? 'Что проверить после подключения' : 'Далее'}
                <ArrowRight aria-hidden="true" />
              </button>
            ) : (
              <button type="button" className="btn btn--soft" onClick={() => go(1)}>
                <RotateCcw aria-hidden="true" />
                Выбрать другого ассистента
              </button>
            )}
          </div>
          {step === 1 && !a && (
            <p className="wz__hint" aria-live="polite">
              Выберите ассистента, чтобы продолжить
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
