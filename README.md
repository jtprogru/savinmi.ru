# [savinmi.ru](https://savinmi.ru)

[![ci](https://github.com/jtprogru/savinmi.ru/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jtprogru/savinmi.ru/actions/workflows/ci.yml)
[![Website](https://img.shields.io/website?label=My%20CV&url=https%3A%2F%2Fsavinmi.ru)](https://savinmi.ru)

Резюме Михаила Савина (Lead SRE) в виде статического сайта: опыт, навыки, проекты, образование, награды, интересы. Собирается Astro, деплоится на GitHub Pages, живёт на своём домене.

## Стек

- [Astro](https://astro.build) 7 — статический сайтогенератор
- [Markdown](https://daringfireball.net/projects/markdown/) — контент страниц (`src/pages/*.md`)
- [mishka-ds](https://github.com/jtprogru/mishka-ds) — дизайн-система «Мишка на сервере»: цвет, шрифты, шкала, печать
- Чистый CSS, без JS-фреймворков; тема применяется inline-скриптом до отрисовки страницы
- [bun](https://bun.sh) — зависимости, запуск и сборка
- `make` — раннер локальных команд, они же используются в CI
- [markdownlint-cli2](https://github.com/DavidAnson/markdownlint-cli2) — линт контента
- GitHub Actions + GitHub Pages — сборка и деплой

## Структура

- `src/pages/` — страницы резюме (`index`, `experience`, `skills`, `projects`, `publications`, `education`, `awards`, `interests`, `privacy`) и кастомная `404.astro`
- `src/layouts/Page.astro` — общий layout: head/meta, шрифты, кнопка переключения темы по кругу (системная → светлая → тёмная → системная), Яндекс.Метрика
- `src/components/` — `Header.astro`, `Footer.astro`, `Seo.astro`
- `src/data/person.ts` — единый источник профилей и данных о сущности (футер + JSON-LD)
- `src/styles/global.css` — локальный слой поверх дизайн-системы: профиль, шапка, подвал, контентные страницы
- `vendor/mishka-ds/` — сабмодуль дизайн-системы, из него приезжают токены, шрифты и печатный слой
- `public/` — статика: `img/`, `pdf/`, `robots.txt`, `CNAME`, ключ IndexNow
- `astro.config.mjs` — конфиг Astro (site, `trailingSlash: always`, sitemap, `remark-deflist`)
- `Makefile` — локальные команды
- `scripts/bun-dependency-snapshot.mjs` — снапшот дерева зависимостей для GitHub
- `.github/workflows/ci.yml` — весь пайплайн
- `.markdownlint.yaml` — правила линтера

## Дизайн-система

`make dev` и `make build` вызывают `make ds`: npm собирает сабмодуль и проверяет контраст палитры. Алиас `@jtprogru/mishka-ds/styles.css` в `astro.config.mjs` указывает на полный `vendor/mishka-ds/dist/styles/index.css`. `Page.astro` импортирует его перед `src/styles/global.css`. Не копируйте `dist` и шрифты в проект и не правьте сгенерированные файлы.

В [mishka-ds](https://github.com/jtprogru/mishka-ds/blob/c595858/MIGRATION.md#резюме-savinmiru--astro) живут роли цветов и размеров, шрифты, стили Markdown (`.md-content`) и печатная палитра. В Astro остаются профиль, навигация, инверсный подвал, списки определений и компактная типографика резюме. Ширину всех трёх частей страницы задаёт `--resume-width`.

## Локальная разработка

Для сборки как в CI нужны [Bun](https://bun.sh) из поля `packageManager` в `package.json`, Node.js 24 с npm и `make`.

```sh
git clone --recurse-submodules https://github.com/jtprogru/savinmi.ru.git
```

Если репозиторий уже склонирован без сабмодулей — `git submodule update --init --recursive`; `make` сделает это сам, когда `vendor/mishka-ds` пуст.

```sh
make                     # список целей
make install             # зависимости
make ds                  # собрать дизайн-систему из сабмодуля
make dev                 # dev-сервер на :4321
make build               # сборка в ./dist
make preview             # предпросмотр прод-сборки
make lint                # markdownlint
make check               # линт и сборка
make dependency-snapshot # дерево зависимостей в dependency-snapshot.json
make clean               # удалить ./dist, ./.astro, снапшот и dist дизайн-системы
make distclean           # то же плюс оба ./node_modules
```

Порт переопределяется переменной: `make dev PORT=3000`.

Зависимости переустанавливаются только когда `package.json` или `bun.lock` новее `node_modules`. В CI (`CI=true`) установка идёт с `--frozen-lockfile`.

## Обновление mishka-ds

Из корня чистого клона в отдельной ветке. Если `status` показывает изменения в сайте или сабмодуле, остановитесь. Для следующего обновления замените SHA в примере на проверенный коммит.

```sh
d=vendor/mishka-ds
git status --short
git submodule update --init --recursive
git -C "$d" status --short
bun install --frozen-lockfile
make check
git -C "$d" fetch origin
git -C "$d" switch --detach c595858a158722b11f3cc2c8131f6ba58cc68967
make check
test -s "$d/dist/styles/index.css"
git diff --submodule=short -- "$d"
```

### Проверка локальной сборки

CI запускает линт и сборку. Браузерные проверки запускайте отдельно из корня сайта. Chromium нужен один раз для каждой версии Playwright из сабмодуля.

```sh
make check
(cd vendor/mishka-ds && npx playwright install chromium --only-shell)
node vendor/mishka-ds/tests/consumers/check.mjs astro dist
node scripts/check-navigation.mjs
```

[Тест Astro](https://github.com/jtprogru/mishka-ds/blob/c595858/tests/consumers/check.mjs) проверяет обе темы и часть стилей печати. [Тест навигации](scripts/check-navigation.mjs) на том же `dist` проверяет якорь Comlogic и 18 переходов Shift+Tab на странице сертификатов при 320 × 640. `make test-consumers` внутри DS работает с закреплёнными клонами, а не с локальной сборкой.

Вручную проверьте меню, пропуск навигации, переключение темы и фокус в Chromium и WebKit, в том числе при 200% масштабе. Откройте предпросмотр печати главной, опыта и проектов из обеих тем: A4, читаемый адрес Telegram на главной, заголовки рядом с текстом, нет пустых листов.

### Откат

Если только переключили SHA и ещё не добавляли указатель в индекс, вернитесь к закреплённой версии: `git submodule update --init --recursive`, затем `make check`.

После слияния отменяйте весь PR, а не один указатель под новыми стилями: `git revert <sha>` для squash или `git revert -m 1 <merge-sha>` для merge-коммита, где первый родитель — прежняя `main`. После полного отката [миграции #205](https://github.com/jtprogru/savinmi.ru/issues/205) проверьте:

```sh
git submodule update --init --recursive
git -C vendor/mishka-ds rev-parse --short HEAD  # efd11d5
make check
```

## SEO и индексация

- `src/components/Seo.astro` собирает связный JSON-LD-граф (`Person`, `WebSite`, `ProfilePage`/`WebPage`, `Organization`, `BreadcrumbList`) — данные берутся из `src/data/person.ts`, чтобы футер и разметка не расходились.
- `@astrojs/sitemap` генерирует `sitemap-index.xml` с `lastmod`, `changefreq` и приоритетами; PDF-резюме добавлено отдельной `customPages`.
- `public/robots.txt` явно разрешает AI-краулеры (OAI-SearchBot, PerplexityBot, ClaudeBot и другие).
- После каждого деплоя CI пингует IndexNow — Яндекс и Bing переобходят быстрее, чем по расписанию sitemap. Ключ по протоколу публичный и лежит в `public/<key>.txt`.
- Страница 404 закрыта от индексации через `noindex`.

## CI/CD

Push в `main` (или `workflow_dispatch`) запускает `.github/workflows/ci.yml`:

| job | что делает |
| --- | --- |
| `lint` | `make lint` — markdownlint по `src/pages/*.md` и `README.md` |
| `dependency-graph` | `make dependency-snapshot` и отправка дерева через Dependency Submission API |
| `build` | checkout с сабмодулями, `make build` (собирает дизайн-систему и сайт) и загрузка `./dist` как Pages-артефакта |
| `deploy` | публикация на GitHub Pages |
| `indexnow` | пинг IndexNow после успешного деплоя |
| `notify` | итог пайплайна в Telegram (`if: always()`) |

Граф зависимостей GitHub не читает `bun.lock`, поэтому дерево отдаётся ему явно. Без этого в графе видны только прямые зависимости и не приходят алерты по транзитивным CVE.

Уведомлениям нужны секреты репозитория `TELEGRAM_BOT_TOKEN` и `TELEGRAM_USER_ID`. Если их нет, job не падает — недоставка попадает в лог warning'ом.

## История

Сайт изначально собирался на [MkDocs Material](https://squidfunk.github.io/mkdocs-material/); в июне 2026 мигрирован на Astro (PR #194). Позже раннер переехал с Task на `make`, а пакетный менеджер с npm на bun. В августе 2026 собственные токены и шрифты заменены на дизайн-систему `mishka-ds`: PT Sans и JetBrains Mono ушли, вместо них IBM Plex Sans и Iosevka из пакета.

## License

[MIT](LICENSE)
