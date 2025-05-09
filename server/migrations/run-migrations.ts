import { addPublicIdToExistingUsers } from './add-public-id';
import { addMissingColumns } from './add-missing-columns';

async function runMigrations() {
  console.log('Запуск миграций...');
  
  // Add missing columns first
  await addMissingColumns();
  
  // Миграция для public_id
  await addPublicIdToExistingUsers();
  
  console.log('Все миграции успешно выполнены');
}

// Запускаем миграции
runMigrations()
  .then(() => {
    console.log('Миграции завершены успешно');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Ошибка при выполнении миграций:', error);
    process.exit(1);
  });