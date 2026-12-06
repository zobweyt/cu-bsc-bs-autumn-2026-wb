import { useEffect, useState } from 'react';
import { LuChevronDown, LuCodeXml } from 'react-icons/lu';
import { MCP_URL, SITE_URL } from '../config';
import { CodeBlock, cx } from './ui';

/** Паспорт сервера: значения — из ответа `initialize` и настроек src/server.ts. */
const FACTS: { k: string; v: string; mono?: boolean }[] = [
  { k: 'Адрес', v: MCP_URL, mono: true },
  { k: 'Транспорт', v: 'Streamable HTTP, без сессий: каждый запрос самостоятельный' },
  { k: 'Версия протокола', v: '2025-06-18', mono: true },
  { k: 'Авторизация', v: 'Не нужна: ни ключей, ни OAuth' },
  { k: 'CORS', v: 'Открыт для любого источника' },
  { k: 'Сервер', v: 'shop-mcp 0.2.0', mono: true },
];

type Tool = { name: string; args: string; text: string; ui: string };

/** Инструменты — как в ответе `tools/list`. */
const TOOLS: Tool[] = [
  {
    name: 'search_products',
    args: 'query, maxPrice?, minPrice?, wireless?, silent?, backlight?, minDpi?, maxDeliveryDays?',
    text: 'Подбор по условиям. Возвращает до трёх товаров и по каждому — какие условия выполнены. Если под все условия ничего нет, exact = false и приходят ближайшие варианты.',
    ui: 'search',
  },
  { name: 'show_product', args: 'id', text: 'Карточка товара: цена, скидка, рейтинг, наличие, срок доставки, характеристики.', ui: 'product' },
  { name: 'cart_add', args: 'id, qty?', text: 'Добавляет товар в корзину и возвращает её новое состояние.', ui: 'cart' },
  { name: 'cart_update', args: 'id, qty', text: 'Меняет количество; qty = 0 убирает товар.', ui: 'cart' },
  { name: 'show_cart', args: '—', text: 'Состав корзины, количество и итог.', ui: 'cart' },
  {
    name: 'checkout',
    args: '—',
    text: 'Передаёт корзину в оформление WB. В бете переход имитируется: создаётся тестовый заказ, деньги не списываются.',
    ui: 'order',
  },
  { name: 'show_orders', args: '—', text: 'Список заказов со статусами.', ui: 'orders' },
  { name: 'show_order', args: 'id', text: 'Один заказ: статус, состав, итог.', ui: 'order' },
  { name: 'show_stats', args: '—', text: 'Метрики прототипа: заказы, конверсии, время от поиска до оформления.', ui: 'stats' },
];

const CURL_LIST = `curl -s ${MCP_URL} \\
  -H 'Content-Type: application/json' \\
  -H 'Accept: application/json, text/event-stream' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`;

const CURL_CALL = `curl -s ${MCP_URL} \\
  -H 'Content-Type: application/json' \\
  -H 'Accept: application/json, text/event-stream' \\
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{
        "name":"search_products",
        "arguments":{"query":"мышь","wireless":true,"silent":true,"maxPrice":3000}}}'`;

const RESPONSE = `{
  "content": [{ "type": "text", "text": "Условия: беспроводная, бесшумная, до 3 000 ₽. Полностью подходящих товаров нет…" }],
  "structuredContent": {
    "conditions": ["беспроводная", "бесшумная", "до 3 000 ₽"],
    "exact": false,
    "products": [{
      "id": "201874536",
      "title": "Мышь беспроводная бесшумная Silent Pro M330",
      "brand": "ClickMate",
      "price": 3490, "oldPrice": 3880, "discount": 10,
      "rating": 4.4, "reviews": 693, "stock": 202, "deliveryDays": 1,
      "specs": [{ "key": "connection", "label": "Подключение", "value": "радио 2,4 ГГц" }],
      "checks": [
        { "condition": "беспроводная", "ok": true, "detail": "подключение: радио 2,4 ГГц" },
        { "condition": "до 3 000 ₽", "ok": false, "detail": "дороже бюджета на 490 ₽" }
      ]
    }]
  }
}`;

const CONFIG = `{
  "mcpServers": {
    "wb": { "type": "http", "url": "${MCP_URL}" }
  }
}`;

const RULES = [
  'Условия покупателя (бюджет, свойства, срок доставки) передаются в search_products отдельными параметрами.',
  'В ответе — не больше трёх вариантов, у каждого видно, какие условия выполнены.',
  'Если exact = false, ассистент прямо говорит, что полностью подходящего товара нет.',
  'Свойства, цены и сроки берутся только из ответов инструментов.',
  'Подтверждение заказа, оплата и чек остаются на стороне WB.',
];

const LIMITS = [
  'Каталог тестовый: 164 товара, бренды вымышленные.',
  'Корзина, заказы и метрики хранятся в памяти сервера, общие для всех подключений и сбрасываются при перезапуске.',
  'Входа в аккаунт WB нет; checkout создаёт тестовый заказ.',
  'В поле ok у проверки условия может быть null — значит, такого свойства нет в данных карточки.',
];

/** Сворачиваемый блок для разработчиков: что за сервер, какие инструменты и как его вызвать. */
export function Developers() {
  const [open, setOpen] = useState(false);
  // Ссылка «#dev» сразу раскрывает блок.
  useEffect(() => {
    const check = () => window.location.hash === '#dev' && setOpen(true);
    check();
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, []);

  return (
    <section className="section" id="dev" aria-labelledby="dev-title">
      <div className="container">
        <div className={cx('dev', open && 'is-open')} data-reveal="">
          <h2 className="dev__h">
            <button type="button" className="dev__btn" aria-expanded={open} aria-controls="dev-panel" onClick={() => setOpen(!open)}>
              <span className="dev__icon" aria-hidden="true">
                <LuCodeXml />
              </span>
              <span className="dev__headtext">
                <span className="dev__title" id="dev-title">
                  Для разработчиков
                </span>
                <span className="dev__sub">Как устроен MCP-сервер: транспорт, инструменты, формат ответа, примеры запросов</span>
              </span>
              <span className="qa__chev dev__chev" aria-hidden="true">
                <LuChevronDown />
              </span>
            </button>
          </h2>

          <div className="dev__panel" id="dev-panel" role="region" aria-labelledby="dev-title">
            <div className="dev__inner">
              <div className="dev__body">
                <p className="dev__lead">
                  MCP (Model Context Protocol) — открытый протокол, по которому ИИ-ассистент вызывает внешние инструменты.
                  Этот сервер даёт ассистенту девять инструментов для работы с каталогом, корзиной и заказами WB и
                  готовые виджеты для показа результата прямо в чате.
                </p>

                <dl className="dev__facts">
                  {FACTS.map((f) => (
                    <div className="dev__fact" key={f.k}>
                      <dt>{f.k}</dt>
                      <dd>{f.mono ? <code>{f.v}</code> : f.v}</dd>
                    </div>
                  ))}
                </dl>

                <h3 className="dev__h3">Инструменты</h3>
                <ul className="dev__tools">
                  {TOOLS.map((t) => (
                    <li className="dev__tool" key={t.name}>
                      <p className="dev__toolhead">
                        <code className="dev__toolname">{t.name}</code>
                        <span className="dev__ui">
                          виджет <code>ui://shop/{t.ui}</code>
                        </span>
                      </p>
                      <p className="dev__args">
                        <span>Параметры:</span> <code>{t.args}</code>
                      </p>
                      <p className="dev__tooltext">{t.text}</p>
                    </li>
                  ))}
                </ul>

                <h3 className="dev__h3">Формат ответа</h3>
                <p className="dev__p">
                  Каждый инструмент возвращает <code>content</code> — текст для ассистента — и <code>structuredContent</code>{' '}
                  — те же данные в JSON. К инструменту привязан виджет: HTML-ресурс <code>ui://shop/…</code> с типом{' '}
                  <code>text/html;profile=mcp-app</code> (расширение MCP Apps). Клиенты, которые его поддерживают, рисуют
                  карточки в чате; остальные работают с текстом и JSON.
                </p>
                <CodeBlock code={RESPONSE} label="Ответ search_products (сокращён)" what="пример ответа" />

                <h3 className="dev__h3">Примеры запросов</h3>
                <div className="dev__codes">
                  <CodeBlock code={CURL_LIST} label="Список инструментов" what="запрос списка инструментов" />
                  <CodeBlock code={CURL_CALL} label="Вызов инструмента" what="запрос вызова инструмента" />
                  <CodeBlock code={CONFIG} label="Запись в конфиге — на примере .mcp.json для Claude Code" what="запись для конфига" />
                </div>
                <p className="dev__note">
                  Ответ приходит как поток событий: одна строка <code>data: {'{…}'}</code> с JSON-RPC. Формат конфига у
                  каждого клиента свой — точный вид смотрите в разделе <a href="#connect">«Подключение»</a>. Проверка
                  доступности: <code>GET {SITE_URL}/health</code>.
                </p>

                <div className="dev__cols">
                  <div>
                    <h3 className="dev__h3">Правила для ассистента</h3>
                    <p className="dev__p">Сервер передаёт их в поле <code>instructions</code> при подключении:</p>
                    <ul className="dev__list">
                      {RULES.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="dev__h3">Ограничения беты</h3>
                    <ul className="dev__list">
                      {LIMITS.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
