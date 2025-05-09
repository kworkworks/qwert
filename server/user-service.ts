import { db } from './db';
import * as schema from '@shared/schema';
import { BackupManager } from './backup-manager';
import * as crypto from 'crypto';
import { sql, eq } from 'drizzle-orm';

/**
 * Сервис для работы с пользователями
 */
export class UserService {
  /**
   * Регистрирует нового пользователя
   * @param username Имя пользователя
   * @param email Email пользователя
   * @param password Пароль пользователя
   * @returns ID созданного пользователя или null в случае ошибки
   */
  /**
   * Проверяет валидность учетных данных пользователя
   * @param username Имя пользователя
   * @param email Email пользователя
   * @param password Пароль пользователя
   * @throws Error если данные невалидны
   */
  static async validateUserCredentials(username: string, email: string, password: string): Promise<void> {
    // Проверяем формат email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error("Некорректный формат email");
    }
    
    // Проверяем сложность пароля
    if (password.length < 8) {
      throw new Error("Пароль должен содержать не менее 8 символов");
    }
    
    // Проверяем имя пользователя
    if (username.length < 3 || username.length > 30) {
      throw new Error("Имя пользователя должно содержать от 3 до 30 символов");
    }
    
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (!usernameRegex.test(username)) {
      throw new Error("Имя пользователя может содержать только буквы, цифры и символ подчеркивания");
    }
  }

  /**
   * Генерирует уникальный 8-значный ID для пользователя
   * @returns Уникальный 8-значный ID
   */
  private static async generateUniquePublicId(): Promise<string> {
    // Генерируем 8-значный буквенно-цифровой ID
    const generateId = () => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let result = '';
      for (let i = 0; i < 8; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
    };
    
    let publicId = '';
    let attempts = 0;
    const maxAttempts = 10;
    
    // Пытаемся сгенерировать уникальный ID
    while (attempts < maxAttempts) {
      publicId = generateId();
      
      // Проверяем доступность ID
      const isAvailable = await this.isPublicIdAvailable(publicId);
      if (isAvailable) {
        return publicId;
      }
      
      attempts++;
    }
    
    // Если не удалось сгенерировать уникальный ID после нескольких попыток
    throw new Error('Не удалось сгенерировать уникальный public_id после нескольких попыток');
  }

  static async registerUser(username: string, email: string, password: string, accountType: string = 'standard'): Promise<number | null> {
    try {
      console.log("Начинаем процесс регистрации пользователя", { username, email, accountType });
      
      // Проверяем, не занято ли имя пользователя
      const existingUser = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.username, username)
      });
      
      if (existingUser) {
        console.log("Найден существующий пользователь с таким же именем", { 
          existingUsername: existingUser.username
        });
        
        throw new Error("USERNAME_EXISTS");
      }
      
      // Хешируем пароль
      const hashedPassword = await this.hashPassword(password);
      console.log("Пароль успешно хеширован");
      
      // Генерируем уникальный public_id
      const publicId = await this.generateUniquePublicId();
      console.log("Сгенерирован уникальный public_id:", publicId);
      
      // Определяем время регистрации
      const now = new Date();
      
      // Транзакция для атомарного создания пользователя
      const userId = await db.transaction(async (tx) => {
        console.log("Создаем пользователя с начальными значениями");
        // Используем все доступные поля
        const result = await tx.insert(schema.users).values({
          username,
          password: hashedPassword,
          public_id: publicId,
          email: email,
          balance: '0', // Общий баланс (устаревшее поле)
          real_balance: '0', // Реальный баланс
          demo_balance: '0', // Демо баланс
          safe_balance: '0', // Безопасный баланс
          account_type: accountType, // Тип аккаунта
          is_bot: false, // Не бот
          is_verified: false, // Не верифицирован
          last_login: now, // Время последнего входа - при регистрации совпадает со временем создания
          created_at: now
        }).returning({id: schema.users.id});
        
        if (result.length === 0) {
          throw new Error("Не удалось создать пользователя");
        }
        
        return result[0].id;
      });
      
      try {
        // Создаем резервную копию пользователя
        await BackupManager.backupUser(userId);
      } catch (backupError) {
        console.error(`Ошибка при создании резервной копии для нового пользователя ${userId}:`, backupError);
        // Продолжаем выполнение, т.к. основное действие уже выполнено
      }
      
      console.log(`Зарегистрирован новый пользователь: ${username} (ID: ${userId})`);
      return userId;
    } catch (error) {
      console.error("Ошибка при регистрации пользователя:", error);
      throw error; // Пробрасываем ошибку для правильной обработки в маршруте
    }
  }
  
  /**
   * Аутентифицирует пользователя
   * @param usernameOrEmail Имя пользователя или email
   * @param password Пароль
   * @returns Данные пользователя без пароля или null при ошибке
   */
  static async authenticateUser(usernameOrEmail: string, password: string): Promise<{
    id: number;
    username: string;
    public_id?: string;
    email?: string;
    account_type: string;
    balance?: number; // Для обратной совместимости
    real_balance: number;
    demo_balance: number;
    safe_balance: number;
    is_verified: boolean;
    is_bot: boolean;
  } | null> {
    try {
      // Ищем пользователя по имени пользователя или email
      const user = await db.query.users.findFirst({
        where: (users, { eq, or }) => 
          or(
            eq(users.username, usernameOrEmail),
            eq(users.email, usernameOrEmail)
          )
      });
      
      if (!user) {
        throw new Error("Пользователь не найден");
      }
      
      // Проверяем пароль
      let isPasswordValid = false;
      
      console.log(`Аутентификация пользователя ${user.username} (ID: ${user.id})`);
      console.log(`Хранимый пароль: '${user.password}'`);
      console.log(`Введенный пароль: '${password}'`);
      
      // Определяем формат хеширования пароля
      if (user.password.includes(':')) {
        console.log('Пароль хеширован (формат с двоеточием), проверяем хеш');
        // Если пароль хеширован в формате salt:hash, используем метод проверки хеша
        isPasswordValid = await this.verifyPassword(password, user.password);
      } else if (user.password.includes('.')) {
        console.log('Пароль хеширован (формат с точкой), проверяем через PBKDF2');
        // Если это другой формат хеширования (например, hash.salt)
        const [hash, salt] = user.password.split('.');
        try {
          // Проверяем по альтернативному алгоритму
          const passwordBuf = Buffer.from(password);
          const hashBuf = Buffer.from(hash, 'hex');
          const saltBuf = Buffer.from(salt, 'hex');
          
          // Создаем хеш введенного пароля с той же солью
          const derivedKey = crypto.pbkdf2Sync(passwordBuf, saltBuf, 1000, 64, 'sha512');
          
          // Сравниваем полученный хеш с сохраненным
          isPasswordValid = derivedKey.toString('hex') === hash;
        } catch (e) {
          console.error('Ошибка при проверке хеша пароля:', e);
          // Если не удалось проверить, пробуем прямое сравнение
          isPasswordValid = (password === user.password);
        }
      } else {
        console.log('Пароль не хеширован, сравниваем напрямую');
        // Если пароль не хеширован, сравниваем напрямую (для обратной совместимости)
        isPasswordValid = (password === user.password);
        
        // Логируем для отладки
        console.log(`Внимание: пользователь ${user.username} использует нехешированный пароль. Рекомендуется обновить.`);
      }
      
      console.log(`Результат проверки пароля: ${isPasswordValid ? 'успешно' : 'неверный пароль'}`);
      
      if (!isPasswordValid) {
        throw new Error("Неверный пароль");
      }
      
      // Проверяем, есть ли public_id. Если нет - генерируем его
      let publicId = user.public_id;
      
      if (!publicId) {
        try {
          // Генерируем public_id для существующего пользователя
          publicId = await this.generateUniquePublicId();
          
          // Обновляем пользователя
          await db.update(schema.users)
            .set({ public_id: publicId })
            .where(eq(schema.users.id, user.id));
            
          console.log(`Добавлен public_id ${publicId} для пользователя ${user.username}`);
        } catch (e) {
          console.error(`Ошибка при генерации public_id для пользователя ${user.id}:`, e);
        }
      }
      
      // Обновим время последнего входа
      try {
        await db.update(schema.users)
          .set({ last_login: new Date() })
          .where(eq(schema.users.id, user.id));
      } catch (e) {
        console.error(`Ошибка при обновлении last_login для пользователя ${user.id}:`, e);
      }
      
      // Возвращаем данные пользователя без пароля
      return {
        id: user.id,
        username: user.username,
        public_id: publicId || undefined,
        email: user.email || undefined,
        account_type: user.account_type || 'standard',
        balance: parseFloat(user.balance.toString()), // Для обратной совместимости
        real_balance: parseFloat(user.real_balance.toString()),
        demo_balance: parseFloat(user.demo_balance.toString()),
        safe_balance: parseFloat(user.safe_balance.toString()),
        is_verified: user.is_verified || false,
        is_bot: user.is_bot || false
      };
    } catch (error) {
      console.error("Ошибка при аутентификации пользователя:", error);
      return null;
    }
  }
  
  /**
   * Находит пользователя по publicId
   * @param publicId Публичный ID пользователя
   * @returns Данные пользователя или null
   */
  static async findUserByPublicId(publicId: string): Promise<{
    id: number;
    public_id: string;
    username: string;
    email?: string;
    account_type: string;
    balance?: number; // Для обратной совместимости
    real_balance: number;
    demo_balance: number;
    safe_balance: number;
    is_verified: boolean;
    is_bot: boolean;
  } | null> {
    try {
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.public_id, publicId),
        columns: {
          id: true,
          public_id: true,
          username: true,
          email: true,
          account_type: true,
          balance: true,
          real_balance: true,
          demo_balance: true,
          safe_balance: true,
          is_verified: true,
          is_bot: true
        }
      });
      
      if (!user) {
        return null;
      }
      
      // Не возвращаем информацию о пользователях-ботах для сохранения реалистичной социальной механики
      if (user.is_bot) {
        console.log(`Попытка доступа к данным бота с public_id ${publicId} отклонена`);
        return null;
      }
      
      return {
        id: user.id,
        public_id: user.public_id || '',
        username: user.username,
        email: user.email || undefined,
        account_type: user.account_type || 'standard',
        balance: parseFloat(user.balance.toString()), // Для обратной совместимости
        real_balance: parseFloat(user.real_balance.toString()),
        demo_balance: parseFloat(user.demo_balance.toString()),
        safe_balance: parseFloat(user.safe_balance.toString()),
        is_verified: user.is_verified || false,
        is_bot: false // Всегда false, т.к. мы фильтруем ботов выше
      };
    } catch (error) {
      console.error(`Ошибка при поиске пользователя по PublicID ${publicId}:`, error);
      return null;
    }
  }
  
  /**
   * Переводит средства из реального баланса в безопасный (сейф)
   * @param userId ID пользователя
   * @param amount Сумма для перевода
   * @returns Успешность операции
   */
  static async transferToSafe(userId: number, amount: number): Promise<boolean> {
    try {
      if (amount <= 0) {
        throw new Error("Сумма должна быть положительной");
      }
      
      // Проверяем баланс пользователя
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, userId),
        columns: {
          real_balance: true
        }
      });
      
      if (!user) {
        throw new Error(`Пользователь с ID ${userId} не найден`);
      }
      
      if (parseFloat(user.real_balance) < amount) {
        throw new Error("Недостаточно средств на реальном балансе");
      }
      
      // Обновляем балансы
      await db.update(schema.users)
        .set({
          real_balance: sql`${schema.users.real_balance} - ${amount}`,
          safe_balance: sql`${schema.users.safe_balance} + ${amount}`
        })
        .where(eq(schema.users.id, userId));
      
      // Создаем резервную копию пользователя
      await BackupManager.backupUser(userId);
      
      console.log(`Пользователь ${userId} перевел ${amount} из реального баланса в сейф`);
      return true;
    } catch (error) {
      console.error(`Ошибка при переводе в сейф для пользователя ${userId}:`, error);
      return false;
    }
  }
  
  /**
   * Переводит средства из безопасного баланса (сейфа) в реальный
   * @param userId ID пользователя
   * @param amount Сумма для перевода
   * @returns Успешность операции
   */
  static async transferFromSafe(userId: number, amount: number): Promise<boolean> {
    try {
      if (amount <= 0) {
        throw new Error("Сумма должна быть положительной");
      }
      
      // Проверяем баланс пользователя
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, userId),
        columns: {
          safe_balance: true
        }
      });
      
      if (!user) {
        throw new Error(`Пользователь с ID ${userId} не найден`);
      }
      
      if (parseFloat(user.safe_balance) < amount) {
        throw new Error("Недостаточно средств в сейфе");
      }
      
      // Обновляем балансы
      await db.update(schema.users)
        .set({
          real_balance: sql`${schema.users.real_balance} + ${amount}`,
          safe_balance: sql`${schema.users.safe_balance} - ${amount}`
        })
        .where(eq(schema.users.id, userId));
      
      // Создаем резервную копию пользователя
      await BackupManager.backupUser(userId);
      
      console.log(`Пользователь ${userId} перевел ${amount} из сейфа в реальный баланс`);
      return true;
    } catch (error) {
      console.error(`Ошибка при переводе из сейфа для пользователя ${userId}:`, error);
      return false;
    }
  }
  
  /**
   * Пополняет демо-баланс пользователя
   * @param userId ID пользователя
   * @returns Успешность операции
   */
  static async refillDemoBalance(userId: number): Promise<boolean> {
    try {
      // Устанавливаем фиксированную сумму демо-баланса
      await db.update(schema.users)
        .set({
          demo_balance: "10000"
        })
        .where(eq(schema.users.id, userId));
      
      console.log(`Демо-баланс пользователя ${userId} пополнен до 10000`);
      return true;
    } catch (error) {
      console.error(`Ошибка при пополнении демо-баланса пользователя ${userId}:`, error);
      return false;
    }
  }
  
  /**
   * Исправленная версия функции проверки существующего publicId
   * @param publicId Публичный ID для проверки
   * @returns true, если ID свободен, false, если занят
   */
  private static async isPublicIdAvailable(publicId: string): Promise<boolean> {
    const existingUser = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.public_id, publicId)
    });
    
    return !existingUser;
  }
  
  /**
   * Хеширует пароль
   * @param password Исходный пароль
   * @returns Хешированный пароль
   */
  private static async hashPassword(password: string): Promise<string> {
    return new Promise((resolve, reject) => {
      // Генерируем соль
      crypto.randomBytes(16, (err, salt) => {
        if (err) {
          reject(err);
          return;
        }
        
        // Хешируем пароль с солью
        crypto.pbkdf2(password, salt, 10000, 64, 'sha512', (err, derivedKey) => {
          if (err) {
            reject(err);
            return;
          }
          
          // Формат: <соль>:<хеш>
          resolve(`${salt.toString('hex')}:${derivedKey.toString('hex')}`);
        });
      });
    });
  }
  
  /**
   * Проверяет соответствие пароля хешу
   * @param password Исходный пароль
   * @param hash Хешированный пароль из базы
   * @returns Результат проверки
   */
  private static async verifyPassword(password: string, hash: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      // Разделяем соль и хеш
      const [saltHex, hashHex] = hash.split(':');
      
      if (!saltHex || !hashHex) {
        resolve(false);
        return;
      }
      
      const salt = Buffer.from(saltHex, 'hex');
      
      // Хешируем введенный пароль с сохраненной солью
      crypto.pbkdf2(password, salt, 10000, 64, 'sha512', (err, derivedKey) => {
        if (err) {
          reject(err);
          return;
        }
        
        // Сравниваем полученный хеш с сохраненным
        resolve(derivedKey.toString('hex') === hashHex);
      });
    });
  }
  
  /**
   * Обновляет реальный баланс пользователя
   * @param userId ID пользователя
   * @param newBalance Новый баланс
   * @returns Успешность операции
   */
  /**
   * Обновляет реальный баланс пользователя
   * @param userId ID пользователя
   * @param newBalance Новый баланс
   * @returns Успешность операции
   */
  static async updateUserRealBalance(userId: number, newBalance: number): Promise<boolean> {
    try {
      // Так как в базе данных баланс может храниться как строка,
      // сначала округляем баланс до 2 десятичных знаков
      // для предотвращения проблем с округлением
      const roundedBalance = Math.round(newBalance * 100) / 100;
      
      // Сохраняем баланс как строку, так как в схеме он определен как decimal
      await db.update(schema.users)
        .set({ 
          real_balance: roundedBalance.toString()
        })
        .where(eq(schema.users.id, userId));
      
      console.log(`Реальный баланс пользователя ${userId} обновлен до ${roundedBalance}`);
      return true;
    } catch (error) {
      console.error(`Ошибка при обновлении реального баланса пользователя ${userId}:`, error);
      return false;
    }
  }
}