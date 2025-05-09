import { db } from './db';
import * as schema from '@shared/schema';
import { BackupManager } from './backup-manager';
import { sql, and, eq } from 'drizzle-orm';
import { TradeService } from './trade-service';

/**
 * Сервис для управления копированием трейдеров
 */
export class CopyTradeService {
  /**
   * Начинает подписку на копирование трейдера
   * @param followerId ID подписчика
   * @param followingId ID трейдера, на которого подписываются
   * @param settings Настройки копирования
   * @returns ID созданной подписки или null
   */
  static async startCopying(
    followerId: number,
    followingId: number,
    settings: {
      proportionPercent: number;
      stopBalance?: number;
      minTradeAmount: number;
      maxTradeAmount?: number;
    }
  ): Promise<number | null> {
    try {
      // Проверяем существование пользователей
      const follower = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, followerId)
      });
      
      const following = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, followingId)
      });
      
      if (!follower) {
        throw new Error(`Подписчик с ID ${followerId} не найден`);
      }
      
      if (!following) {
        throw new Error(`Трейдер с ID ${followingId} не найден`);
      }
      
      // Проверяем, не подписан ли уже пользователь
      const existingCopy = await db.query.copySettings.findFirst({
        where: (copy, { and, eq }) => and(
          eq(copy.followerId, followerId),
          eq(copy.followingId, followingId)
        )
      });
      
      if (existingCopy) {
        // Обновляем существующие настройки
        await db.update(schema.copySettings)
          .set({
            percentage: settings.proportionPercent,
            fixedAmount: settings.minTradeAmount,
            maxAmount: settings.maxTradeAmount,
            copyAmountType: 'percentage', // По умолчанию используем процентный тип копирования
            isActive: true,
            updatedAt: new Date()
          })
          .where(eq(schema.copySettings.id, existingCopy.id));
        
        console.log(`Обновлены настройки копирования ID ${existingCopy.id} для пользователя ${followerId} -> ${followingId}`);
        return existingCopy.id;
      }
      
      // Создаем запись о подписке в таблице followers, если её ещё нет
      const existingFollow = await db.query.followers.findFirst({
        where: (followers, { and, eq }) => and(
          eq(followers.followerId, followerId),
          eq(followers.followingId, followingId)
        )
      });
      
      if (!existingFollow) {
        await db.insert(schema.followers).values({
          followerId,
          followingId
        });
        
        // Увеличиваем счетчик подписчиков у трейдера
        // Сначала проверяем текущее значение
        const currentFollowersCount = following.followers_count 
          ? parseInt(following.followers_count.toString()) 
          : 0;
        
        // Увеличиваем значение на 1
        await db.update(schema.users)
          .set({ 
            followers_count: (currentFollowersCount + 1).toString()
          })
          .where(eq(schema.users.id, followingId));
          
        console.log(`Увеличен счетчик подписчиков для трейдера ${followingId} до ${currentFollowersCount + 1}`);
      }
      
      // Создаем настройки копирования
      const result = await db.insert(schema.copySettings).values({
        followerId,
        followingId,
        percentage: settings.proportionPercent,
        fixedAmount: settings.minTradeAmount,
        maxAmount: settings.maxTradeAmount,
        copyAmountType: 'percentage', // По умолчанию используем процентный тип копирования
        isActive: true
      }).returning({id: schema.copySettings.id});
      
      if (result.length === 0) {
        throw new Error("Не удалось создать настройки копирования");
      }
      
      const copySettingsId = result[0].id;
      
      console.log(`Создана подписка на копирование ID ${copySettingsId} для пользователя ${followerId} -> ${followingId}`);
      return copySettingsId;
    } catch (error) {
      console.error("Ошибка при создании подписки на копирование:", error);
      return null;
    }
  }
  
  /**
   * Останавливает копирование трейдера
   * @param followerId ID подписчика
   * @param followingId ID трейдера
   * @returns Успешность операции
   */
  static async stopCopying(followerId: number, followingId: number): Promise<boolean> {
    try {
      // Находим настройки копирования
      const copySettings = await db.query.copySettings.findFirst({
        where: (copy, { and, eq }) => and(
          eq(copy.followerId, followerId),
          eq(copy.followingId, followingId)
        )
      });
      
      if (!copySettings) {
        throw new Error(`Настройки копирования не найдены для пользователя ${followerId} -> ${followingId}`);
      }
      
      // Находим трейдера
      const following = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, followingId)
      });
      
      if (following) {
        // Уменьшаем счетчик подписчиков у трейдера
        const currentFollowersCount = following.followers_count 
          ? parseInt(following.followers_count.toString()) 
          : 0;
          
        // Не допускаем отрицательного количества
        const newFollowersCount = Math.max(0, currentFollowersCount - 1);
        
        await db.update(schema.users)
          .set({ 
            followers_count: newFollowersCount.toString()
          })
          .where(eq(schema.users.id, followingId));
          
        console.log(`Уменьшен счетчик подписчиков для трейдера ${followingId} до ${newFollowersCount}`);
      }
      
      // Деактивируем копирование
      await db.update(schema.copySettings)
        .set({
          isActive: false,
          updatedAt: new Date()
        })
        .where(eq(schema.copySettings.id, copySettings.id));
      
      console.log(`Остановлено копирование для пользователя ${followerId} -> ${followingId}`);
      return true;
    } catch (error) {
      console.error(`Ошибка при остановке копирования для пользователя ${followerId} -> ${followingId}:`, error);
      return false;
    }
  }
  
  /**
   * Получает подписки пользователя на копирование трейдеров
   * @param userId ID пользователя
   * @returns Массив подписок с информацией о трейдерах
   */
  static async getUserCopySubscriptions(userId: number): Promise<any[]> {
    try {
      // Получаем все активные подписки пользователя
      const subscriptions = await db.select({
        id: schema.copySettings.id,
        followingId: schema.copySettings.followingId,
        percentage: schema.copySettings.percentage,
        fixedAmount: schema.copySettings.fixedAmount,
        maxAmount: schema.copySettings.maxAmount,
        maxTrades: schema.copySettings.maxTrades,
        copyAmountType: schema.copySettings.copyAmountType,
        createdAt: schema.copySettings.createdAt,
        username: schema.users.username,
        publicId: schema.users.public_id,
        totalTrades: schema.users.total_trades,
        successTrades: schema.users.success_trades,
        totalProfit: schema.users.total_profit
      })
      .from(schema.copySettings)
      .innerJoin(schema.users, eq(schema.copySettings.followingId, schema.users.id))
      .where(and(
        eq(schema.copySettings.followerId, userId),
        eq(schema.copySettings.isActive, true)
      ));
      
      // Добавляем расчет winRate
      return subscriptions.map(sub => ({
        ...sub,
        // Преобразуем поля для совместимости с предыдущим форматом
        proportionPercent: sub.percentage,
        minTradeAmount: sub.fixedAmount,
        maxTradeAmount: sub.maxAmount,
        winRate: sub.totalTrades > 0 ? parseFloat((sub.successTrades / sub.totalTrades * 100).toFixed(2)) : 0
      }));
    } catch (error) {
      console.error(`Ошибка при получении подписок пользователя ${userId}:`, error);
      return [];
    }
  }
  
  /**
   * Получает подписчиков трейдера
   * @param traderId ID трейдера
   * @returns Массив подписчиков с настройками копирования
   */
  static async getTraderFollowers(traderId: number): Promise<any[]> {
    try {
      const followers = await db.select({
        id: schema.copySettings.id,
        followerId: schema.copySettings.followerId,
        percentage: schema.copySettings.percentage,
        fixedAmount: schema.copySettings.fixedAmount,
        maxAmount: schema.copySettings.maxAmount,
        copyAmountType: schema.copySettings.copyAmountType,
        createdAt: schema.copySettings.createdAt,
        username: schema.users.username,
        publicId: schema.users.public_id
      })
      .from(schema.copySettings)
      .innerJoin(schema.users, eq(schema.copySettings.followerId, schema.users.id))
      .where(and(
        eq(schema.copySettings.followingId, traderId),
        eq(schema.copySettings.isActive, true)
      ));
      
      // Преобразуем поля для совместимости с предыдущим форматом
      return followers.map(follower => ({
        ...follower,
        proportionPercent: follower.percentage,
        minTradeAmount: follower.fixedAmount,
        maxTradeAmount: follower.maxAmount
      }));
    } catch (error) {
      console.error(`Ошибка при получении подписчиков трейдера ${traderId}:`, error);
      return [];
    }
  }
  
  /**
   * Обрабатывает новую сделку трейдера и копирует её подписчикам
   * @param tradeId ID новой сделки трейдера
   * @returns Массив созданных копий сделок
   */
  static async processTradeCopying(tradeId: number): Promise<number[]> {
    try {
      // Получаем информацию о сделке с дополнительной проверкой
      const trade = await db.query.trades.findFirst({
        where: (trades, { eq }) => eq(trades.id, tradeId)
      });
      
      if (!trade) {
        throw new Error(`Сделка с ID ${tradeId} не найдена`);
      }
      
      // Проверяем, что это реальная сделка (не демо и не турнирная)
      if (trade.accountType !== 'real') {
        console.log(`Сделка ${tradeId} не является реальной, копирование не требуется`);
        return [];
      }
      
      // Проверяем, что сделка не является копией другой сделки
      if (trade.isCopied) {
        console.log(`Сделка ${tradeId} уже является копией, повторное копирование не требуется`);
        return [];
      }
      
      // Проверяем, что у трейдера есть публичный ID
      const trader = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, trade.userId)
      });
      
      if (!trader) {
        console.error(`Трейдер с ID ${trade.userId} не найден`);
        return [];
      }
      
      // Если у трейдера нет публичного ID, генерируем его
      if (!trader.public_id) {
        // Импортируем StatisticsService для генерации ID
        const { StatisticsService } = await import('./statistics-service');
        
        // Генерируем новый публичный ID
        const publicId = Array(8).fill(0).map(() => 
          "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(Math.random() * 36)]
        ).join('');
        
        // Обновляем пользователя
        await db.update(schema.users)
          .set({ public_id: publicId })
          .where(eq(schema.users.id, trade.userId));
        
        console.log(`Создан публичный ID ${publicId} для трейдера ${trade.userId}`);
      }
      
      console.log(`Обработка копирования сделки ${tradeId} от трейдера ${trade.userId} (${trader.username})`);
      
      // Получаем всех активных подписчиков трейдера с подробной информацией
      const followers = await db.select({
        id: schema.copySettings.id,
        followerId: schema.copySettings.followerId,
        followingId: schema.copySettings.followingId,
        percentage: schema.copySettings.percentage,
        fixedAmount: schema.copySettings.fixedAmount,
        maxAmount: schema.copySettings.maxAmount,
        maxTrades: schema.copySettings.maxTrades,
        copyAmountType: schema.copySettings.copyAmountType,
        followerUsername: schema.users.username, // Имя подписчика
        followerBalance: schema.users.real_balance // Баланс подписчика
      })
      .from(schema.copySettings)
      .innerJoin(schema.users, eq(schema.copySettings.followerId, schema.users.id))
      .where(and(
        eq(schema.copySettings.followingId, trade.userId),
        eq(schema.copySettings.isActive, true)
      ));
      
      if (followers.length === 0) {
        console.log(`У трейдера ${trade.userId} (${trader.username}) нет активных подписчиков`);
        return [];
      }
      
      console.log(`Найдено ${followers.length} активных подписчиков для трейдера ${trade.userId} (${trader.username})`);
      
      const copiedTradeIds: number[] = [];
      
      // Копируем сделку для каждого подписчика с более надежными проверками
      for (const follower of followers) {
        try {
          // Рассчитываем сумму сделки в зависимости от настроек
          let tradeAmount: number;
          
          // Используем COALESCE для защиты от null-значений
          const followerPercentage = follower.percentage || 100;
          
          if (follower.copyAmountType === 'fixed' && follower.fixedAmount) {
            // Фиксированная сумма
            tradeAmount = parseFloat(follower.fixedAmount.toString());
          } else {
            // Процент от суммы сделки (по умолчанию)
            tradeAmount = trade.amount * (followerPercentage / 100);
          }
          
          // Проверяем максимальную сумму
          if (follower.maxAmount && tradeAmount > parseFloat(follower.maxAmount.toString())) {
            tradeAmount = parseFloat(follower.maxAmount.toString());
          }
          
          // Минимальная сумма сделки не должна быть меньше 10
          if (tradeAmount < 10) {
            tradeAmount = 10;
          }
          
          // Проверяем, достаточно ли средств на счету пользователя
          const followerBalance = parseFloat(follower.followerBalance?.toString() || '0');
          
          if (followerBalance < tradeAmount) {
            console.log(`Копирование сделки отменено для пользователя ${follower.followerId} (${follower.followerUsername}): недостаточно средств. Требуется: ${tradeAmount}, доступно: ${followerBalance}`);
            continue;
          }
          
          // Создаем копию сделки с улучшенными параметрами
          const copiedTradeId = await TradeService.createTrade(
            follower.followerId,
            trade.assetId,
            trade.assetName,
            'real', // Копирование работает только на реальных счетах
            trade.direction,
            tradeAmount,
            trade.openPrice,
            trade.timeFrame,
            trade.expiryTime,
            false, // Не отложенная сделка
            undefined,
            undefined,
            undefined,
            trade.takeProfit,
            trade.stopLoss,
            true, // Помечаем как копию
            trade.userId // ID оригинального трейдера
          );
          
          if (copiedTradeId) {
            copiedTradeIds.push(copiedTradeId);
            console.log(`Создана копия сделки ${tradeId} для пользователя ${follower.followerId} (${follower.followerUsername}) с ID ${copiedTradeId}, сумма: ${tradeAmount}`);
            
            // Обновляем счетчик скопированных сделок у трейдера
            await db.update(schema.users)
              .set({
                total_trades: sql`COALESCE(${schema.users.total_trades}, 0) + 1`
              })
              .where(eq(schema.users.id, trade.userId));
          }
        } catch (followerError) {
          console.error(`Ошибка при копировании сделки для подписчика ${follower.followerId}:`, followerError);
          // Продолжаем с другими подписчиками
        }
      }
      
      console.log(`Копирование сделки ${tradeId} завершено. Создано ${copiedTradeIds.length} копий из ${followers.length} возможных`);
      
      return copiedTradeIds;
    } catch (error) {
      console.error(`Ошибка при копировании сделки ${tradeId}:`, error);
      return [];
    }
  }
}