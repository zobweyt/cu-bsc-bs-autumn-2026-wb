import { MCP_NAME, MCP_URL, SELF_CONNECT_PROMPT } from '../config';
import type { Logo } from '../components/ui';

/**
 * Инструкции по подключению. Каждая сверена с официальной документацией
 * ассистента (см. `docUrl`), дата сверки — декабрь 2026.
 * `verified: 'docs'` — шаги и синтаксис прочитаны в самой документации
 *   (или в исходниках официального репозитория);
 * `verified: 'excerpt'` — шаги взяты из официальной справки, но страницу
 *   целиком открыть не удалось: читали выдержки, подписи могли измениться;
 * `verified: 'principle'` — подтверждён только общий принцип, команд и
 *   названий кнопок «от себя» здесь нет.
 */
export type Step = {
  /** Мини-разметка: **жирный** для названий кнопок, `код` для команд. */
  text: string;
  code?: string;
  /** Подпись над блоком кода: «Терминал», путь к файлу и т. п. */
  codeLabel?: string;
  note?: string;
};

export type Assistant = {
  id: string;
  name: string;
  /** Короткая подпись под названием на плитке. */
  sub: string;
  logo: Logo;
  status: 'ready' | 'soon';
  verified: 'docs' | 'excerpt' | 'principle';
  docUrl?: string;
  /** Тариф, версия или режим, без которых подключить не получится. */
  requirement?: string;
  /** Вводная строка над шагами. */
  intro?: string;
  steps: Step[];
  /** Второй официальный способ (например, файл конфигурации вместо команды). */
  alt?: { title: string; steps: Step[] };
};

const json = (value: unknown) => JSON.stringify(value, null, 2);

export const ASSISTANTS: Assistant[] = [
  {
    id: 'gigaagent',
    name: 'ГигаАгент',
    sub: 'Сбер',
    logo: { kind: 'mono', text: 'Г', bg: 'linear-gradient(135deg, #21A038 0%, #12B5A6 100%)', fg: '#fff' },
    status: 'soon',
    verified: 'principle',
    steps: [],
  },
  {
    // Сверено: claude.com/docs/connectors/custom/add-unlisted и статья справки ниже.
    id: 'claude',
    name: 'Claude',
    sub: 'веб и десктоп',
    logo: { kind: 'glyph', glyph: 'claude', bg: '#D97757', fg: '#fff' },
    status: 'ready',
    verified: 'docs',
    docUrl: 'https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp',
    requirement:
      'На тарифе Free можно добавить один свой коннектор. В Team и Enterprise коннектор добавляет владелец организации.',
    steps: [
      {
        text: 'Откройте **Customize → Connectors**. В приложении: **Customize** в боковой панели, затем **Connectors**. Или сразу перейдите по адресу `claude.ai/customize/connectors`.',
      },
      { text: 'Нажмите **Add**, затем **Add custom connector**.' },
      { text: 'Вставьте адрес сервера и нажмите **Continue**:', code: MCP_URL, codeLabel: 'Адрес MCP-сервера' },
      {
        text: 'Проверьте название. В выборе способа входа оставьте вариант без авторизации — **No sign-in**: логин и ключи серверу не нужны.',
        note: 'У этого окна есть несколько вариантов, подписи полей могут немного отличаться.',
      },
      { text: 'Нажмите **Add**. Если у коннектора появится кнопка **Connect**, нажмите её.' },
      {
        text: 'В чате нажмите **+** в поле ввода и включите WB в списке **Connectors**. Когда Claude попросит разрешение на вызов инструмента, выберите **Allow once** или **Always allow**.',
      },
    ],
  },
  {
    // Сверено: code.claude.com/docs/en/mcp и /mcp-quickstart.
    id: 'claude-code',
    name: 'Claude Code',
    sub: 'терминал и IDE',
    logo: { kind: 'glyph', glyph: 'claudecode', bg: '#1F1E1D', fg: '#D97757' },
    status: 'ready',
    verified: 'docs',
    docUrl: 'https://code.claude.com/docs/en/mcp',
    steps: [
      {
        text: 'Выполните команду в терминале — в обычном, не внутри сессии `claude`:',
        code: `claude mcp add --transport http ${MCP_NAME} ${MCP_URL}`,
        codeLabel: 'Терминал',
        note: 'По умолчанию сервер добавляется только для текущего проекта. Чтобы он работал везде, добавьте флаг `--scope user`.',
      },
      {
        text: 'Проверьте подключение — у сервера должен быть статус `✔ Connected`:',
        code: 'claude mcp list',
        codeLabel: 'Терминал',
      },
      { text: 'Запустите `claude`. Команда `/mcp` внутри сессии покажет сервер и его инструменты.' },
    ],
    alt: {
      title: 'Или через файл проекта',
      steps: [
        {
          text: 'Создайте `.mcp.json` в корне проекта, запустите новую сессию и подтвердите сервер, когда Claude Code спросит:',
          code: json({ mcpServers: { [MCP_NAME]: { type: 'http', url: MCP_URL } } }),
          codeLabel: '.mcp.json',
        },
      ],
    },
  },
  {
    // Справка OpenAI прочитана только в выдержках: страницы не открылись из среды сборки.
    id: 'chatgpt',
    name: 'ChatGPT',
    sub: 'веб',
    logo: { kind: 'glyph', glyph: 'openai', bg: '#fff', fg: '#0D0D0D', border: true },
    status: 'ready',
    verified: 'excerpt',
    docUrl: 'https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt',
    requirement:
      'Свои MCP-серверы в ChatGPT есть не на всех тарифах. По справке OpenAI — в Business, Enterprise и Edu, на Pro с ограничениями. Актуальные условия — в документации.',
    steps: [
      { text: 'Откройте ChatGPT в браузере и перейдите в раздел **Plugins**.' },
      { text: 'Нажмите **+** и выберите **Add custom MCP server**.' },
      { text: 'Введите название `WB`, а в поле **Server URL** — адрес сервера:', code: MCP_URL, codeLabel: 'Адрес MCP-сервера' },
      { text: 'В поле **Authentication** выберите **No authentication**.' },
      { text: 'Отметьте **I understand and want to continue** и нажмите **Create as a plugin**.' },
      { text: 'Установите созданный плагин из своего списка. В новом чате введите `@`, выберите WB и напишите запрос.' },
    ],
  },
  {
    // Сверено по исходникам официального репозитория openai/codex:
    // codex-rs/cli/src/mcp_cmd.rs (синтаксис `codex mcp add`) и config/src/mcp_types.rs (ключи config.toml).
    id: 'codex',
    name: 'Codex',
    sub: 'CLI и IDE',
    logo: { kind: 'glyph', glyph: 'openai', bg: '#0D0D0D', fg: '#fff' },
    status: 'ready',
    verified: 'docs',
    docUrl: 'https://developers.openai.com/codex/mcp',
    steps: [
      {
        text: 'Выполните команду в терминале:',
        code: `codex mcp add ${MCP_NAME} --url ${MCP_URL}`,
        codeLabel: 'Терминал',
      },
      { text: 'Проверьте, что сервер появился в списке:', code: 'codex mcp list', codeLabel: 'Терминал' },
      { text: 'Запустите `codex`. Команда `/mcp` покажет подключённые серверы и инструменты.' },
    ],
    alt: {
      title: 'Или через файл настроек',
      steps: [
        {
          text: 'Добавьте сервер в `~/.codex/config.toml`:',
          code: `[mcp_servers.${MCP_NAME}]\nurl = "${MCP_URL}"`,
          codeLabel: '~/.codex/config.toml',
        },
      ],
    },
  },
  {
    // Формат mcp.json подтверждён официальным гайдом GitHub для Cursor
    // (github/github-mcp-server, docs/installation-guides/install-cursor.md);
    // сами страницы cursor.com из среды сборки не открылись.
    id: 'cursor',
    name: 'Cursor',
    sub: 'теперь Grok Build',
    logo: { kind: 'glyph', glyph: 'cursor', bg: '#14120B', fg: '#fff' },
    status: 'ready',
    verified: 'excerpt',
    docUrl: 'https://cursor.com/docs/mcp',
    requirement:
      'С конца ноября 2026 года Cursor называется Grok Build. Путь к файлу ниже взят из действующего руководства GitHub; если он не сработает, сверьтесь с документацией.',
    steps: [
      {
        text: 'Откройте или создайте файл `~/.cursor/mcp.json` — он действует для всех проектов. Для одного проекта подойдёт `.cursor/mcp.json` в его корне.',
      },
      {
        text: 'Добавьте сервер `wb` в `mcpServers`:',
        code: json({ mcpServers: { [MCP_NAME]: { url: MCP_URL } } }),
        codeLabel: '~/.cursor/mcp.json',
        note: 'Если в файле уже есть другие серверы, добавьте только запись `wb` внутрь существующего `mcpServers`.',
      },
      { text: 'Сохраните файл и перезапустите редактор.' },
      { text: 'Проверьте, что `wb` появился в списке MCP-серверов в настройках редактора.' },
    ],
  },
  {
    // Справка Perplexity прочитана только в выдержках.
    id: 'perplexity',
    name: 'Perplexity',
    sub: 'веб и приложение',
    logo: { kind: 'glyph', glyph: 'perplexity', bg: '#20808D', fg: '#fff' },
    status: 'ready',
    verified: 'excerpt',
    docUrl: 'https://www.perplexity.ai/help-center/en/articles/13915507-adding-custom-remote-connectors',
    requirement: 'По справке Perplexity, свои коннекторы доступны на тарифах Pro, Max и Enterprise.',
    steps: [
      { text: 'Откройте perplexity.ai и перейдите в раздел **Plugins** в боковой панели.' },
      { text: 'Нажмите **Add custom** и выберите **Add MCP connector**.' },
      { text: 'Введите название `WB` и адрес сервера:', code: MCP_URL, codeLabel: 'Адрес MCP-сервера' },
      { text: 'В блоке **Advanced** выберите **Authentication: None** и **Transport: Streamable HTTP**.' },
      { text: 'Отметьте, что понимаете риски своих коннекторов, и нажмите **Add**.' },
      { text: 'Убедитесь, что коннектор WB включён на странице **Plugins**.' },
    ],
  },
  {
    // Документация xAI прочитана только в выдержках.
    id: 'grok',
    name: 'Grok',
    sub: 'xAI',
    logo: { kind: 'mono', text: 'G', bg: '#0A0A0A', fg: '#fff' },
    status: 'ready',
    verified: 'excerpt',
    docUrl: 'https://docs.x.ai/grok/connectors',
    steps: [
      { text: 'Откройте `grok.com/connectors` и войдите в аккаунт.' },
      { text: 'Нажмите **New Connector** и выберите **Custom**.' },
      {
        text: 'Вставьте адрес MCP-сервера. Вход на сервере не требуется:',
        code: MCP_URL,
        codeLabel: 'Адрес MCP-сервера',
      },
      { text: 'Grok сам найдёт инструменты сервера — после этого WB можно использовать в диалогах.' },
    ],
  },
  {
    // Путь в меню и ключ serverUrl подтверждены официальным гайдом GitHub для Antigravity
    // (github/github-mcp-server, docs/installation-guides/install-antigravity.md).
    id: 'antigravity',
    name: 'Google Antigravity',
    sub: 'агентная IDE',
    logo: {
      kind: 'mono',
      text: 'A',
      bg: 'linear-gradient(135deg, #4285F4 0%, #9B72F2 48%, #EA4335 100%)',
      fg: '#fff',
    },
    status: 'ready',
    verified: 'excerpt',
    docUrl: 'https://antigravity.google/docs/mcp',
    requirement:
      'Шаги описывают Antigravity IDE. В отдельном приложении Antigravity раздел MCP находится в настройках — точный путь смотрите в документации.',
    steps: [
      { text: 'В панели агента откройте меню **…** (Additional Options) и выберите **MCP Servers**.' },
      { text: 'Нажмите **Manage MCP Servers**, затем **View raw config** — откроется файл `mcp_config.json`.' },
      {
        text: 'Добавьте сервер и сохраните файл. Адрес удалённого сервера задаётся ключом `serverUrl`:',
        code: json({ mcpServers: { [MCP_NAME]: { serverUrl: MCP_URL } } }),
        codeLabel: 'mcp_config.json',
      },
      { text: 'Закройте и снова откройте Antigravity. В меню **… → MCP Servers** появится `wb` со списком инструментов.' },
    ],
  },
  {
    // Сверено по исходникам документации в официальном репозитории anomalyco/opencode
    // (services/site/src/docs/content/mcp-servers.mdx, ветка production).
    id: 'opencode',
    name: 'OpenCode',
    sub: 'терминал',
    logo: { kind: 'glyph', glyph: 'opencode', bg: '#211E1E', fg: '#fff' },
    status: 'ready',
    verified: 'docs',
    docUrl: 'https://opencode.ai/docs/mcp-servers/',
    steps: [
      {
        text: 'В папке проекта выполните команду:',
        code: `opencode mcp add ${MCP_NAME} --url ${MCP_URL}`,
        codeLabel: 'Терминал',
        note: 'Чтобы сервер работал во всех проектах, добавьте флаг `--global`.',
      },
      {
        text: 'Проверьте подключение — в списке должна быть строка `✓ wb  connected`:',
        code: 'opencode mcp list',
        codeLabel: 'Терминал',
      },
      { text: 'Запустите `opencode`. Команда `/mcps` покажет серверы и позволит включать и отключать их.' },
    ],
    alt: {
      title: 'Или через файл настроек',
      steps: [
        {
          text: 'Добавьте сервер в `opencode.json` в корне проекта:',
          code: json({
            $schema: 'https://opencode.ai/config.json',
            mcp: { servers: { [MCP_NAME]: { type: 'remote', url: MCP_URL } } },
          }),
          codeLabel: 'opencode.json',
          note: 'В версиях до V2 сервер записывается прямо в `mcp`, без уровня `servers`.',
        },
      ],
    },
  },
];

/** Универсальный вариант: ассистент подключает сервер сам. */
export const OTHER: Assistant = {
  id: 'other',
  name: 'Другой ассистент',
  sub: 'общий способ',
  logo: { kind: 'mono', text: '···', bg: 'linear-gradient(135deg, #ED3CCA 0%, #8306F7 100%)', fg: '#fff' },
  status: 'ready',
  verified: 'principle',
  intro:
    'Подойдёт любой ассистент, который умеет подключать удалённые MCP-серверы по HTTP. Названия пунктов меню у всех разные, принцип один.',
  steps: [
    { text: 'Найдите в настройках ассистента раздел про MCP-серверы, коннекторы или интеграции.' },
    {
      text: 'Добавьте новый удалённый сервер (remote MCP, Streamable HTTP) и вставьте адрес:',
      code: MCP_URL,
      codeLabel: 'Адрес MCP-сервера',
    },
    { text: 'Авторизацию не настраивайте: серверу не нужны OAuth и API-ключи.' },
    {
      text: 'Агентные ассистенты с доступом к терминалу и настройкам могут подключить сервер сами — отправьте им эту фразу:',
      code: SELF_CONNECT_PROMPT,
      codeLabel: 'Сообщение ассистенту',
    },
  ],
};

export const ALL_ASSISTANTS: Assistant[] = [...ASSISTANTS, OTHER];

export function findAssistant(id: string | null | undefined): Assistant | undefined {
  return id ? ALL_ASSISTANTS.find((a) => a.id === id) : undefined;
}
