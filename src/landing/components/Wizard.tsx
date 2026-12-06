import { useCallback, useEffect, useRef, useState } from 'react';
import { LuArrowLeft, LuArrowRight, LuBadgeCheck, LuBookOpen, LuCheck, LuCircleDashed, LuInfo, LuRotateCcw } from 'react-icons/lu';
import { motion } from 'motion/react';
import { FIRST_PROMPT, SELF_CONNECT_PROMPT } from '../config';
import { ASSISTANTS, OTHER, findAssistant, type Assistant, type Step } from '../data/assistants';
import { CodeBlock, CopyButton, LogoBadge, PromptBlock, SectionHead, cx, rich } from './ui';

type StepNo = 1 | 2 | 3;

const STEP_LABELS = ['Ассистент', 'Инструкция', 'Проверка'] as const;

/** Насколько точно инструкция сверена с документацией ассистента — говорим об этом прямо. */
const VERIFIED_NOTE: Record<Assistant['verified'], string> = {
  docs: 'Шаги сверены с официальной документацией или исходниками официального репозитория — декабрь 2026.',
  excerpt:
    'Шаги взяты из выдержек официальной справки и руководств: страницу целиком открыть не удалось, названия пунктов могли измениться — сверьтесь с документацией.',
  principle: 'Здесь только общий принцип: точные названия пунктов меню смотрите в документации ассистента.',
};

/** `#connect/claude-code` → шаг 2, `#connect/claude-code/check` → шаг 3. */
function parseHash(hash: string): { id: string; step: StepNo } | null {
  const m = hash.match(/^#connect\/([a-z0-9-]+)(\/check)?$/);
  if (!m || !findAssistant(m[1])) return null;
  return { id: m[1], step: m[2] && findAssistant(m[1])?.status !== 'soon' ? 3 : 2 };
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
      <p className="selfc__kicker">Другой способ</p>
      <h4 className="selfc__title">Попросите ассистента подключить сервер самому</h4>
      <p className="selfc__text">
        Подходит агентным ассистентам, у которых есть доступ к терминалу и собственным настройкам, — например, Claude
        Code, Codex или OpenCode. Шаги выше тогда не нужны: отправьте ассистенту это сообщение.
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
        <h4 className="soon__title">Нужно размещение в каталоге плагинов</h4>
        <p className="soon__text">
          Когда WB разместят в каталоге плагинов ГигаАгента, достаточно будет найти «WB» и нажать «Подключить».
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
        {a.verified === 'docs' ? <LuBadgeCheck aria-hidden="true" /> : <LuInfo aria-hidden="true" />}
        <span>{VERIFIED_NOTE[a.verified]}</span>
      </p>
      {a.requirement && (
        <p className="req">
          <LuInfo aria-hidden="true" />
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
      <SelfConnect />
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
            <LuCheck aria-hidden="true" />
            <span>Ассистент обратится к WB и покажет до трёх товаров.</span>
          </li>
          <li>
            <LuCheck aria-hidden="true" />
            <span>
              У каждого товара отмечены ваши условия: <b className="mark mark--ok">✓</b> выполнено,{' '}
              <b className="mark mark--no">✗</b> не выполнено или <b className="mark mark--na">нет данных</b>.
            </span>
          </li>
          <li>
            <LuCheck aria-hidden="true" />
            <span>
              В тестовом каталоге нет мыши под все три условия сразу — ассистент честно скажет об этом и покажет
              ближайшие варианты.
            </span>
          </li>
        </ul>
        <p className="verify__fail">
          <LuCircleDashed aria-hidden="true" />
          <span>
            Ассистент отвечает без карточек и ссылается на интернет? Проверьте, что коннектор WB включён в этом чате, и
            попросите прямо: «Найди в WB…».
          </span>
        </p>
      </div>
      <figure className="verify__shot">
        <img src="./assets/01_search.png" alt="Ожидаемый ответ: три карточки с отметками условий" loading="lazy" decoding="async" width="1200" height="1500" />
        <figcaption>Так выглядит ответ в прототипе</figcaption>
      </figure>
    </div>
  );
}

/**
 * Ставит карточку мастера под шапку — на том же расстоянии, что и якоря разделов.
 * Положение считаем по offsetTop: на него не влияет transform от анимации появления.
 */
function scrollToCard(card: HTMLElement | null, instant = false) {
  if (!card) return;
  let y = 0;
  for (let el: HTMLElement | null = card; el; el = el.offsetParent as HTMLElement | null) y += el.offsetTop;
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 93;
  const target = Math.max(0, y - pad);
  if (Math.abs(window.scrollY - target) <= 4) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: target, behavior: instant || reduce ? 'auto' : 'smooth' });
}

export function Wizard() {
  // На сервере и при гидрации — всегда шаг 1 без выбора; хэш читаем после монтирования.
  const [aid, setAid] = useState<string | null>(null);
  const [step, setStep] = useState<StepNo>(1);
  const cardRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const userMoved = useRef(false);
  // Панель шага въезжает со стороны, куда идёт пользователь; первый показ — без анимации.
  const dir = useRef(0);
  const a = findAssistant(aid);

  useEffect(() => {
    const apply = (initial: boolean) => {
      const parsed = parseHash(window.location.hash);
      if (!parsed) return;
      setAid(parsed.id);
      setStep(parsed.step);
      // У «#connect/…» нет элемента с таким id — прокручиваем к карточке мастера сами.
      const scroll = () => scrollToCard(cardRef.current, initial);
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
    scrollToCard(cardRef.current);
  }, [aid, step]);

  const go = useCallback((next: StepNo, id?: string | null) => {
    userMoved.current = true;
    if (id !== undefined) setAid(id);
    setStep((prev) => {
      dir.current = next >= prev ? 1 : -1;
      return next;
    });
  }, []);

  const canNext = step === 1 ? Boolean(a) : step === 2 && a?.status !== 'soon';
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
          lead="Выберите своего ассистента — покажем шаги подключения. Адрес сервера один для всех."
        />

        <div className="wz" ref={cardRef} data-reveal="">
          <ol className="stepper" aria-label="Шаги подключения">
            {STEP_LABELS.map((label, i) => {
              const n = (i + 1) as StepNo;
              const disabled = (n > 1 && !a) || (n === 3 && a?.status === 'soon');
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
                      {state === 'done' ? <LuCheck /> : n}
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

          <motion.div
            className="wz__panel"
            key={`${step}-${aid ?? ''}`}
            initial={dir.current ? { opacity: 0, x: 36 * dir.current, filter: 'blur(8px)' } : false}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            transition={{ type: 'spring', stiffness: 260, damping: 22, mass: 0.9 }}
          >
            {step > 1 && (
              <button type="button" className="wz__back" onClick={() => go((step - 1) as StepNo)}>
                <LuArrowLeft aria-hidden="true" />
                {step === 2 ? 'К выбору ассистента' : 'К инструкции'}
              </button>
            )}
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
                  <LuBookOpen aria-hidden="true" />
                  Документация ассистента
                  <span className="sr-only"> (откроется в новой вкладке)</span>
                </a>
              )}
            </div>

            {step === 1 && (
              <>
                <ul className="tiles">
                  {ASSISTANTS.map((it, i) => (
                    <motion.li
                      key={it.id}
                      initial={dir.current ? { opacity: 0, y: 14, scale: 0.96 } : false}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 17, delay: i * 0.035 }}
                    >
                      <motion.button
                        type="button"
                        className={cx('tile', aid === it.id && 'is-selected')}
                        aria-pressed={aid === it.id}
                        onClick={() => go(2, it.id)}
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 15 }}
                      >
                        <LogoBadge logo={it.logo} />
                        <span className="tile__text">
                          <span className="tile__name">{it.name}</span>
                          <span className="tile__sub">{it.sub}</span>
                        </span>
                        {it.status === 'soon' && <span className="badge badge--soon tile__badge">Скоро</span>}
                        <span className="tile__check" aria-hidden="true">
                          <LuCheck />
                        </span>
                      </motion.button>
                    </motion.li>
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
                      <LuArrowRight className="tile__arrow" aria-hidden="true" />
                    </button>
                  </li>
                </ul>
              </>
            )}

            {step === 2 && a && <Instruction a={a} />}
            {step === 3 && <Verify />}
          </motion.div>

          <p className="wz__beta">
            <LuInfo aria-hidden="true" />
            <span>
              Это бета: вход в аккаунт WB пока не нужен и не поддерживается — вход запланирован на следующий этап, после согласования с WB.
              Заказы в бете тестовые, деньги не списываются.
            </span>
          </p>

          <div className="wz__nav">
            {step === 2 && a?.status === 'soon' ? (
              <button type="button" className="btn btn--primary" onClick={() => go(1)}>
                Выбрать другого ассистента
                <LuArrowRight aria-hidden="true" />
              </button>
            ) : step < 3 ? (
              <button type="button" className="btn btn--primary" onClick={() => go((step + 1) as StepNo)} disabled={!canNext}>
                Далее
                <LuArrowRight aria-hidden="true" />
              </button>
            ) : (
              <button type="button" className="btn btn--soft" onClick={() => go(1)}>
                <LuRotateCcw aria-hidden="true" />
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
