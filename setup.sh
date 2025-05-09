
#!/bin/bash

# Установка всех зависимостей
echo "Installing dependencies..."
npm install

# Создание .env файла с настройками базы данных
echo "Creating .env file..."
cat > .env << EOL
DATABASE_URL=postgresql://neondb_owner:npg_M3HsFi8IGTSx@ep-muddy-paper-a4c1hwah-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require
USE_DATABASE=true
EOL

# Применение миграций базы данных
echo "Running database migrations..."
npm run db:push

echo "Setup completed successfully!"
echo "Run 'npm run dev' to start the application"
