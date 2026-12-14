# Крестики-нолики

Vue 3 + NestJS: регистрация, Basic Auth, список игр, партия с человеком или ботом, ru/en.

Каталоги: `tic-tac-toe-api/`, `tic-tac-toe-frontend/`. В каждом свой `Makefile` (`dev`, `test`, …). Общие команды и Docker — **здесь**, в `src/Makefile`.

## Команды

Запускать из каталога **`src/`**:

| Команда | Назначение |
|---------|------------|
| `make install` | зависимости API и frontend |
| `make dev` | API :3000 и Vite :5173 параллельно |
| `make test` | unit + e2e (оба проекта) |
| `make check` | lint, types, тесты |
| `make check-all` | check + lint + test + coverage |
| `make coverage` | unit-покрытие; HTML в `*/coverage/` |
| `make docker` | API + web в Docker → [localhost:8080](http://localhost:8080) |
| `make docker-stop` | остановить контейнеры |

### Docker

Нужны Docker и Compose v2. Файл `docker-compose.yml` лежит в этом каталоге.

```bash
make docker
```

Два контейнера: NestJS (внутри сети) и nginx со сборкой фронта; снаружи один порт **8080**. nginx проксирует `/auth` и `/game` на API. Остановка: `Ctrl+C` или `make docker-stop`.

Данные API в памяти: после перезапуска контейнеров пользователи и игры сбрасываются.

Фронт в dev: переменные в `tic-tac-toe-frontend/.env` (см. `.env.example`).

### Демо

1. Зарегистрироваться → войти.
2. Создать игру с компьютером, сделать ход.
3. В шапке переключить RU/EN.
4. Выйти.

## Стек

![Vue](https://img.shields.io/badge/Vue-3-4FC08D?logo=vuedotjs&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vitest](https://img.shields.io/badge/unit-Vitest-6E9F18?logo=vitest&logoColor=white)
![Jest](https://img.shields.io/badge/unit-Jest-C21325?logo=jest&logoColor=white)
![Playwright](https://img.shields.io/badge/e2e-Playwright-2EAD33?logo=playwright&logoColor=white)

## Документация по частям

| Каталог | Порт (dev) | README |
|---------|------------|--------|
| `tic-tac-toe-api/` | 3000 | [README](./tic-tac-toe-api/README.md) |
| `tic-tac-toe-frontend/` | 5173 | [README](./tic-tac-toe-frontend/README.md) |

Текст задания школы — в корне репозитория: [README_RUS.md](../README_RUS.md).