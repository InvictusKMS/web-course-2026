# Zen-Money — лабораторная работа №12–13

Веб-приложение для учёта личных доходов и расходов. Проект перенесён на Next.js: пользовательский интерфейс работает через React, серверная логика и API находятся внутри того же приложения, а данные хранятся в SQLite.

## Цель лабораторной работы

Освоить App Router, файловую маршрутизацию Next.js и Route Handlers, а также перенести серверную логику Express-приложения в API Next.js. Дополнительно закрепить работу с React hooks, Fetch API, SQLite и разделением кода на Model, Controller и View.

## Технологии

- Next.js 16.5.1 (App Router), React 19.
- JavaScript (без TypeScript).
- better-sqlite3 и SQLite.
- CSS без стороннего UI-фреймворка.
- Fetch API, React `useState` и `useEffect`.

Для запуска требуется Node.js 20.9 или новее (рекомендуется актуальная LTS-версия).

## Структура проекта

```text
zen-money-next/
├── app/
│   ├── api/
│   │   ├── categories/route.js
│   │   └── transactions/
│   │       ├── route.js
│   │       └── [id]/route.js
│   ├── add/page.js
│   ├── transaction/[id]/page.js
│   ├── components/
│   │   ├── Dashboard.js
│   │   ├── TransactionForm.js
│   │   └── TransactionDetails.js
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── controllers/
│   ├── categoriesController.js
│   └── transactionsController.js
├── lib/db.js
├── models/
│   ├── categoryModel.js
│   └── transactionModel.js
├── public/
├── .gitignore
├── next.config.js
├── package.json
└── README.md
```

## Архитектура MVC

- **Model (`models/`)** содержит SQL-запросы и непосредственно работает с базой.
- **Controller (`controllers/`)** проверяет входные данные, выполняет бизнес-логику и вызывает модели.
- **View (`app/`)** содержит страницы и React-компоненты, которые отображают интерфейс.
- **API (`app/api/`)** — серверные точки входа. Route Handler принимает HTTP-запрос, вызывает контроллер и возвращает JSON.
- **Database (`lib/db.js`)** создаёт одно подключение к SQLite, включает внешние ключи, создаёт таблицы и заполняет начальные категории.

Это упрощённое MVC-разделение, подходящее для учебного проекта. API Routes не являются отдельным Express-сервером: они выполняются внутри Next.js-приложения.

## База данных

При первом обращении к серверному коду автоматически создаётся файл `zen-money.sqlite` в корне проекта.

### `categories`

| Поле | Тип | Назначение |
|---|---|---|
| id | INTEGER PRIMARY KEY AUTOINCREMENT | Идентификатор |
| name | TEXT | Название |
| type | TEXT | `income` или `expense` |

### `transactions`

| Поле | Тип | Назначение |
|---|---|---|
| id | INTEGER PRIMARY KEY AUTOINCREMENT | Идентификатор |
| amount | REAL | Положительная сумма |
| type | TEXT | `income` или `expense` |
| description | TEXT | Описание |
| date | TEXT | Дата `YYYY-MM-DD` |
| category_id | INTEGER | Внешний ключ на `categories.id` |

Одна категория может быть связана со многими транзакциями. Включены внешние ключи SQLite. SQL-запросы используют параметры, а не конкатенацию пользовательских значений. При пустой таблице категорий создаются стандартные категории доходов и расходов.

## API

Все API-обработчики используют `NextResponse` и Node.js runtime, необходимый для `better-sqlite3`.

| Метод | URL | Назначение |
|---|---|---|
| GET | `/api/categories` | Получить категории |
| POST | `/api/categories` | Создать категорию (`name`, `type`) |
| GET | `/api/transactions` | Получить транзакции с названием категории |
| POST | `/api/transactions` | Создать транзакцию |
| GET | `/api/transactions/:id` | Получить одну транзакцию |
| PUT | `/api/transactions/:id` | Полностью обновить транзакцию |
| DELETE | `/api/transactions/:id` | Удалить транзакцию |

### Фильтры списка

`GET /api/transactions?type=expense&category_id=1&date_from=2026-01-01&date_to=2026-12-31`

Каждый параметр необязателен. `type` принимает `income` или `expense`; `category_id` — положительный целый идентификатор; даты задаются в формате `YYYY-MM-DD`.

### Пример создания транзакции

```json
{
  "amount": 150,
  "type": "expense",
  "description": "Покупка продуктов",
  "date": "2026-12-08",
  "category_id": 4
}
```

Сумма должна быть положительной, категория должна существовать, а её тип должен совпадать с типом операции. Для отсутствующих записей возвращается HTTP 404, для некорректных данных — HTTP 400, для успешного создания — HTTP 201.

## Установка и запуск

1. Установите Node.js (20.9+).
2. Распакуйте архив и откройте терминал в папке `zen-money-next`.
3. Установите зависимости:

   ```bash
   npm install
   ```

4. Запустите режим разработки:

   ```bash
   npm run dev
   ```

5. Откройте [http://localhost:3000](http://localhost:3000).

Для production-сборки и запуска:

```bash
npm run build
npm run start
```

Файл базы данных появится автоматически после первого серверного запроса. Чтобы начать с чистой базой, остановите сервер и удалите `zen-money.sqlite` (а также файлы `zen-money.sqlite-shm` и `zen-money.sqlite-wal`, если они есть). При следующем запуске таблицы и категории создадутся заново.

## Как работает App Router

В App Router адрес страницы определяется расположением `page.js` внутри папки `app`:

- `app/page.js` соответствует `/`.
- `app/add/page.js` соответствует `/add`.
- `app/transaction/[id]/page.js` соответствует `/transaction/123`.

Папка в квадратных скобках — динамический сегмент. Например, для `/transaction/123` параметр `id` равен `123`. В актуальном Next.js динамические `params` асинхронные, поэтому страница и Route Handler получают их через `await params`.

## Route Handlers и отличие от Express

Файл `route.js` описывает обработчики HTTP-методов для конкретного URL. Экспортированная функция `GET`, `POST`, `PUT` или `DELETE` вызывается для соответствующего запроса. Например, `app/api/transactions/route.js` обрабатывает `/api/transactions`.

В Express обычно создают сервер через `express()` и регистрируют маршруты через `app.get()` / `app.post()`. В Next.js отдельный сервер Express не нужен: серверные обработчики размещаются в `app/api/**/route.js` и запускаются инфраструктурой Next.js. Внутри обработчика можно вызывать контроллеры, обращаться к базе и возвращать JSON через `NextResponse`.

## CSR, SSR и SSG

- **CSR (Client-Side Rendering)** — клиентский рендеринг. Браузер загружает JavaScript, React выполняет логику интерфейса и обновляет его после действий пользователя. В этом проекте Dashboard, TransactionForm и TransactionDetails — клиентские компоненты (`'use client'`): они используют hooks и `fetch()` для загрузки данных из API.
- **SSR (Server-Side Rendering)** — серверный рендеринг. Сервер формирует HTML страницы для запроса, а браузер получает уже подготовленную разметку. Это полезно для начального отображения, SEO и страниц, которым нужны серверные данные. Страницы проекта остаются Server Components по умолчанию; они создают оболочку и подключают клиентские компоненты. Отдельной серверной загрузки списка транзакций в `page.js` не реализовано.
- **SSG (Static Site Generation)** — статическая генерация. HTML создаётся заранее во время сборки и затем отдаётся как готовый файл. Это удобно для неизменяемых страниц, например справки или описания продукта. В проекте нет специально подготовленных статических страниц с данными; SSG рассматривается здесь как концепция Next.js.

Фактически интерфейс использует клиентскую загрузку данных через CSR внутри приложения Next.js, а API выполняется на сервере. Не следует считать, что вся страница целиком реализована исключительно CSR или что проект демонстрирует полноценную SSG-генерацию.

## Проверка API

Можно открыть GET-маршруты в браузере:

- `http://localhost:3000/api/categories`
- `http://localhost:3000/api/transactions`
- `http://localhost:3000/api/transactions?type=expense`
- `http://localhost:3000/api/transactions/1`

Для POST, PUT и DELETE используйте Postman либо `curl`. Пример POST через PowerShell/curl (в Windows также доступен `curl.exe`):

```bash
curl -X POST http://localhost:3000/api/transactions \
  -H "Content-Type: application/json" \
  -d '{"amount":150,"type":"expense","description":"Покупка продуктов","date":"2026-12-08","category_id":4}'
```

Для проверки PUT отправьте аналогичный JSON на `/api/transactions/1` с методом PUT. Для удаления используйте DELETE на том же URL.

## Загрузка на GitHub

1. Создайте пустой репозиторий на GitHub.
2. В терминале из папки проекта выполните:

   ```bash
   git init
   git add .
   git commit -m "Create Zen-Money Next.js lab"
   git branch -M main
   git remote add origin https://github.com/USERNAME/REPOSITORY.git
   git push -u origin main
   ```

3. Не добавляйте `node_modules`, `.next` и локальный файл базы данных — они исключены через `.gitignore`.

## Деплой на Vercel

Проект можно импортировать в Vercel из GitHub и запустить сборку стандартными настройками Next.js. Однако **обычный SQLite-файл в файловой системе serverless-функции Vercel не является надёжным постоянным хранилищем**: файловая система может быть временной, а экземпляров функций может быть несколько. Поэтому локальный вариант с `better-sqlite3` предназначен для запуска на обычном Node.js-хостинге с постоянным диском. Для надёжного production-деплоя на Vercel замените SQLite на внешнюю базу данных (например, PostgreSQL) или на совместимое облачное хранилище/SQLite-сервис с поддержкой serverless-доступа. Также проверьте совместимость выбранного хранилища с моделью подключения и транзакциями приложения.

## Примечания

- В приложении нет отдельного Express-сервера.
- Данные хранятся в SQLite, а не в `localStorage`.
- `better-sqlite3` — нативный модуль. При установке на Windows могут понадобиться инструменты сборки C++ (обычно npm использует готовый бинарный пакет, если он доступен для версии Node.js и платформы).
- Для простоты интерфейс использует BYN как отображаемую валюту; само поле суммы в базе хранится числом.
