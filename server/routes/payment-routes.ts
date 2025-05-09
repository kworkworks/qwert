import { Router } from 'express';
import { NOWPaymentsService } from '../nowpayments-service';
import { CryptoPaymentService } from '../crypto-payment-service';
import { db } from '../db';
import { UserService } from '../user-service';
import * as schema from '@shared/schema';
import { eq, and } from 'drizzle-orm';
import { nowPaymentsTransactions, transactions } from '@shared/schema';
import { sql as sqlRaw } from 'drizzle-orm';

export const paymentRouter = Router();

// Получение списка популярных криптовалют
paymentRouter.get('/popular-cryptocurrencies', async (req, res) => {
  try {
    // Используем только встроенный список валют для стабильности
    console.log('Запрос на получение популярных криптовалют');
    
    // Возвращаем фиксированный список популярных криптовалют
    const popularCurrencies = NOWPaymentsService.getPopularCryptocurrencies();
    return res.json(popularCurrencies);
    
    // Комментируем получение данных из API, чтобы избежать ошибок
    /* Временно отключено для стабильности
    // Получаем список криптовалют из NOWPayments
    const currencies = await NOWPaymentsService.getMinAmounts();
    
    if (!currencies) {
      // Если список не получен, возвращаем популярные криптовалюты
      const popularCurrencies = NOWPaymentsService.getPopularCryptocurrencies();
      return res.json(popularCurrencies);
    }
    
    // Добавляем дополнительную информацию к валютам
    res.json(currencies);
    */
  } catch (error) {
    console.error('Error fetching cryptocurrencies:', error);
    // В случае ошибки также возвращаем фиксированный список
    const popularCurrencies = NOWPaymentsService.getPopularCryptocurrencies();
    return res.json(popularCurrencies);
  }
});

// Создание платежа
paymentRouter.post('/create', async (req, res) => {
  try {
    let { userId, amount, currency } = req.body;
    
    // Проверяем наличие и правильность всех необходимых данных
    if (!userId || !amount || !currency) {
      return res.status(400).json({ error: 'Недостаточно данных для создания платежа' });
    }
    
    // Преобразуем userId в число, если он пришел как строка
    if (typeof userId === 'string') {
      userId = parseInt(userId);
    }
    
    // Дополнительная проверка ID пользователя
    if (isNaN(userId) || userId <= 0) {
      console.error(`Недопустимый ID пользователя: ${userId}`);
      return res.status(400).json({ error: 'Недопустимый ID пользователя' });
    }
    
    // Проверяем существование пользователя
    const user = await db.query.users.findFirst({
      where: eq(schema.users.id, userId)
    });
    
    if (!user) {
      console.error(`Пользователь с ID ${userId} не найден`);
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    console.log(`Создание платежа для пользователя ${userId}, username: ${user.username}, сумма: ${amount}, валюта: ${currency}`);
    
    
    // Создаем платеж через NOWPayments
    const paymentData = await NOWPaymentsService.createPayment(userId, amount, currency);
    
    if (!paymentData) {
      return res.status(500).json({ error: 'Не удалось создать платеж' });
    }
    
    res.json(paymentData);
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({ error: 'Ошибка при создании платежа' });
  }
});

// Получение статуса платежа
paymentRouter.get('/status/:paymentId', async (req, res) => {
  try {
    const { paymentId } = req.params;
    
    if (!paymentId) {
      return res.status(400).json({ error: 'Не указан ID платежа' });
    }
    
    // Получаем статус платежа через NOWPayments
    const status = await NOWPaymentsService.getPaymentStatus(paymentId);
    
    if (!status) {
      return res.status(404).json({ error: 'Платеж не найден' });
    }
    
    // Если статус указывает на успешное завершение платежа, обновляем баланс пользователя
    if (['finished', 'confirmed', 'complete', 'successful'].includes(status.toLowerCase())) {
      // Получаем информацию о платеже из базы данных
      const payment = await db.query.nowPaymentsTransactions.findFirst({
        where: eq(nowPaymentsTransactions.paymentId, paymentId)
      });
      
      if (payment) {
        const userId = payment.userId;
        const amount = parseFloat(payment.purchaseAmount);
        
        // Обновляем баланс пользователя без создания дублирующей транзакции
        // (полное обновление делается в методе processSuccessfulPayment через webhook)
        if (userId && amount) {
          console.log(`Платеж ${paymentId} имеет статус ${status}. Обновляем баланс пользователя ${userId}.`);
          
          // Получаем текущий баланс пользователя
          const user = await db.query.users.findFirst({
            where: eq(schema.users.id, userId)
          });
          
          if (user) {
            // Проверяем, не была ли эта транзакция уже учтена
            const existingTransaction = await sqlRaw(
              `SELECT * FROM transactions WHERE user_id = $1 AND type = $2 AND description = $3 LIMIT 1`,
              [userId, 'deposit', `Пополнение баланса ${amount} USD`]
            );
            
            // Если транзакция еще не учтена, обновляем баланс
            if (!existingTransaction || !existingTransaction.rows || existingTransaction.rows.length === 0) {
              // Вызываем обработку успешного платежа
              await NOWPaymentsService.processSuccessfulPayment(userId, amount);
              console.log(`Баланс пользователя ${userId} обновлен на основе статуса платежа из API`);
            }
          }
        }
      }
    }
    
    res.json({ status });
  } catch (error) {
    console.error('Error checking payment status:', error);
    res.status(500).json({ error: 'Ошибка при проверке статуса платежа' });
  }
});

// Обработка вебхука от NOWPayments
paymentRouter.post('/webhook', async (req, res) => {
  try {
    const payload = req.body;
    const signature = req.headers['x-nowpayments-sig'] as string;
    
    if (!payload || !signature) {
      return res.status(400).json({ error: 'Недостаточно данных для обработки вебхука' });
    }
    
    // Обрабатываем вебхук через NOWPayments
    const success = await NOWPaymentsService.processWebhook(payload, signature);
    
    if (!success) {
      return res.status(400).json({ error: 'Не удалось обработать вебхук' });
    }
    
    res.status(200).send('OK');
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ error: 'Ошибка при обработке вебхука' });
  }
});

// Получение списка платежей пользователя (базовый маршрут)
paymentRouter.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({ success: false, error: 'Не указан ID пользователя' });
    }
    
    // Получаем список платежей пользователя
    const payments = await NOWPaymentsService.getUserPayments(parseInt(userId));
    
    res.json({ success: true, payments });
  } catch (error) {
    console.error('Error fetching user payments:', error);
    res.status(500).json({ success: false, error: 'Ошибка при получении списка платежей' });
  }
});

// Получение истории транзакций пользователя (используется в клиенте)
paymentRouter.get('/history/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({ success: false, error: 'Не указан ID пользователя' });
    }
    
    // Получаем список платежей пользователя и преобразуем их в транзакции
    const payments = await NOWPaymentsService.getUserPayments(parseInt(userId));
    console.log(`Получено ${payments.length} платежей для пользователя ${userId}`);
    
    // Преобразуем платежи в формат транзакций для клиента
    const transactions = payments.map(payment => {
      // Получаем реальную сумму в USD из НОВПайментс данных
      const usdAmount = payment.purchase_amount ? parseFloat(payment.purchase_amount) : 10;
      
      return {
        id: payment.id || Date.now(),
        orderId: payment.order_id,
        type: 'deposit',
        amount: usdAmount,
        currency: payment.purchase_currency || 'USD',
        payCurrency: payment.pay_currency || '',
        payAmount: payment.pay_amount || 0,
        date: new Date(payment.created_at || Date.now()),
        method: 'crypto',
        status: payment.payment_status || 'waiting',
        methodDetails: payment.pay_currency ? String(payment.pay_currency).toUpperCase() : '',
        details: {
          paymentId: payment.payment_id || '',
          payAddress: payment.payment_address || '',
          purchaseId: payment.id || ''
        }
      };
    });
    
    console.log('История транзакций для клиента:', { success: true, transactions: transactions.length });
    
    res.json({ success: true, transactions });
  } catch (error) {
    console.error('Error fetching transaction history:', error);
    res.status(500).json({ success: false, error: 'Ошибка при получении истории транзакций' });
  }
});

// Создание запроса на вывод средств
paymentRouter.post('/withdraw', async (req, res) => {
  try {
    console.log('Получен запрос на вывод средств:', req.body);
    const { userId, amount, currency, address, description } = req.body;
    
    // Проверяем наличие всех необходимых полей
    if (!userId) {
      console.error('Отсутствует userId в запросе на вывод');
      return res.status(400).json({ 
        success: false, 
        error: 'Недостаточно данных: не указан ID пользователя' 
      });
    }
    
    if (!amount) {
      console.error('Отсутствует amount в запросе на вывод');
      return res.status(400).json({ 
        success: false, 
        error: 'Недостаточно данных: не указана сумма вывода' 
      });
    }
    
    if (!currency) {
      console.error('Отсутствует currency в запросе на вывод');
      return res.status(400).json({ 
        success: false, 
        error: 'Недостаточно данных: не указана валюта вывода' 
      });
    }
    
    if (!address) {
      console.error('Отсутствует address в запросе на вывод');
      return res.status(400).json({ 
        success: false, 
        error: 'Недостаточно данных: не указан адрес кошелька' 
      });
    }
    
    // Проверяем корректность данных
    const userIdNum = parseInt(userId.toString());
    const amountNum = parseFloat(amount.toString());
    
    if (isNaN(userIdNum) || userIdNum <= 0) {
      console.error('Некорректный userId:', userId);
      return res.status(400).json({ 
        success: false, 
        error: 'Некорректный ID пользователя' 
      });
    }
    
    if (isNaN(amountNum) || amountNum <= 0) {
      console.error('Некорректная сумма:', amount);
      return res.status(400).json({ 
        success: false, 
        error: 'Некорректная сумма вывода' 
      });
    }
    
    // Создаем запрос на вывод средств
    console.log('Отправляем запрос на вывод средств в сервис NOWPayments:', {
      userId: userIdNum,
      amount: amountNum,
      currency,
      address,
      description
    });
    
    const withdrawalResult = await NOWPaymentsService.createWithdrawal({
      userId: userIdNum,
      amount: amountNum,
      currency,
      address,
      description
    });
    
    if (!withdrawalResult) {
      return res.status(500).json({ 
        success: false, 
        error: 'Не удалось создать запрос на вывод средств' 
      });
    }
    
    res.json({ 
      success: true, 
      withdrawal: withdrawalResult 
    });
  } catch (error) {
    console.error('Error creating withdrawal:', error);
    
    // Получаем текст ошибки
    let errorMessage = 'Ошибка при создании запроса на вывод средств';
    
    // По умолчанию, это внутренняя ошибка сервера
    let statusCode = 500;
    
    if (error instanceof Error) {
      // Проверяем ошибку на недостаток средств
      if (error.message.includes('Недостаточно средств')) {
        console.log('Обнаружена ошибка недостатка средств:', error.message);
        errorMessage = error.message;
        statusCode = 400; // Bad Request
      } else {
        // Другие ошибки
        console.log('Другая ошибка:', error.message);
      }
    }
    
    // Отправляем ответ клиенту
    const response = { 
      success: false, 
      error: errorMessage 
    };
    
    console.log(`Отправляем ответ с кодом ${statusCode}:`, response);
    return res.status(statusCode).json(response);
  }
});

// Получение статуса вывода средств
paymentRouter.get('/withdraw/status/:withdrawalId', async (req, res) => {
  try {
    const { withdrawalId } = req.params;
    
    if (!withdrawalId) {
      return res.status(400).json({ 
        success: false, 
        error: 'Не указан ID запроса на вывод' 
      });
    }
    
    // Получаем статус вывода
    const status = await NOWPaymentsService.getWithdrawalStatus(withdrawalId);
    
    if (status === null) {
      return res.status(404).json({ 
        success: false, 
        error: 'Запрос на вывод не найден' 
      });
    }
    
    res.json({ success: true, status });
  } catch (error) {
    console.error('Error checking withdrawal status:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Ошибка при проверке статуса вывода средств' 
    });
  }
});

// Получение деталей конкретного платежа
paymentRouter.get('/details/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    
    if (!orderId) {
      return res.status(400).json({ success: false, error: 'Не указан ID заказа' });
    }
    
    // Получаем детали платежа по ID заказа
    const payment = await NOWPaymentsService.getPaymentDetails(orderId);
    
    if (!payment) {
      return res.status(404).json({ success: false, error: 'Платеж не найден' });
    }
    
    res.json({ success: true, payment });
  } catch (error) {
    console.error('Error fetching payment details:', error);
    res.status(500).json({ success: false, error: 'Ошибка при получении деталей платежа' });
  }
});
