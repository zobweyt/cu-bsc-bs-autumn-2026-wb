import { LuBatteryFull, LuCamera, LuFlashlight, LuSignal, LuWifi } from 'react-icons/lu';

const NOTE = 'Макет для презентации · концепт студенческого проекта ЦУ · не является официальным материалом WB';

export function MockPush() {
  return (
    <main className="mock">
      <h1 className="mock__h">Макет: пуш-уведомление WB</h1>
      <p className="mock__note">{NOTE}</p>

      <section className="board">
        <h2 className="board__label">Экран блокировки iOS · 393 × 852</h2>
        <div className="phone">
          <div className="lock" id="push-screen">
            <span className="lock__orb lock__orb--1" aria-hidden="true" />
            <span className="lock__orb lock__orb--2" aria-hidden="true" />
            <span className="lock__orb lock__orb--3" aria-hidden="true" />
            <div className="lock__status" aria-hidden="true">
              <span className="lock__carrier" />
              <span className="lock__island" />
              <span className="lock__sys">
                <LuSignal />
                <LuWifi />
                <LuBatteryFull />
              </span>
            </div>
            <p className="lock__date">понедельник, 14 декабря</p>
            <p className="lock__time">9:41</p>

            <div className="push" id="push-card">
              <span className="push__icon" aria-hidden="true">
                WB
              </span>
              <div className="push__body">
                <p className="push__top">
                  <span className="push__app">WB</span>
                  <span className="push__when">сейчас</span>
                </p>
                <p className="push__text">Подберите мышь словами: ассистент найдёт по вашим условиям</p>
              </div>
            </div>

            <div className="lock__actions" aria-hidden="true">
              <span>
                <LuFlashlight />
              </span>
              <span>
                <LuCamera />
              </span>
            </div>
            <span className="lock__home" aria-hidden="true" />
          </div>
        </div>
      </section>
    </main>
  );
}
