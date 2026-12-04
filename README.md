# URL Shortener

Сервіс скорочення посилань на Express.js 5 та PostgreSQL.

## Вимоги

- Git
- Docker з Docker Compose

## Запуск

1. Клонувати репозиторій:

       git clone https://github.com/Natalia-Kovtalo17/lab6.git
       cd lab6

2. Створити файл налаштувань і задати в ньому свій POSTGRES_PASSWORD:

       cp .env.sample .env

3. Запустити сервіс:

       docker compose up --build

## Адреси

- Swagger UI: http://localhost:8080/docs
- Перевірка стану: http://localhost:8080/health
- Перелік посилань: http://localhost:8080/api/links

## Зупинка

    docker compose down

Дані зберігаються в томі pgdata. Команда `docker compose down --volumes` видаляє їх.

## Файли

- `openapi.yaml` - специфікація API
- `src/` - код сервера
- `db/init.sql` - створення таблиці
- `test.txt` - команди curl зі Swagger UI
