import { DISCLAIMER, NAV, REPO_URL } from '../config';
import { GlyphIcon, Wordmark } from './ui';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <Wordmark />
            <p className="footer__tag">Каталог WB в вашем ИИ-ассистенте. Бета на тестовом каталоге.</p>
          </div>
          <nav className="footer__nav" aria-label="Разделы страницы в подвале">
            {NAV.map((n) => (
              <a key={n.href} href={n.href}>
                {n.label}
              </a>
            ))}
          </nav>
          <a className="footer__repo" href={REPO_URL} target="_blank" rel="noopener noreferrer">
            <GlyphIcon name="github" />
            Код прототипа на GitHub
            <span className="sr-only"> (откроется в новой вкладке)</span>
          </a>
        </div>
        <div className="footer__bottom">
          <p className="footer__disclaimer">{DISCLAIMER}</p>
          <p className="footer__copy">© 2026 · Команда «Тренды», ЦУ</p>
        </div>
      </div>
    </footer>
  );
}
