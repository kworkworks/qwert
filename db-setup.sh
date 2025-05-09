#!/bin/bash

# Проверка наличия и создание базы данных, если она не существует
if [ ! -f ".env" ]; then
  echo "Creating .env file with USE_DATABASE=true"
  echo "USE_DATABASE=true" > .env
fi

# Выполнение миграций Drizzle
echo "Running database migrations..."
npm run db:push

# Перезапуск сервера с базой данных
echo "Restarting server with database support..."
pkill -f "tsx server/index.ts" || true
USE_DATABASE=true npx tsx server/index.ts