import { LuCheck, LuHeart, LuMapPin, LuSearch, LuShoppingCart, LuUser, LuX } from 'react-icons/lu';
import { MouseArt } from '../components/ChatMock';
import { WbLogo } from './WbLogo';

const NOTE = 'Макет для презентации · концепт студенческого проекта ЦУ · не является официальным материалом WB';

/** Мини-сцена справа на баннере: реплика, карточка с отметками, сферы. */
function Scene({ small }: { small?: boolean }) {
  return (
    <div className={small ? 'scene scene--s' : 'scene'} aria-hidden="true">
      <span className="bn-orb bn-orb--1" />
      <span className="bn-orb bn-orb--2" />
      <span className="bn-orb bn-orb--glass" />
      <p className="scene__bubble">{small ? 'Мышь до 3 000 ₽' : 'Нужна беспроводная бесшумная мышь до 3 000 ₽'}</p>
      <div className="scene__card">
        <div className="scene__img">
          <MouseArt tone="pearl" id={small ? 'bs' : 'bd'} />
        </div>
        <div className="scene__info">
          <p className="scene__price">1 510 ₽</p>
          {!small && <p className="scene__name">TravelMouse / Мышь для ноутбука</p>}
          <ul className="scene__checks">
            <li className="ok">
              <LuCheck /> беспроводная
            </li>
            <li className="ok">
              <LuCheck /> до 3 000 ₽
            </li>
            {!small && (
              <li className="no">
                <LuX /> не бесшумная
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Banner({ size }: { size: 'desktop' | 'mobile' }) {
  const small = size === 'mobile';
  return (
    <div className={`bn bn--${size}`} id={`banner-${size}`}>
      <div className="bn__copy">
        <p className="bn__tag">Новое · бета</p>
        <p className="bn__title">Выбирайте товары в&nbsp;ИИ&#8209;ассистенте</p>
        <p className="bn__sub">WB теперь в ГигаАгенте и других чатах</p>
        <span className="bn__btn">Подключить</span>
      </div>
      <Scene small={small} />
    </div>
  );
}

function Placeholders({ n }: { n: number }) {
  return (
    <div className="ph" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <div className="ph__card" key={i}>
          <div className="ph__img" />
          <div className="ph__line ph__line--price" />
          <div className="ph__line" />
          <div className="ph__line ph__line--short" />
        </div>
      ))}
    </div>
  );
}

export function MockBanner() {
  return (
    <main className="mock">
      <h1 className="mock__h">Макет: баннер на главной WB</h1>
      <p className="mock__note">{NOTE}</p>

      <section className="board">
        <h2 className="board__label">Главная WB, десктоп · баннер 1200 × 300</h2>
        <div className="site" id="ctx-desktop">
          <div className="site__bar">
            <WbLogo className="site__logo" />
            <div className="site__search">
              <LuSearch aria-hidden="true" />
              <span>Найти на Wildberries</span>
            </div>
            <ul className="site__icons" aria-hidden="true">
              <li>
                <LuMapPin />
                Адреса
              </li>
              <li>
                <LuUser />
                Войти
              </li>
              <li>
                <LuShoppingCart />
                Корзина
              </li>
            </ul>
          </div>
          <div className="site__body">
            <Banner size="desktop" />
            <Placeholders n={6} />
          </div>
        </div>
      </section>

      <section className="board">
        <h2 className="board__label">Приложение WB, главная · баннер 360 × 180</h2>
        <div className="app" id="ctx-mobile">
          <div className="app__bar">
            <div className="app__search">
              <LuSearch aria-hidden="true" />
              <span>Найти на Wildberries</span>
            </div>
            <LuHeart aria-hidden="true" />
          </div>
          <Banner size="mobile" />
          <div className="app__body">
            <Placeholders n={4} />
          </div>
        </div>
      </section>
    </main>
  );
}
