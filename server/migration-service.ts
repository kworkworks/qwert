import { db } from './db';
import { transactions, nowPaymentsTransactions } from '@shared/schema';
import { TRANSACTION_TYPES, TRANSACTION_SOURCES, TRANSACTION_STATUSES } from '@shared/schema';
import { sql } from 'drizzle-orm';

/**
 * Сервис для миграции данных между таблицами базы данных
 */
export class MigrationService {
  
  /**
   * Перенос данных из таблицы nowpayments_transactions в таблицу transactions
   */
  static async migrateNowPaymentsTransactions() {
    try {
      console.log('Начинаем миграцию данных из nowpayments_transactions в transactions');
      
      // Получаем все транзакции из таблицы nowpayments_transactions
      const nowPaymentsData = await db.select().from(nowPaymentsTransactions);
      console.log(`Найдено ${nowPaymentsData.length} транзакций в таблице nowpayments_transactions`);
      
      // Если нет данных, выходим
      if (nowPaymentsData.length === 0) {
        console.log('Нет данных для миграции в таблице nowpayments_transactions');
        return;
      }
      
      // Проверяем, сколько транзакций уже перенесено
      const existingTransactions = await db.execute(
        sql`SELECT COUNT(*) as count FROM transactions WHERE source = ${TRANSACTION_SOURCES.NOWPAYMENTS}`
      );
      
      const existingCount = parseInt(existingTransactions.rows[0]?.count as string) || 0;
      console.log(`Уже перенесено ${existingCount} транзакций из nowpayments_transactions`);
      
      // Если все транзакции уже перенесены, выходим
      if (existingCount >= nowPaymentsData.length) {
        console.log('Все транзакции уже перенесены');
        return;
      }
      
      // Обрабатываем каждую транзакцию
      let migratedCount = 0;
      
      for (const tx of nowPaymentsData) {
        // Проверяем, существует ли уже такая транзакция в таблице transactions
        const existingTransaction = await db.execute(
          sql`SELECT id FROM transactions WHERE reference_id = ${tx.paymentId} AND source = ${TRANSACTION_SOURCES.NOWPAYMENTS}`
        );
        
        if (existingTransaction.rows.length > 0) {
          console.log(`Транзакция с reference_id=${tx.paymentId} уже существует в таблице transactions`);
          continue;
        }
        
        // Определяем статус транзакции
        let status: string = TRANSACTION_STATUSES.PENDING;
        
        switch (tx.paymentStatus) {
          case 'finished':
          case 'confirmed':
            status = TRANSACTION_STATUSES.COMPLETED;
            break;
          case 'waiting':
            status = TRANSACTION_STATUSES.WAITING;
            break;
          case 'confirming':
            status = TRANSACTION_STATUSES.CONFIRMING;
            break;
          case 'failed':
          case 'expired':
            status = TRANSACTION_STATUSES.FAILED;
            break;
          case 'partially_paid':
          case 'sending':
            status = TRANSACTION_STATUSES.PENDING;
            break;
          case 'refunded':
            status = TRANSACTION_STATUSES.REJECTED;
            break;
        }
        
        // Формируем дополнительную информацию о транзакции
        const details = JSON.stringify({
          paymentId: tx.paymentId,
          orderId: tx.orderId,
          payAmount: tx.payAmount,
          payCurrency: tx.payCurrency,
          paymentAddress: tx.paymentAddress,
          paymentUrl: tx.paymentUrl
        });
        
        // Вставляем транзакцию в таблицу transactions
        await db.execute(
          sql`INSERT INTO transactions (user_id, type, amount, currency, status, source, reference_id, details, created_at, updated_at)
              VALUES (${tx.userId}, ${TRANSACTION_TYPES.DEPOSIT}, ${tx.purchaseAmount}, ${tx.purchaseCurrency}, ${status}, ${TRANSACTION_SOURCES.NOWPAYMENTS}, ${tx.paymentId}, ${details}, ${tx.createdAt}, ${tx.updatedAt})`
        );
        
        migratedCount++;
        console.log(`Транзакция с ID=${tx.id} успешно перенесена в таблицу transactions`);
      }
      
      console.log(`Успешно перенесено ${migratedCount} новых транзакций из nowpayments_transactions в transactions`);
      return migratedCount;
    } catch (error) {
      console.error('Ошибка при миграции данных из nowpayments_transactions в transactions:', error);
      throw error;
    }
  }
  
  /**
   * Запуск всех миграций данных
   */
  static async runAllMigrations() {
    try {
      console.log('Запуск всех миграций данных');
      
      // Создаем таблицу transactions, если она не существует
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS transactions (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id),
          type TEXT NOT NULL,
          amount TEXT NOT NULL,
          currency TEXT NOT NULL,
          status TEXT NOT NULL,
          source TEXT NOT NULL,
          reference_id TEXT,
          details TEXT,
          created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
      
      console.log('Таблица transactions создана или уже существует');
      
      // Запускаем миграцию данных
      await this.migrateNowPaymentsTransactions();
      
      console.log('Все миграции выполнены успешно');
    } catch (error) {
      console.error('Ошибка при выполнении миграций:', error);
      throw error;
    }
  }
}