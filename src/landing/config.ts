// Единые константы лендинга «WB | MCP». Меняются здесь — подхватываются везде.

/** Публичный адрес деплоя: нужен только для абсолютных og-ссылок. */
export const SITE_URL = 'https://wb-ai-lab.vercel.app';
/** Адрес MCP-сервера, который пользователь вставляет в ассистента. */
export const MCP_URL = `${SITE_URL}/mcp`;
/** Имя сервера в конфигах ассистентов. */
export const MCP_NAME = 'wb';
export const REPO_URL = 'https://github.com/zobweyt/cu-bsc-bs-autumn-2026-wb';

export const TITLE = 'MCP WB — заказ товаров через ИИ-ассистента';
export const DESCRIPTION =
  'Подключите каталог WB к ИИ-ассистенту: опишите задачу своими словами — ассистент подберёт товары, соберёт корзину и передаст её в оформление WB. Бета на тестовом каталоге.';

export const DISCLAIMER =
  'Концепт студенческого проекта ЦУ для Wildberries · бета на тестовом каталоге · не является официальным сервисом WB';

/** Первый запрос для проверки подключения (шаг 3 мастера). */
export const FIRST_PROMPT = 'Найди беспроводную бесшумную мышь до 3 000 ₽';

/** Универсальная фраза: ассистент подключает сервер сам. */
export const SELF_CONNECT_PROMPT = `Подключи удалённый MCP-сервер Wildberries. Адрес: ${MCP_URL} — транспорт Streamable HTTP, без авторизации и API-ключей. Назови сервер «${MCP_NAME}». Когда подключишь, покажи список его инструментов и найди беспроводную бесшумную мышь до 3 000 ₽.`;

export const NAV = [
  { href: '#connect', label: 'Подключение' },
  { href: '#features', label: 'Возможности' },
  { href: '#security', label: 'Безопасность' },
  { href: '#faq', label: 'Вопросы' },
  { href: '#dev', label: 'Разработчикам' },
] as const;
