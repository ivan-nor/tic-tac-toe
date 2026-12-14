# Крестики-нолики

[![CI](https://github.com/ivan-nor/tic-tac-toe/actions/workflows/ci.yml/badge.svg)](https://github.com/ivan-nor/tic-tac-toe/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/🎮_demo-live-2ea44f?style=flat-square)](https://tic-tac-toe-web-i7b5.onrender.com/)
[![Deploy](https://img.shields.io/badge/host-Render-46E3B7?logo=render&logoColor=white)](https://render.com)

![Vue](https://img.shields.io/badge/Vue-3-4FC08D?logo=vuedotjs&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vitest](https://img.shields.io/badge/unit-Vitest-6E9F18?logo=vitest&logoColor=white)
![Jest](https://img.shields.io/badge/unit-Jest-C21325?logo=jest&logoColor=white)
![Playwright](https://img.shields.io/badge/e2e-Playwright-2EAD33?logo=playwright&logoColor=white)

Небольшой **full-stack** pet-проект: Vue 3 + NestJS, Basic Auth, игра с человеком или ботом, ru/en. Ветка **`figma`** — UI по макету и автовход после регистрации; **`main`** — daisyUI (школьная линия).

## Live demo

**https://tic-tac-toe-web-i7b5.onrender.com/**

Фронт на Render (ветка `figma`), API — отдельный сервис (`main`). На free tier после простоя первый заход может занять ~минуту; данные API в памяти и сбрасываются при рестарте.

## Качество и тесты

| Бейдж | Что значит |
|--------|------------|
| **CI** (зелёный) | GitHub Actions: lint, типы, unit API/фронт, Playwright (chromium) — [workflow](https://github.com/ivan-nor/tic-tac-toe/actions/workflows/ci.yml) |
| Стек (логотипы) | Статические, не привязаны к репо |
| **demo live** | Ссылка на Render; не CI |

**Про покрытие:** процент в README не вывожу — для честного badge нужен [Codecov](https://codecov.io) или артефакт из CI. Локально: `make coverage` → HTML в `tic-tac-toe-api/coverage/` и `tic-tac-toe-frontend/coverage/`. Полный прогон (3 браузера): `make check`.

## Зачем этот репозиторий

На созвоне удобно показать **архитектуру** (UI → Vuex → HTTP → Nest → домен), **тестовую пирамиду** и живой URL. Кратко:

- **Auth:** регистрация/логин на сервере, сессия в `sessionStorage`, `Authorization: Basic` в axios.
- **Игры:** join, ходы, бот (minimax), polling активной партии.
- **Ошибки API:** коды + `vue-i18n` в toast.
- **Деплой:** Docker; на Render — split-origin (фронт + API) с CORS.

## Быстрый старт

Node.js `^22.18` или `>=24.12` (см. `engines` во frontend).

```bash
git clone https://github.com/ivan-nor/tic-tac-toe.git
cd tic-tac-toe
git checkout figma   # или main
make install
cp tic-tac-toe-frontend/.env.example tic-tac-toe-frontend/.env
make dev
```

- Фронт: [http://localhost:5173](http://localhost:5173)
- API: [http://localhost:3000](http://localhost:3000)

Первый раз: `cd tic-tac-toe-frontend && npx playwright install`

## Docker (локально, один порт)

```bash
make docker
```

→ [http://localhost:8080](http://localhost:8080) (nginx проксирует `/auth` и `/game` на API).

## Команды

| Команда | Назначение |
|---------|------------|
| `make install` | зависимости |
| `make dev` | API + Vite |
| `make check` | lint, типы, все тесты |
| `make coverage` | unit-покрытие |
| `make docker` | compose |

## Структура

| Каталог | Dev-порт |
|---------|----------|
| [tic-tac-toe-api](./tic-tac-toe-api/) | 3000 |
| [tic-tac-toe-frontend](./tic-tac-toe-frontend/) | 5173 |