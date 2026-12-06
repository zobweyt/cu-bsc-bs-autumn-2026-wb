import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { LuArrowUpRight, LuCheck, LuCopy } from 'react-icons/lu';
import { AnimatePresence, motion } from 'motion/react';
import { TextMorph } from 'torph/react';
import { WebHaptics } from 'web-haptics';
import { GLYPHS, type GlyphName } from '../data/glyphs';

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/* ── Тактильный отклик ───────────────────────────────────────────────────── */

let haptics: WebHaptics | undefined;

/** Вибро-отклик на телефоне (web-haptics); на компьютере и при «меньше движения» ничего не делает. */
export function haptic(kind: 'tap' | 'success' | 'error' = 'tap') {
  if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  haptics ??= new WebHaptics();
  void haptics.trigger(kind === 'tap' ? [{ duration: 18, intensity: 0.5 }] : kind).catch(() => {});
}

/** Лёгкий отклик на нажатие любой кнопки, ссылки и раскрывающегося вопроса. */
export function useTapHaptics() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest('button, a, summary, [role="button"]');
      // у кнопок копирования свой отклик — «успех» после записи в буфер
      if (!el || el.matches(':disabled, .copybtn')) return;
      haptic('tap');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
}

/* ── Копирование ─────────────────────────────────────────────────────────── */

export async function copyText(raw: string): Promise<boolean> {
  // В вёрстке суммы держатся неразрывными пробелами — в буфер кладём обычные.
  const text = raw.replace(/\u00a0/g, ' ');
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // нет разрешения или фокуса — пробуем запасной способ ниже
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

const ToastCtx = createContext<(text: string) => void>(() => {});

/** Один тост на страницу; регион aria-live озвучивает «Скопировано». */
export function ToastProvider({ children }: { children: ReactNode }) {
  // bump — сколько раз тост вызвали, пока он уже на экране: на каждый повтор он подпрыгивает.
  const [toast, setToast] = useState<{ bump: number; text: string } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const notify = useCallback((text: string) => {
    window.clearTimeout(timer.current);
    setToast((prev) => ({ bump: prev ? prev.bump + 1 : 0, text }));
    timer.current = window.setTimeout(() => setToast(null), 2000);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <ToastCtx.Provider value={notify}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <motion.div
              // Ключ постоянный: при повторном копировании тост остаётся на месте, а не появляется заново.
              key="toast"
              className="toast-wrap"
              initial={{ opacity: 0, y: 24, scale: 0.9, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: 12, scale: 0.94, filter: 'blur(4px)' }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
            >
              <div className={cx('toast', toast.bump > 0 && 'is-bump')} key={toast.bump}>
                <LuCheck aria-hidden="true" />
                {toast.text}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/** Возвращает `copy(text)` и флаг «только что скопировано» для подсветки кнопки. */
export function useCopy(): [boolean, (text: string) => void] {
  const notify = useContext(ToastCtx);
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = useCallback(
    (text: string) => {
      void copyText(text).then((ok) => {
        notify(ok ? 'Скопировано' : 'Не получилось скопировать — выделите текст вручную');
        haptic(ok ? 'success' : 'error');
        if (!ok) return;
        setDone(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setDone(false), 1800);
      });
    },
    [notify],
  );
  return [done, copy];
}

type CopyButtonProps = {
  text: string;
  /** Что именно копируется — для скринридера («Копировать адрес MCP-сервера»). */
  what?: string;
  label?: string;
  variant?: 'solid' | 'soft' | 'ghost' | 'white';
  iconOnly?: boolean;
  className?: string;
};

export function CopyButton({ text, what, label = 'Копировать', variant = 'soft', iconOnly, className }: CopyButtonProps) {
  const [done, copy] = useCopy();
  return (
    <button
      type="button"
      className={cx('copybtn', `copybtn--${variant}`, iconOnly && 'copybtn--icon', done && 'is-done', className)}
      onClick={() => copy(text)}
      aria-label={what ? `${label} ${what}` : iconOnly ? label : undefined}
    >
      <span className="copybtn__icon" aria-hidden="true">
        <LuCopy className="copybtn__copy" />
        <LuCheck className="copybtn__check" />
      </span>
      {!iconOnly && (
        <span className="copybtn__label">
          <TextMorph as="span" className="copybtn__text">
            {done ? 'Скопировано' : label}
          </TextMorph>
        </span>
      )}
    </button>
  );
}

/* ── Вордмарк ────────────────────────────────────────────────────────────── */

/**
 * Текстовый вордмарк «WB | MCP»: «WB» градиентом, черта и «MCP» моноширинным шрифтом. Официальный логотип Wildberries на лендинге
 * намеренно не используется: это концепт, а не сервис WB.
 */
export function Wordmark({ href = '#top', tone = 'brand' }: { href?: string; tone?: 'brand' | 'white' }) {
  return (
    <a className={cx('wordmark', tone === 'white' && 'wordmark--white')} href={href} aria-label="WB MCP — в начало страницы">
      <span className="wordmark__wb">WB</span>
      <span className="wordmark__bar" aria-hidden="true" />
      <span className="wordmark__mcp">MCP</span>
    </a>
  );
}

/* ── Логотипы ассистентов ────────────────────────────────────────────────── */

export type Logo =
  | { kind: 'glyph'; glyph: GlyphName; bg: string; fg: string; border?: boolean }
  | { kind: 'mono'; text: string; bg: string; fg: string; border?: boolean }
  | { kind: 'img'; src: string; bg: string; fg: string; border?: boolean };

export function LogoBadge({ logo, size = 'md' }: { logo: Logo; size?: 'md' | 'lg' }) {
  const style = { background: logo.bg, color: logo.fg };
  const cls = cx('logo', `logo--${size}`, logo.border && 'logo--border');
  if (logo.kind === 'glyph') {
    return (
      <span className={cls} style={style} aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <path d={GLYPHS[logo.glyph]} fill="currentColor" />
        </svg>
      </span>
    );
  }
  if (logo.kind === 'img') {
    return (
      <span className={cx(cls, 'logo--img')} style={style} aria-hidden="true">
        <img src={logo.src} alt="" width="96" height="96" decoding="async" />
      </span>
    );
  }
  return (
    <span className={cx(cls, 'logo--mono')} style={style} aria-hidden="true">
      <span>{logo.text}</span>
    </span>
  );
}

export function GlyphIcon({ name, className }: { name: GlyphName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={GLYPHS[name]} fill="currentColor" />
    </svg>
  );
}

/* ── Мини-разметка в текстах: **жирный**, `код` и [ссылка](https://…) ────── */

export function rich(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https:\/\/[^)\s]+\))/g).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\((https:\/\/[^)\s]+)\)$/);
    if (link) {
      return (
        <a key={i} className="tlink" href={link[2]} target="_blank" rel="noopener noreferrer">
          {link[1]}
          <LuArrowUpRight aria-hidden="true" />
          <span className="sr-only"> (откроется в новой вкладке)</span>
        </a>
      );
    }
    return part;
  });
}

/* ── Блок кода с копированием ────────────────────────────────────────────── */

export function CodeBlock({ code, label, what }: { code: string; label?: string; what?: string }) {
  return (
    <div className="code">
      <div className="code__bar">
        <span className="code__label">{label ?? 'Команда'}</span>
        <CopyButton text={code} what={what ?? 'код'} variant="ghost" />
      </div>
      <pre className="code__pre" tabIndex={0} aria-label={label ?? 'Код'}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

/** Текст-подсказка (запрос для ассистента) с копированием. */
export function PromptBlock({ text, what }: { text: string; what?: string }) {
  return (
    <div className="prompt">
      <p className="prompt__text">«{text}»</p>
      <CopyButton text={text} what={what ?? 'запрос'} variant="solid" />
    </div>
  );
}

export function SectionHead({
  eyebrow,
  title,
  lead,
  id,
  align = 'left',
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  id?: string;
  align?: 'left' | 'center';
}) {
  return (
    <div className={cx('shead', align === 'center' && 'shead--center')} data-reveal="">
      {eyebrow && <p className="shead__eyebrow">{eyebrow}</p>}
      <h2 className="shead__title" id={id}>
        {title}
      </h2>
      {lead && <p className="shead__lead">{lead}</p>}
    </div>
  );
}
