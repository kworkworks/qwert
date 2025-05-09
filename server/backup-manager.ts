import { db } from './db';
import * as schema from '@shared/schema';
import { User, Trade } from '@shared/schema';
import { eq } from 'drizzle-orm';

/**
 * Менеджер резервного копирования данных
 * Используется для создания экстренных бэкапов критически важных данных
 */
export class BackupManager {
  /**
   * Создает резервную копию данных пользователя
   * @param userId ID пользователя для бэкапа
   * @returns Результат операции
   */
  static async backupUser(userId: number): Promise<boolean> {
    try {
      // Получаем данные пользователя
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, userId)
      });
      
      if (!user) {
        console.error(`Не удалось найти пользователя с ID ${userId} для резервного копирования`);
        return false;
      }
      
      // Создаем запись в резервной таблице с обработкой null значений
      await db.insert(schema.usersBackup).values({
        originalUserId: user.id,
        // Если publicId отсутствует, генерируем временный для резервной копии
        publicId: user.publicId || `temp-${user.id}-${Date.now()}`,
        username: user.username || 'unknown',
        email: user.email || `backup-${user.id}@protradeoption.ru`,
        realBalance: user.realBalance || '0',
        demoBalance: user.demoBalance || '10000',
        safeBalance: user.safeBalance || '0',
        totalTrades: user.totalTrades || 0,
        successTrades: user.successTrades || 0,
        totalProfit: user.totalProfit || '0'
      });
      
      console.log(`Успешно создана резервная копия пользователя ID ${userId}`);
      return true;
    } catch (error) {
      console.error(`Ошибка при создании резервной копии пользователя ${userId}:`, error);
      return false;
    }
  }
  
  /**
   * Создает резервную копию данных сделки
   * @param tradeId ID сделки для бэкапа
   * @returns Результат операции
   */
  static async backupTrade(tradeId: number): Promise<boolean> {
    try {
      // Получаем данные сделки
      const trade = await db.query.trades.findFirst({
        where: (trades, { eq }) => eq(trades.id, tradeId)
      });
      
      if (!trade) {
        console.error(`Не удалось найти сделку с ID ${tradeId} для резервного копирования`);
        return false;
      }
      
      // Создаем запись в резервной таблице
      await db.insert(schema.tradesBackup).values({
        originalTradeId: trade.id,
        userId: trade.userId,
        assetId: trade.assetId,
        assetName: trade.assetName,
        accountType: trade.accountType,
        direction: trade.direction,
        amount: trade.amount,
        openPrice: trade.openPrice,
        closePrice: trade.closePrice,
        timeFrame: trade.timeFrame,
        status: trade.status,
        profit: trade.profit
      });
      
      console.log(`Успешно создана резервная копия сделки ID ${tradeId}`);
      return true;
    } catch (error) {
      console.error(`Ошибка при создании резервной копии сделки ${tradeId}:`, error);
      return false;
    }
  }
  
  /**
   * Выполняет массовое резервное копирование всех пользователей
   * @returns Количество успешно созданных бэкапов
   */
  static async backupAllUsers(): Promise<number> {
    try {
      // Получаем всех пользователей
      const users = await db.query.users.findMany();
      let successCount = 0;
      
      for (const user of users) {
        const result = await this.backupUser(user.id);
        if (result) successCount++;
      }
      
      console.log(`Успешно выполнено резервное копирование ${successCount} из ${users.length} пользователей`);
      return successCount;
    } catch (error) {
      console.error("Ошибка при массовом резервном копировании пользователей:", error);
      return 0;
    }
  }
  
  /**
   * Выполняет массовое резервное копирование всех активных сделок
   * @returns Количество успешно созданных бэкапов
   */
  static async backupAllActiveTrades(): Promise<number> {
    try {
      // Получаем все активные сделки
      const trades = await db.query.trades.findMany({
        where: (trades, { eq }) => eq(trades.status, 'active')
      });
      
      let successCount = 0;
      
      for (const trade of trades) {
        const result = await this.backupTrade(trade.id);
        if (result) successCount++;
      }
      
      console.log(`Успешно выполнено резервное копирование ${successCount} из ${trades.length} активных сделок`);
      return successCount;
    } catch (error) {
      console.error("Ошибка при массовом резервном копировании активных сделок:", error);
      return 0;
    }
  }
  
  /**
   * Восстанавливает данные пользователя из резервной копии
   * @param userId ID пользователя для восстановления
   * @returns Восстановленные данные пользователя или null в случае ошибки
   */
  static async restoreUser(userId: number): Promise<User | null> {
    try {
      // Получаем последнюю резервную копию пользователя
      const backup = await db.query.usersBackup.findFirst({
        where: (backups, { eq }) => eq(backups.originalUserId, userId),
        orderBy: (backups, { desc }) => [desc(backups.backupTime)]
      });
      
      if (!backup) {
        console.error(`Не найдена резервная копия для пользователя ID ${userId}`);
        return null;
      }
      
      // Обновляем данные пользователя из резервной копии
      await db.update(schema.users)
        .set({
          realBalance: backup.realBalance,
          demoBalance: backup.demoBalance,
          safeBalance: backup.safeBalance,
          totalTrades: backup.totalTrades,
          successTrades: backup.successTrades,
          totalProfit: backup.totalProfit
        })
        .where(eq(schema.users.id, userId));
      
      // Получаем обновленные данные пользователя
      const updatedUser = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, userId)
      });
      
      console.log(`Успешно восстановлены данные пользователя ID ${userId} из резервной копии`);
      return updatedUser || null;
    } catch (error) {
      console.error(`Ошибка при восстановлении данных пользователя ${userId}:`, error);
      return null;
    }
  }
  
  // Функциональность резервного копирования Binance Pay платежей удалена
  
  /**
   * Выполняет полную синхронизацию резервных копий для всех пользователей и активных сделок
   * @returns Результат операции
   */
  static async fullBackupSync(): Promise<{
    usersBackedUp: number;
    tradesBackedUp: number;
    paymentsBackedUp: number;
    success: boolean;
  }> {
    try {
      const usersCount = await this.backupAllUsers();
      const tradesCount = await this.backupAllActiveTrades();
      // Функционал резервного копирования Binance платежей удален
      const paymentsCount = 0; // Счетчик платежей всегда будет 0, так как Binance удален
      
      return {
        usersBackedUp: usersCount,
        tradesBackedUp: tradesCount,
        paymentsBackedUp: paymentsCount, // Добавлено для совместимости с существующим кодом
        success: true
      };
    } catch (error) {
      console.error("Ошибка при выполнении полной синхронизации резервных копий:", error);
      return {
        usersBackedUp: 0,
        tradesBackedUp: 0,
        paymentsBackedUp: 0,
        success: false
      };
    }
  }
}

// Настраиваем автоматическое резервное копирование каждые 30 минут
export function setupAutomaticBackup(): NodeJS.Timeout {
  console.log("Настройка автоматического резервного копирования...");
  
  // Интервал между резервными копиями (в миллисекундах)
  const BACKUP_INTERVAL = 30 * 60 * 1000; // 30 минут
  
  // Функция выполнения резервного копирования
  const performBackup = async () => {
    console.log(`[${new Date().toISOString()}] Выполнение автоматического резервного копирования...`);
    const result = await BackupManager.fullBackupSync();
    
    if (result.success) {
      console.log(`Автоматическое резервное копирование выполнено успешно. Сохранено: ${result.usersBackedUp} пользователей, ${result.tradesBackedUp} сделок.`); // Удалена информация о Binance платежах
    } else {
      console.error("Ошибка при выполнении автоматического резервного копирования.");
    }
  };
  
  // Запускаем первое копирование через 5 минут после старта
  setTimeout(performBackup, 5 * 60 * 1000);
  
  // Настраиваем периодическое копирование
  return setInterval(performBackup, BACKUP_INTERVAL);
}