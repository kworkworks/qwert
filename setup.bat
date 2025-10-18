@echo off

REM Установка всех зависимостей
echo Installing dependencies...
npm install

REM Создание .env файла с настройками базы данных
echo Creating .env file...
echo DATABASE_URL=postgresql://neondb_owner:npg_M3HsFi8IGTSx@ep-muddy-paper-a4c1hwah-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require> .env
echo USE_DATABASE=true>> .env

REM Применение миграций базы данных
echo Running database migrations...
npm run db:push

echo Setup completed successfully!
echo Run 'npm run dev' to start the application 