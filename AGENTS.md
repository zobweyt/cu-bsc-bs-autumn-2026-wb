# AGENTS

Стек: Bun + TypeScript, MCP SDK (stateless Streamable HTTP), ext-apps, zod,
React (только гостевые вьюхи в `src/ui/views/*.tsx`). Только Bun, без serverless.

- Точка входа: `src/server.ts` (Bun.serve) → `src/mcp/server.ts`.
- Тулы по доменам: `src/mcp/tools/{search,cart,favorites,orders,stats}.ts`; схемы в `src/mcp/schemas.ts`.
- Ресурсы: `src/mcp/resources.ts` (читает `dist/ui/*.html` с диска).
- Стор: `src/store/{cart,favorites,orders,metrics,format,catalog}.ts`; данные: `src/store/data.json`
  (собирается `bun scripts/gen-catalog.ts` — товары править там, не в JSON).
- Поиск по условиям: `src/store/catalog.ts`, тесты — `src/store/catalog.test.ts` (`bun test`). Отметки ✓/✗ по условиям
  покупателю не показываются (ни в виджетах, ни на лендинге) — только текстом ассистенту, что не подошло у ближайших вариантов.
- Перед коммитом: `bun run check` (сборка UI и лендинга + tsc + тесты).
- Граница MVP: `checkout` только передаёт корзину в оформление WB (имитация); оплату в чат не переносить.
- Вьюхи: `src/ui/views/*.tsx` → `dist/ui/*.html` (`bun run build:ui`).
- Лендинг: `src/landing/` → `dist/landing/` (`bun run build:landing`, пререндер React, CSS и JS вшиты в HTML);
  сервер отдаёт его на `/`, `/mock-banner`, `/mock-push`, `/assets/*`. Маршрут `/mcp` при правках лендинга не трогать.
- Значки Алисы AI и ГигаАгента в мастере — файлы заказчика (`src/landing/public/{alice.svg,gigaagent.png}`).
- Инструкции подключения: `src/landing/data/assistants.ts`; команды и названия кнопок — только из официальной
  документации, уровень сверки фиксируется в поле `verified`.
- Рамки телефонов в `/mock-push` — `src/landing/public/device-{iphone,pixel}.webp` (переданы заказчиком);
  варианты пушей — массив `PUSHES` в `src/landing/mocks/push.tsx`.
- Блок «Для разработчиков» (`components/Developers.tsx`) описывает сервер: при изменении тулов, версии
  или транспорта обновлять и его.
- Знак в шапке лендинга — текстовый (`components/ui.tsx`); фавикон — значок, переданный заказчиком (`src/landing/public/favicon.svg`).
- Иконки — `react-icons` (`lu` для интерфейса, `pi` для иллюстраций товаров; в макете пушей — `io5` и `md` как системные значки iOS и Android); анимации лендинга — `motion` и `torph`, вибро-отклик — `web-haptics`.
- Виджеты (`src/ui`) повторяют витрину WB по референсам заказчика: карточка — фото с сердечком и плашкой, красная цена,
  «бренд / название», рейтинг, кнопка с датой доставки; корзина — строки с количеством, сердечком и урной, итог с кнопкой.
  Картинку товара рисует `ProductArt`: фото из `image` (у мышей — ссылки на Викисклад, список `MOUSE_PHOTOS`
  в `scripts/gen-catalog.ts`), а если фото нет или оно не загрузилось — пиктограмма по названию. Хосты фото объявлены
  в CSP ресурса (`IMAGE_HOSTS` в `src/mcp/resources.ts`): при смене источника картинок обновлять и их. Карточки в моках лендинга — в том же виде.
