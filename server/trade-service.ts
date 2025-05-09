import { db } from './db';
import * as schema from '@shared/schema';
import { BackupManager } from './backup-manager';
import { StatisticsService } from './statistics-service';
import { sql, and, eq } from 'drizzle-orm';

/**
 * Сервис для управления торговыми операциями
 */
export class TradeService {
  /**
   * Создает новую торговую сделку
   * @param userId ID пользователя
   * @param assetId ID актива
   * @param assetName Название актива
   * @param accountType Тип аккаунта ('real', 'demo', 'tournament')
   * @param direction Направление сделки ('up' или 'down')
   * @param amount Сумма сделки
   * @param openPrice Цена открытия
   * @param timeFrame Таймфрейм
   * @param expiryTime Время истечения сделки
   * @param isPending Является ли отложенным ордером
   * @param pendingType Тип отложенного ордера ('price' или 'time')
   * @param targetPrice Целевая цена для отложенного ордера
   * @param scheduledTime Запланированное время для отложенного ордера
   * @param isCopied Скопированная сделка
   * @param copiedFromUserId ID пользователя, от которого скопирована сделка
   * @returns ID созданной сделки или null в случае ошибки
   */
  static async createTrade(
    userId: number,
    assetId: number,
    assetName: string,
    accountType: string,
    direction: string,
    amount: number,
    openPrice: number,
    timeFrame: string,
    expiryTime: Date,
    isPending: boolean = false,
    pendingType?: string,
    targetPrice?: number,
    scheduledTime?: Date,
    takeProfit?: number,
    stopLoss?: number,
    isCopied: boolean = false,
    copiedFromUserId?: number,
    tournamentId?: number
  ): Promise<number | null> {
    try {
      // Проверяем существование пользователя и достаточность средств
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, userId)
      });
      
      if (!user) {
        throw new Error(`Пользователь с ID ${userId} не найден`);
      }
      
      // Проверяем баланс соответствующего типа счета
      let balanceField: string;
      switch(accountType) {
        case 'real':
          balanceField = 'realBalance';
          break;
        case 'demo':
          balanceField = 'demoBalance';
          break;
        case 'tournament':
          balanceField = 'tournamentBalance';
          if (!user.activeTournamentId) {
            throw new Error(`Пользователь не участвует в турнире`);
          }
          if (tournamentId !== user.activeTournamentId) {
            throw new Error(`Пользователь участвует в другом турнире`);
          }
          break;
        default:
          throw new Error(`Неизвестный тип аккаунта: ${accountType}`);
      }
      
      const balance = user[balanceField];
      if (typeof balance !== 'number' && typeof balance !== 'string') {
        throw new Error(`Баланс ${accountType} не найден`);
      }
      
      const numericBalance = typeof balance === 'string' ? parseFloat(balance) : balance;
      
      if (numericBalance < amount) {
        throw new Error(`Недостаточно средств на ${accountType} счете`);
      }
      
      // Проверяем существование актива
      const asset = await db.query.assets.findFirst({
        where: (assets, { eq }) => eq(assets.id, assetId)
      });
      
      if (!asset) {
        throw new Error(`Актив с ID ${assetId} не найден`);
      }
      
      // Создаем сделку
      const result = await db.insert(schema.trades).values({
        userId,
        assetId,
        assetName,
        accountType,
        tournamentId,
        direction,
        amount,
        openPrice,
        timeFrame,
        expiryTime,
        status: isPending ? 'pending' : 'active',
        isPending,
        pendingType,
        targetPrice,
        scheduledTime,
        takeProfit,
        stopLoss,
        isCopied,
        copiedFromUserId,
        openTime: new Date()
      }).returning({id: schema.trades.id});
      
      if (result.length === 0) {
        throw new Error("Не удалось создать сделку");
      }
      
      const tradeId = result[0].id;
      
      // Если сделка не отложенная, списываем средства с соответствующего баланса
      if (!isPending) {
        // Обновляем баланс пользователя, но не допускаем отрицательного значения
        await db.update(schema.users)
          .set({
            [balanceField]: sql`GREATEST(0, ${schema.users[balanceField]} - ${amount})`
          })
          .where(eq(schema.users.id, userId));
        
        // Создаем резервную копию пользователя
        await BackupManager.backupUser(userId);
        // Создаем резервную копию сделки
        await BackupManager.backupTrade(tradeId);
      }
      
      console.log(`Создана новая ${isPending ? 'отложенная ' : ''}сделка ID ${tradeId} пользователем ${userId} (${accountType})`);
      return tradeId;
    } catch (error) {
      console.error("Ошибка при создании сделки:", error);
      return null;
    }
  }
  
  /**
   * Закрывает активную сделку с указанным результатом
   * @param tradeId ID сделки
   * @param closePrice Цена закрытия
   * @param isWin Признак выигрыша
   * @param profit Прибыль
   * @returns Обновленная сделка или null в случае ошибки
   */
  static async closeTrade(tradeId: number, closePrice: number, isWin: boolean, profit: number): Promise<any | null> {
    try {
      // Получаем информацию о сделке
      const trade = await db.query.trades.findFirst({
        where: (trades, { eq }) => eq(trades.id, tradeId)
      });
      
      if (!trade) {
        throw new Error(`Сделка с ID ${tradeId} не найдена`);
      }
      
      if (trade.status !== 'active') {
        throw new Error(`Сделка с ID ${tradeId} не является активной`);
      }
      
      // Получаем пользователя
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, trade.userId)
      });
      
      if (!user) {
        throw new Error(`Пользователь сделки с ID ${trade.userId} не найден`);
      }
      
      // Определяем поле баланса в зависимости от типа аккаунта
      let balanceField: string;
      switch(trade.accountType) {
        case 'real':
          balanceField = 'realBalance';
          break;
        case 'demo':
          balanceField = 'demoBalance';
          break;
        case 'tournament':
          balanceField = 'tournamentBalance';
          break;
        default:
          throw new Error(`Неизвестный тип аккаунта: ${trade.accountType}`);
      }
      
      // Рассчитываем разницу в пунктах между ценой открытия и закрытия
      const priceDifference = closePrice - trade.openPrice;
      
      // Обновляем статус сделки и цену закрытия
      await db.update(schema.trades)
        .set({
          status: isWin ? 'win' : 'loss',
          closePrice,
          profit,
          priceDifference
        })
        .where(eq(schema.trades.id, tradeId));
      
      // Если сделка выиграла, начисляем прибыль на баланс
      if (isWin) {
        await db.update(schema.users)
          .set({
            // Используем GREATEST для гарантии неотрицательного баланса
            [balanceField]: sql`GREATEST(0, ${schema.users[balanceField]} + ${trade.amount + profit})`
          })
          .where(eq(schema.users.id, trade.userId));
      }
      
      // Обновляем статистику пользователя
      await StatisticsService.updateUserStatisticsAfterTrade(
        trade.userId,
        isWin,
        profit,
        trade.accountType
      );
      
      // Если это была скопированная сделка, обновляем оригинального трейдера
      if (trade.isCopied && trade.copiedFromUserId) {
        // Обновляем статистику оригинального трейдера как "виртуальную" успешную сделку
        // Это улучшит рейтинг трейдера в социальной торговле без влияния на его баланс
        const originalTraderId = trade.copiedFromUserId;
        
        // Для статистики копирования важно, увеличивать показатели только при успешных сделках
        if (isWin) {
          // Обновляем статистику оригинального трейдера
          await db.update(schema.users)
            .set({
              total_trades: sql`COALESCE(${schema.users.total_trades}, 0) + 1`,
              success_trades: sql`COALESCE(${schema.users.success_trades}, 0) + 1`,
              // Не обновляем финансовые показатели трейдера, только статистику успешности
              // Это позволяет увеличивать только winRate без влияния на profit
            })
            .where(eq(schema.users.id, originalTraderId));
            
          console.log(`Обновлена статистика трейдера ${originalTraderId} при успешном копировании сделки ${tradeId}`);
        } else {
          // Даже при неудачной сделке увеличиваем счетчик сделок, чтобы статистика была более точной
          await db.update(schema.users)
            .set({
              total_trades: sql`COALESCE(${schema.users.total_trades}, 0) + 1`,
              // Не увеличиваем счетчик успешных сделок
            })
            .where(eq(schema.users.id, originalTraderId));
            
          console.log(`Обновлена статистика трейдера ${originalTraderId} при неудачном копировании сделки ${tradeId}`);
        }
        
        console.log(`Закрыта скопированная сделка ID ${tradeId} от пользователя ${trade.copiedFromUserId}, результат: ${isWin ? 'выигрыш' : 'проигрыш'}`);
      }
      
      // Создаем резервные копии
      await BackupManager.backupUser(trade.userId);
      await BackupManager.backupTrade(tradeId);
      
      console.log(`Закрыта сделка ID ${tradeId} с результатом ${isWin ? 'выигрыш' : 'проигрыш'}, прибыль: ${profit}`);
      
      // Возвращаем обновленную сделку
      return {
        ...trade,
        status: isWin ? 'win' : 'loss',
        closePrice,
        profit,
        priceDifference
      };
    } catch (error) {
      console.error(`Ошибка при закрытии сделки ${tradeId}:`, error);
      return null;
    }
  }
  
  /**
   * Копирует сделку от одного пользователя к другому с учетом настроек копирования
   * @param originalTradeId ID оригинальной сделки
   * @param followerUserId ID пользователя, который копирует
   * @returns ID созданной копии сделки или null
   */
  static async copyTrade(originalTradeId: number, followerUserId: number): Promise<number | null> {
    try {
      // Получаем оригинальную сделку
      const originalTrade = await db.query.trades.findFirst({
        where: (trades, { eq }) => eq(trades.id, originalTradeId)
      });
      
      if (!originalTrade) {
        throw new Error(`Оригинальная сделка с ID ${originalTradeId} не найдена`);
      }
      
      // Получаем настройки копирования
      const copySettings = await db.query.copySettings.findFirst({
        where: (settings, { and, eq }) => and(
          eq(settings.followerId, followerUserId),
          eq(settings.followingId, originalTrade.userId),
          eq(settings.isActive, true)
        )
      });
      
      if (!copySettings) {
        throw new Error(`Настройки копирования не найдены для пользователя ${followerUserId} и трейдера ${originalTrade.userId}`);
      }
      
      // Получаем информацию о пользователе, который копирует
      const follower = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, followerUserId)
      });
      
      if (!follower) {
        throw new Error(`Пользователь с ID ${followerUserId} не найден`);
      }
      
      // Рассчитываем сумму сделки на основе настроек копирования
      let tradeAmount = originalTrade.amount * (copySettings.proportionPercent / 100);
      
      // Ограничиваем минимальную сумму
      if (tradeAmount < copySettings.minTradeAmount) {
        tradeAmount = copySettings.minTradeAmount;
      }
      
      // Ограничиваем максимальную сумму, если она задана
      if (copySettings.maxTradeAmount && tradeAmount > copySettings.maxTradeAmount) {
        tradeAmount = copySettings.maxTradeAmount;
      }
      
      // Проверяем, не приведет ли сделка к падению баланса ниже stopBalance
      if (copySettings.stopBalance) {
        const potentialLoss = tradeAmount; // В худшем случае вся сумма сделки
        
        if (follower.realBalance - potentialLoss < copySettings.stopBalance) {
          console.log(`Копирование сделки отменено: достигнут лимит stopBalance ${copySettings.stopBalance}`);
          return null;
        }
      }
      
      // Создаем копию сделки
      const copiedTradeId = await this.createTrade(
        followerUserId,
        originalTrade.assetId,
        originalTrade.assetName,
        'real', // Копирование работает только на реальных счетах
        originalTrade.direction,
        tradeAmount,
        originalTrade.openPrice,
        originalTrade.timeFrame,
        originalTrade.expiryTime,
        false, // Не отложенная сделка
        undefined,
        undefined,
        undefined,
        originalTrade.takeProfit,
        originalTrade.stopLoss,
        true, // Помечаем как копию
        originalTrade.userId // ID оригинального трейдера
      );
      
      if (!copiedTradeId) {
        throw new Error(`Не удалось создать копию сделки`);
      }
      
      console.log(`Создана копия сделки ${originalTradeId} для пользователя ${followerUserId} с ID ${copiedTradeId}`);
      return copiedTradeId;
    } catch (error) {
      console.error(`Ошибка при копировании сделки:`, error);
      return null;
    }
  }
  
  /**
   * Получает активные сделки пользователя с определенным типом аккаунта
   * @param userId ID пользователя
   * @param accountType Тип аккаунта ('real', 'demo', 'tournament')
   * @returns Массив активных сделок
   */
  static async getActiveTradesByAccountType(userId: number, accountType: string): Promise<any[]> {
    try {
      const trades = await db.query.trades.findMany({
        where: (trades, { and, eq }) => and(
          eq(trades.userId, userId),
          eq(trades.accountType, accountType),
          eq(trades.status, 'active')
        ),
        orderBy: (trades, { desc }) => [desc(trades.createdAt)]
      });
      
      return trades;
    } catch (error) {
      console.error(`Ошибка при получении активных сделок пользователя ${userId} (${accountType}):`, error);
      return [];
    }
  }
  
  /**
   * Получает историю сделок пользователя с определенным типом аккаунта
   * @param userId ID пользователя
   * @param accountType Тип аккаунта ('real', 'demo', 'tournament')
   * @param limit Ограничение количества результатов
   * @param offset Смещение для пагинации
   * @returns Массив сделок из истории
   */
  static async getTradeHistoryByAccountType(
    userId: number, 
    accountType: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<any[]> {
    try {
      const trades = await db.query.trades.findMany({
        where: (trades, { and, eq, ne }) => and(
          eq(trades.userId, userId),
          eq(trades.accountType, accountType),
          ne(trades.status, 'active'),
          ne(trades.status, 'pending')
        ),
        orderBy: (trades, { desc }) => [desc(trades.createdAt)],
        limit,
        offset
      });
      
      return trades;
    } catch (error) {
      console.error(`Ошибка при получении истории сделок пользователя ${userId} (${accountType}):`, error);
      return [];
    }
  }
  
  /**
   * Активирует отложенную сделку
   * @param tradeId ID отложенной сделки
   * @param currentPrice Текущая цена актива
   * @returns Активированная сделка или null
   */
  static async activatePendingTrade(tradeId: number, currentPrice: number): Promise<any | null> {
    try {
      // Получаем информацию о сделке
      const trade = await db.query.trades.findFirst({
        where: (trades, { eq }) => eq(trades.id, tradeId)
      });
      
      if (!trade) {
        throw new Error(`Сделка с ID ${tradeId} не найдена`);
      }
      
      if (!trade.isPending || trade.status !== 'pending') {
        throw new Error(`Сделка с ID ${tradeId} не является отложенной`);
      }
      
      // Получаем пользователя
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, trade.userId)
      });
      
      if (!user) {
        throw new Error(`Пользователь сделки с ID ${trade.userId} не найден`);
      }
      
      // Определяем поле баланса в зависимости от типа аккаунта
      let balanceField: string;
      switch(trade.accountType) {
        case 'real':
          balanceField = 'realBalance';
          break;
        case 'demo':
          balanceField = 'demoBalance';
          break;
        case 'tournament':
          balanceField = 'tournamentBalance';
          break;
        default:
          throw new Error(`Неизвестный тип аккаунта: ${trade.accountType}`);
      }
      
      const balance = user[balanceField];
      if (typeof balance !== 'number' && typeof balance !== 'string') {
        throw new Error(`Баланс ${trade.accountType} не найден`);
      }
      
      const numericBalance = typeof balance === 'string' ? parseFloat(balance) : balance;
      
      if (numericBalance < trade.amount) {
        throw new Error(`Недостаточно средств на ${trade.accountType} счете для активации отложенной сделки`);
      }
      
      // Обновляем сделку - активируем её
      await db.update(schema.trades)
        .set({
          isPending: false,
          status: 'active',
          openPrice: currentPrice,
          openTime: new Date()
        })
        .where(eq(schema.trades.id, tradeId));
      
      // Списываем средства с баланса
      await db.update(schema.users)
        .set({
          [balanceField]: sql`${schema.users[balanceField]} - ${trade.amount}`
        })
        .where(eq(schema.users.id, trade.userId));
      
      // Создаем резервные копии
      await BackupManager.backupUser(trade.userId);
      await BackupManager.backupTrade(tradeId);
      
      console.log(`Активирована отложенная сделка ID ${tradeId} пользователя ${trade.userId}`);
      
      // Возвращаем обновленную сделку
      return {
        ...trade,
        isPending: false,
        status: 'active',
        openPrice: currentPrice,
        openTime: new Date()
      };
    } catch (error) {
      console.error(`Ошибка при активации отложенной сделки ${tradeId}:`, error);
      return null;
    }
  }
  
  /**
   * Отменяет отложенную сделку
   * @param tradeId ID отложенной сделки
   * @returns Успешность операции
   */
  static async cancelPendingTrade(tradeId: number): Promise<boolean> {
    try {
      // Получаем информацию о сделке
      const trade = await db.query.trades.findFirst({
        where: (trades, { eq }) => eq(trades.id, tradeId)
      });
      
      if (!trade) {
        throw new Error(`Сделка с ID ${tradeId} не найдена`);
      }
      
      if (!trade.isPending || trade.status !== 'pending') {
        throw new Error(`Сделка с ID ${tradeId} не является отложенной`);
      }
      
      // Обновляем сделку - отменяем её
      await db.update(schema.trades)
        .set({
          status: 'cancelled',
          closePrice: trade.openPrice, // Для совместимости ставим ту же цену, что и при открытии
          profit: 0
        })
        .where(eq(schema.trades.id, tradeId));
      
      console.log(`Отменена отложенная сделка ID ${tradeId} пользователя ${trade.userId}`);
      return true;
    } catch (error) {
      console.error(`Ошибка при отмене отложенной сделки ${tradeId}:`, error);
      return false;
    }
  }
  
  /**
   * Обрабатывает Take Profit и Stop Loss для активных сделок
   * @param assetId ID актива
   * @param currentPrice Текущая цена актива
   * @returns Массив обработанных сделок
   */
  static async processTakeProfitStopLoss(assetId: number, currentPrice: number): Promise<any[]> {
    try {
      // Найдем все активные сделки для данного актива с установленными TP или SL
      const trades = await db.query.trades.findMany({
        where: (trades, { and, eq, or, isNotNull }) => and(
          eq(trades.assetId, assetId),
          eq(trades.status, 'active'),
          eq(trades.isPending, false),
          or(
            isNotNull(trades.takeProfit),
            isNotNull(trades.stopLoss)
          )
        )
      });
      
      const processedTrades = [];
      
      for (const trade of trades) {
        let shouldClose = false;
        let isWin = false;
        
        // Проверяем условия Take Profit
        if (trade.takeProfit !== null) {
          if (trade.direction === 'up' && currentPrice >= trade.takeProfit) {
            shouldClose = true;
            isWin = true;
          } else if (trade.direction === 'down' && currentPrice <= trade.takeProfit) {
            shouldClose = true;
            isWin = true;
          }
        }
        
        // Проверяем условия Stop Loss
        if (!shouldClose && trade.stopLoss !== null) {
          if (trade.direction === 'up' && currentPrice <= trade.stopLoss) {
            shouldClose = true;
            isWin = false;
          } else if (trade.direction === 'down' && currentPrice >= trade.stopLoss) {
            shouldClose = true;
            isWin = false;
          }
        }
        
        // Если нужно закрыть сделку
        if (shouldClose) {
          // Рассчитываем прибыль или убыток
          const profit = isWin ? trade.amount * 0.8 : -trade.amount; // Например, 80% прибыли при выигрыше
          
          // Закрываем сделку
          const closedTrade = await this.closeTrade(trade.id, currentPrice, isWin, profit);
          
          if (closedTrade) {
            processedTrades.push(closedTrade);
          }
        }
      }
      
      return processedTrades;
    } catch (error) {
      console.error(`Ошибка при обработке Take Profit и Stop Loss:`, error);
      return [];
    }
  }
}