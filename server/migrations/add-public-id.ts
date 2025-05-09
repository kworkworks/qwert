/**
 * Миграция для добавления public_id всем существующим пользователям
 */

import { db } from '../db';
import { users } from '@shared/schema';
import { sql, eq } from 'drizzle-orm';

export async function addPublicIdToExistingUsers() {
  try {
    console.log('Начинаем миграцию: добавление public_id существующим пользователям...');
    
    // Получаем всех пользователей без public_id
    const usersWithoutPublicId = await db.query.users.findMany({
      where: (users, { isNull }) => isNull(users.public_id),
      columns: {
        id: true,
        username: true
      }
    });
    
    console.log(`Найдено ${usersWithoutPublicId.length} пользователей без public_id`);
    
    // Если нет пользователей без public_id, завершаем миграцию
    if (usersWithoutPublicId.length === 0) {
      console.log('Миграция не требуется: все пользователи уже имеют public_id');
      return;
    }
    
    // Для каждого пользователя генерируем и устанавливаем public_id
    let successCount = 0;
    
    for (const user of usersWithoutPublicId) {
      try {
        // Генерируем уникальный public_id
        const publicId = await generateUniquePublicId();
        
        // Обновляем пользователя
        await db.update(users)
          .set({
            public_id: publicId
          })
          .where(eq(users.id, user.id));
        
        console.log(`Добавлен public_id ${publicId} для пользователя ${user.username} (ID: ${user.id})`);
        successCount++;
      } catch (error) {
        console.error(`Ошибка при добавлении public_id для пользователя ${user.id}:`, error);
      }
    }
    
    console.log(`Миграция завершена: добавлено public_id для ${successCount} из ${usersWithoutPublicId.length} пользователей`);
  } catch (error) {
    console.error('Ошибка при выполнении миграции public_id:', error);
  }
}

// Вспомогательная функция для генерации уникального публичного ID
async function generateUniquePublicId(): Promise<string> {
  // Генерируем 8-значный ID
  const generateId = () => {
    // Генерируем число от 10000000 до 99999999 (8 цифр)
    return Math.floor(10000000 + Math.random() * 90000000).toString();
  };
  
  let publicId = '';
  let attempts = 0;
  const maxAttempts = 10;
  
  // Пытаемся сгенерировать уникальный ID
  while (attempts < maxAttempts) {
    publicId = generateId();
    
    // Проверяем доступность ID
    const isAvailable = await isPublicIdAvailable(publicId);
    if (isAvailable) {
      return publicId;
    }
    
    attempts++;
  }
  
  // Если не удалось сгенерировать уникальный ID после нескольких попыток
  throw new Error('Не удалось сгенерировать уникальный public_id после нескольких попыток');
}

// Вспомогательная функция для проверки доступности public_id
async function isPublicIdAvailable(publicId: string): Promise<boolean> {
  const existingUser = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.public_id, publicId)
  });
  
  return !existingUser;
}