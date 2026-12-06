import { IoCamera, IoFlashlight } from 'react-icons/io5';
import { MdExpandMore, MdFingerprint, MdLock } from 'react-icons/md';
import { MouseArt } from '../components/ChatMock';

const NOTE = 'Макет для презентации · концепт студенческого проекта ЦУ · не является официальным материалом WB';

/* Значки строки состояния нарисованы по сетке системных: в наборах иконок таких нет. */

function IosCellular() {
  return (
    <svg viewBox="0 0 18 12" width="18" height="12" fill="currentColor" aria-hidden="true">
      <rect x="0" y="8" width="3" height="4" rx="0.8" />
      <rect x="5" y="5.5" width="3" height="6.5" rx="0.8" />
      <rect x="10" y="3" width="3" height="9" rx="0.8" />
      <rect x="15" y="0" width="3" height="12" rx="0.8" />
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

function IosBattery() {
  return (
    <svg viewBox="0 0 27 13" width="27" height="13" aria-hidden="true">
      <rect x="0.5" y="0.5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" strokeOpacity="0.4" />
      <rect x="2" y="2" width="20" height="9" rx="2.4" fill="currentColor" />
      <path d="M25 4.3v4.4c.9-.3 1.500-1.200 1.500-2.200S25.900 4.600 25 4.300Z" fill="currentColor" fillOpacity="0.45" />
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

/** Миниатюра товара в уведомлении — та же иллюстрация, что в моке чата. */
function Thumb({ id }: { id: string }) {
  return (
    <span className="thumb" aria-hidden="true">
      <MouseArt tone="graphite" id={id} />
    </span>
  );
}

function IPhone() {
  return (
    <div className="phone phone--ios" id="phone-ios">
      <div className="lock lock--ios">
        <span className="lock__orb lock__orb--1" aria-hidden="true" />
        <span className="lock__orb lock__orb--2" aria-hidden="true" />
        <span className="lock__orb lock__orb--3" aria-hidden="true" />

        <div className="ios__status" aria-hidden="true">
          <span className="ios__carrier">WB Mobile</span>
          <span className="ios__island" />
          <span className="ios__sys">
            <IosCellular />
            <IosWifi />
            <IosBattery />
          </span>
        </div>

        <p className="ios__date">понедельник, 14 декабря</p>
        <p className="ios__time">9:41</p>

        <div className="ios__stack">
          <div className="ipush" id="push-card">
            <span className="appicon" aria-hidden="true">
              WB
            </span>
            <div className="ipush__body">
              <p className="ipush__top">
                <span className="ipush__title">Мышь до 3 000 ₽?</span>
                <span className="ipush__when">сейчас</span>
              </p>
              <p className="ipush__text">
                Просто напишите ИИ-ассистенту, что нужно, — WB подберёт три варианта и соберёт корзину
              </p>
            </div>
            <Thumb id="pi" />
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
    </div>
  );
}

function Pixel() {
  return (
    <div className="phone phone--pixel" id="phone-pixel">
      <div className="lock lock--pixel">
        <span className="px__blob px__blob--1" aria-hidden="true" />
        <span className="px__blob px__blob--2" aria-hidden="true" />
        <span className="px__blob px__blob--3" aria-hidden="true" />

        <div className="px__status" aria-hidden="true">
          <span>WB Mobile</span>
          <span className="px__cam" />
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

        <div className="apush" id="push-card-pixel">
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
              <p className="apush__title">Хватит листать каталог 👀</p>
              <p className="apush__text">
                Напишите ассистенту «бесшумная беспроводная мышь до 3 000 ₽» — WB подберёт три варианта и честно
                покажет, что подходит, а что нет.
              </p>
            </div>
            <Thumb id="pa" />
          </div>
          <p className="apush__actions">
            <span>Подобрать с ассистентом</span>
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
      <h1 className="mock__h">Макет: пуш-уведомление WB</h1>
      <p className="mock__note">{NOTE}</p>

      <div className="phones">
        <section className="board">
          <h2 className="board__label">iPhone · экран блокировки iOS · 393 × 852</h2>
          <IPhone />
        </section>
        <section className="board">
          <h2 className="board__label">Pixel · экран блокировки Android · 412 × 915</h2>
          <Pixel />
        </section>
      </div>
    </main>
  );
}
