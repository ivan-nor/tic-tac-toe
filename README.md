# Крестики-нолики

Небольшой **full-stack** pet-проект: браузерный клиент на Vue 3 и REST API на NestJS. Можно зарегистрироваться, войти, создать игру с человеком или с ботом, дойти до конца партии и переключить язык ru/en. Собран как учебный кейс «Школа 21», но по структуре ближе к тому, что показывают на собеседованиях: слои на бэке, состояние на фронте, e2e поверх реального API, Docker с одним публичным портом.

Исходное ТЗ: [README_RUS.md](../README_RUS.md).

## Зачем этот репозиторий

На созвоне обычно не читают каждый файл — смотрят, **как ты мыслишь**. Здесь можно коротко рассказать:

- как разделены **UI → состояние → HTTP → API → домен**;
- почему авторизация сейчас **Basic + sessionStorage**, а не «вечный токен в localStorage»;
- как устроены **игровые сценарии** (join, ходы, бот, опрос состояния);
- как проверяешь качество: **unit + integration + Playwright** и один `make check` перед релизом мысли.

Если нужно за 30 секунд показать продукт: `make docker` и открыть [http://localhost:8080](http://localhost:8080).

## Как устроено приложение

```
Браузер (Vue 3)
  Router + guards (гость / авторизован)
  Vuex (auth, games) + composables
  Axios → Basic Auth из sessionStorage
        ↓
NestJS (порт 3000)
  Auth: register / login, bcrypt в репозитории
  Game: CRUD партий, join, ходы, ответ бота (minimax)
  In-memory хранилище (данные живут до перезапуска)
```

**Фронт** (`tic-tac-toe-frontend/`): Composition API, Vue Router с `requireAuth` / `requireGuest`, Vuex-модули для сессии и списка игр, сервисный слой для правил доски и маппинга API, `vue-i18n`, формы на vee-validate + yup, ошибки API в toast через коды и переводы.

**Бэк** (`tic-tac-toe-api/`): контроллеры HTTP, доменная логика (валидация хода, победа/ничья, joinable-список), репозитории в памяти. Отдельные unit-тесты на правила и e2e на сценарии с supertest.

**Два способа связать фронт и API:**

| Режим | Как ходят запросы |
|--------|-------------------|
| `make dev` | Vite :5173 → API :3000, `VITE_API_BASE_URL` в `.env`, CORS на Nest |
| `make docker` | Один origin :8080: nginx отдаёт SPA и проксирует `/auth` и `/game` на API |

В Docker `VITE_API_BASE_URL` пустой — браузер бьёт в тот же хост, CORS не нужен.

## Что имеет смысл обсудить на собеседовании

- **Auth T04F:** регистрация и логин на сервере; клиент хранит пару логин/пароль в `sessionStorage` только для заголовка `Authorization: Basic`; logout чистит сессию и Vuex, пользователь на сервере остаётся. Следующий логичный шаг (T05) — JWT + refresh.
- **Идентификация в игре** идёт по `login`, не по серверному uuid пользователя — осознанное упрощение с пометкой в коде под T05.
- **Активная партия:** polling раз в секунду, блокировка доски не в свой ход, модалка исхода; для бота после хода человека сервер сам делает ответ.
- **Ошибки:** API отдаёт стабильные коды (`GameNotFound`, `NotYourTurn`, …), UI переводит их в `errors.api.`* — удобно для i18n и тестов.
- **Тесты:** пирамида (Jest/Vitest на правила и мапперы, e2e API, Playwright на пользовательские сценарии без `data-testid`, опора на роли и тексты локали). Playwright поднимает API и Vite через `webServer` в конфиге.
- **Контейнеры:** два образа, API не торчит наружу, один вход для демо и будущего деплоя.

## Быстрый старт (локальная разработка)

Нужны Node.js `^22.18` или `>=24.12` и npm (см. `engines` во frontend).

```bash
cd src
make install
cp tic-tac-toe-frontend/.env.example tic-tac-toe-frontend/.env
make dev
```

- Приложение: [http://localhost:5173](http://localhost:5173)
- API: [http://localhost:3000](http://localhost:3000)

Первый раз перед тестами во frontend:

```bash
cd tic-tac-toe-frontend && npx playwright install
```

Перезапуск API или контейнеров **обнуляет** пользователей и игры — хранилище в памяти.

## Запуск в Docker

```bash
cd src
make docker
```

Открыть [http://localhost:8080](http://localhost:8080). Остановка: `Ctrl+C` или `make docker-stop`. Если 8080 занят – поменяйте маппинг портов в `docker-compose.yml` (например `8081:80`).

## Сценарий для проверки руками

1. Регистрация → переход на вход → логин.
2. Список игр → «Создать» → партия с компьютером → ход по пустой клетке.
3. Переключить RU/EN в шапке.
4. «Выйти» на странице игр.

## Команды из каталога `src/`

Общий `Makefile` дергает оба подпроекта; у каждого свой `Makefile` для точечных задач.

| Команда | Когда использовать |
|---------|-------------------|
| `make install` | после клона |
| `make dev` | ежедневная разработка |
| `make check` | перед пушем / перед собесом: lint, типы, все тесты |
| `make test` | только тесты, без линтера |
| `make coverage` | посмотреть unit-покрытие в `*/coverage/` |
| `make build` / `make start` | проверить production-сборку |
| `make clean` | убрать `dist`, `coverage`, отчёты Playwright (`playwright-report`, `test-results`) |
| `make docker` | поднять стек одной командой |

`make check` может занять несколько минут: Playwright гоняет сценарии в chromium, firefox и webkit.

## Стек

![Vue](https://img.shields.io/badge/Vue-3-4FC08D?logo=vuedotjs&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vitest](https://img.shields.io/badge/unit-Vitest-6E9F18?logo=vitest&logoColor=white)
![Jest](https://img.shields.io/badge/unit-Jest-C21325?logo=jest&logoColor=white)
![Playwright](https://img.shields.io/badge/e2e-Playwright-2EAD33?logo=playwright&logoColor=white)

Дополнительно на фронте: Vue Router, Vuex, Axios, vee-validate, yup, vue-i18n, daisyUI + Tailwind, vue3-toastify.

## Где копать глубже

| Часть | Каталог | Dev-порт |
|-------|---------|----------|
| API | [tic-tac-toe-api/](./tic-tac-toe-api/) | 3000 |
| Клиент | [tic-tac-toe-frontend/](./tic-tac-toe-frontend/) | 5173 |

Compose и nginx-прокси: [`docker-compose.yml`](./docker-compose.yml) в этом каталоге.