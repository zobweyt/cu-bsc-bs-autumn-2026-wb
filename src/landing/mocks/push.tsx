import { IoArrowForward, IoCamera, IoFlashlight, IoHeadset, IoSnow } from 'react-icons/io5';
import { MdExpandMore, MdFingerprint, MdLock } from 'react-icons/md';

const NOTE = 'Макет для презентации · концепт студенческого проекта ЦУ · не является официальным материалом WB';

/* Значки строки состояния нарисованы по сетке системных: в наборах иконок таких нет. */

function IosCellular() {
  return (
    <svg viewBox="0 0 18 12" width="18" height="12" fill="currentColor" aria-hidden="true">
      <rect x="0" y="8" width="3" height="4" rx="0.8" />
      <rect x="5" y="5.5" width="3" height="6.5" rx="0.8" />
      <rect x="10" y="3" width="3" height="9" rx="0.8" />
      <rect x="15" y="0" width="3" height="12" rx="0.8" fillOpacity="0.4" />
    </svg>
  );
}

function IosWifi() {
  return (
    <svg viewBox="0 0 17 12" width="17" height="12" fill="currentColor" aria-hidden="true">
      <path d="M8.5 2.6c2.3 0 4.4.9 6 2.4.2.1.4.1.5 0l1-1c.2-.2.2-.4 0-.6C13.900 1.300 11.300.200 8.500.200S3.100 1.300 1 3.400c-.2.2-.2.4 0 .6l1 1c.1.1.3.1.5 0 1.600-1.500 3.700-2.400 6-2.400Z" />
      <path d="M8.500 6.300c1.300 0 2.500.5 3.400 1.300.2.200.4.200.5 0l1-1c.2-.200.2-.400 0-.600C12.100 4.800 10.400 4.100 8.500 4.100S4.900 4.800 3.600 6c-.2.200-.2.400 0 .600l1 1c.1.200.3.200.5 0 .900-.800 2.100-1.300 3.400-1.300Z" />
      <path d="M10.700 8.900c.2-.200.200-.400 0-.600-.600-.500-1.400-.800-2.200-.800s-1.600.300-2.200.800c-.2.200-.2.400 0 .600l1.900 1.900c.2.200.4.200.6 0l1.900-1.900Z" />
    </svg>
  );
}

function PixelWifi() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
      <path d="M12 21 .4 6.600C.900 6.200 5.300 2.500 12 2.500S23.100 6.200 23.600 6.600L12 21Z" />
    </svg>
  );
}

function PixelCellular() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
      <path d="M2 22h20V2L2 22Z" />
    </svg>
  );
}

function PixelBattery() {
  return (
    <svg viewBox="0 0 12 20" width="10" height="17" fill="currentColor" aria-hidden="true">
      <path d="M4 0h4v2h2.200C11.200 2 12 2.800 12 3.800v14.400c0 1-.800 1.800-1.800 1.800H1.800C.800 20 0 19.200 0 18.200V3.800C0 2.800.800 2 1.800 2H4V0Z" />
    </svg>
  );
}

type Push = { id: string; label: string; title: string; text: string; action: string };

/** Варианты пуша: разные поводы написать ассистенту. Тексты — концепт, не реальная рассылка WB. */
const PUSHES: Push[] = [
  {
    id: 'ask',
    label: 'Вопрос-крючок',
    title: 'Мышь до 3 000 ₽?',
    text: 'Просто напишите ИИ-ассистенту, что нужно, — WB подберёт три варианта и соберёт корзину',
    action: 'Подобрать с ассистентом',
  },
  {
    id: 'scroll',
    label: 'Против бесконечной ленты',
    title: 'Хватит листать каталог 👀',
    text: 'Скажите ассистенту «бесшумная беспроводная мышь до 3 000 ₽» — он покажет три варианта и честно отметит, что подходит',
    action: 'Попробовать',
  },
  {
    id: 'gift',
    label: 'Сезонный повод',
    title: 'Подарки без беготни 🎁',
    text: 'Назовите ассистенту, кому подарок и бюджет, — WB предложит варианты и сложит их в корзину',
    action: 'Выбрать подарок',
  },
  {
    id: 'new',
    label: 'Новая возможность',
    title: 'WB теперь в вашем ИИ-ассистенте',
    text: 'Подключается за пару минут, без регистрации и ключей. Спросите: «наушники для бега до 4 000 ₽»',
    action: 'Подключить',
  },
];

function IPhone({ push, id }: { push: Push; id: string }) {
  return (
    <div className="phone phone--ios" id={id}>
      <div className="lock lock--ios">
        <span className="ios__stars" aria-hidden="true" />
        <svg className="ios__moon" viewBox="0 0 400 400" aria-hidden="true">
          <defs>
            <filter id="moon-surface" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.009" numOctaves="6" seed="23" result="big" />
              <feColorMatrix
                in="big"
                type="matrix"
                values="1.05 0 0 0 -0.24  1.05 0 0 0 -0.24  1.05 0 0 0 -0.24  0 0 0 0 1"
                result="maria"
              />
              <feTurbulence type="fractalNoise" baseFrequency="0.16" numOctaves="4" seed="4" result="fine" />
              <feColorMatrix
                in="fine"
                type="matrix"
                values="0.3 0 0 0 -0.14  0.3 0 0 0 -0.14  0.3 0 0 0 -0.14  0 0 0 0 1"
                result="grain"
              />
              <feComposite in="maria" in2="grain" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" />
              <feComposite in2="SourceGraphic" operator="in" />
            </filter>
            <radialGradient id="moon-shade" cx="0.46" cy="0.42" r="0.56">
              <stop offset="0.55" stopColor="#000" stopOpacity="0" />
              <stop offset="0.9" stopColor="#000" stopOpacity="0.42" />
              <stop offset="1" stopColor="#000" stopOpacity="0.82" />
            </radialGradient>
          </defs>
          <circle cx="200" cy="200" r="198" fill="#777" filter="url(#moon-surface)" />
          <circle cx="200" cy="200" r="198" fill="url(#moon-shade)" />
        </svg>

        <div className="ios__status" aria-hidden="true">
          <span className="ios__carrier">WB Mobile</span>
          <span className="ios__sys">
            <IosCellular />
            <IosWifi />
            <span className="ios__batt">83</span>
          </span>
        </div>

        <p className="ios__date">
          Пн, 14 <IoSnow /> −3°
        </p>
        <p className="ios__time">09:41</p>

        <div className="ios__widgets" aria-hidden="true">
          <div className="ios__event">
            <span>10:00 — 21:00</span>
            <b>Заказ ждёт в пункте выдачи WB</b>
          </div>
          <span className="ios__ring ios__ring--dark">
            <i>
              <IoArrowForward />
            </i>
          </span>
          <span className="ios__ring">
            <IoHeadset />
          </span>
        </div>

        <div className="ios__stack">
          <div className="ipush">
            <span className="appicon" aria-hidden="true">
              WB
            </span>
            <div className="ipush__body">
              <p className="ipush__top">
                <span className="ipush__title">{push.title}</span>
                <span className="ipush__when">сейчас</span>
              </p>
              <p className="ipush__text">{push.text}</p>
            </div>
          </div>
          <span className="ipush__under" aria-hidden="true" />
          <p className="ios__count" aria-hidden="true">
            Ещё 2 уведомления
          </p>
        </div>

        <div className="ios__actions" aria-hidden="true">
          <span>
            <IoFlashlight />
          </span>
          <span>
            <IoCamera />
          </span>
        </div>
        <span className="ios__home" aria-hidden="true" />
      </div>
      {/* Рамка устройства — изображение от заказчика, экран в нём прозрачный. */}
      <img className="phone__frame" src="./assets/device-iphone.webp" alt="" width="978" height="2000" />
    </div>
  );
}

function Pixel({ push, id }: { push: Push; id: string }) {
  return (
    <div className="phone phone--pixel" id={id}>
      {/* Рамка с обоями — изображение от заказчика; интерфейс рисуем поверх экрана. */}
      <img className="phone__frame" src="./assets/device-pixel.webp" alt="" width="946" height="2000" />
      <div className="lock lock--pixel">
        <div className="px__status" aria-hidden="true">
          <span>WB Mobile</span>
          <span className="px__sys">
            <PixelWifi />
            <PixelCellular />
            <PixelBattery />
          </span>
        </div>

        <span className="px__lock" aria-hidden="true">
          <MdLock />
        </span>
        <p className="px__time">9:41</p>
        <p className="px__date">Пн, 14 дек.</p>

        <div className="apush">
          <p className="apush__head">
            <span className="apush__badge" aria-hidden="true">
              WB
            </span>
            <span className="apush__app">WB</span>
            <span className="apush__dot" aria-hidden="true">
              •
            </span>
            <span className="apush__when">сейчас</span>
            <span className="apush__chev" aria-hidden="true">
              <MdExpandMore />
            </span>
          </p>
          <div className="apush__main">
            <div className="apush__body">
              <p className="apush__title">{push.title}</p>
              <p className="apush__text">{push.text}</p>
            </div>
          </div>
          <p className="apush__actions">
            <span>{push.action}</span>
            <span>Не сейчас</span>
          </p>
        </div>

        <span className="px__finger" aria-hidden="true">
          <MdFingerprint />
        </span>
        <span className="px__nav" aria-hidden="true" />
      </div>
    </div>
  );
}

export function MockPush() {
  return (
    <main className="mock">
      <h1 className="mock__h">Макет: пуш-уведомления WB</h1>
      <p className="mock__note">{NOTE}</p>

      {/* Обзор: четыре повода на двух платформах — одна картинка для слайда. */}
      <section className="overview" id="push-overview">
        <h2 className="overview__title">Какие пуши могут приходить</h2>
        <p className="overview__lead">Четыре повода написать ассистенту — на iPhone и на Android</p>
        <div className="overview__row">
          {PUSHES.map((p, i) => (
            <figure className="overview__item" key={p.id}>
              {i % 2 === 0 ? <IPhone push={p} id={`ov-${p.id}`} /> : <Pixel push={p} id={`ov-${p.id}`} />}
              <figcaption>
                <b>{p.label}</b>
                <span>{i % 2 === 0 ? 'iPhone' : 'Pixel'}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <h2 className="mock__h2">Все варианты по отдельности</h2>
      <div className="phones">
        {PUSHES.map((p, i) => (
          <section className="board" key={p.id}>
            <h3 className="board__label">
              {i + 1}. {p.label}
            </h3>
            <div className="board__pair">
              <IPhone push={p} id={`iphone-${i + 1}`} />
              <Pixel push={p} id={`pixel-${i + 1}`} />
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
