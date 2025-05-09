import crypto from 'crypto';
import { storage } from './storage';

/**
 * Сервис для работы с платежами через Payeer
 */
export class PayeerService {
  private static baseUrl = 'https://payeer.com/merchant/';
  
  // ID магазина в системе Payeer
  private static _merchantId = '';
  private static get merchantId() {
    if (!this._merchantId) {
      if (!process.env.PAYEER_MERCHANT_ID) {
        throw new Error('Missing required Payeer API key: PAYEER_MERCHANT_ID');
      }
      this._merchantId = process.env.PAYEER_MERCHANT_ID;
    }
    return this._merchantId;
  }
  
  // Секретный ключ для подписи запросов
  private static _secretKey = '';
  private static get secretKey() {
    if (!this._secretKey) {
      if (!process.env.PAYEER_SECRET_KEY) {
        throw new Error('Missing required Payeer API key: PAYEER_SECRET_KEY');
      }
      this._secretKey = process.env.PAYEER_SECRET_KEY;
    }
    return this._secretKey;
  }
  
  // Время жизни платежа в секундах
  private static paymentExpireTime = 600; // 10 минут
  
  /**
   * Создает данные для формы оплаты через Payeer
   * @param userId ID пользователя
   * @param amount Сумма платежа
   * @returns Данные для формы оплаты
   */
  static async createPayment(userId: number, amount: number): Promise<{
    formData: Record<string, string>;
    formUrl: string;
    paymentId: string;
  }> {
    try {
      // Генерируем уникальный ID платежа
      const orderId = `PO${Date.now()}-${userId}-${Math.floor(Math.random() * 1000)}`;
      
      // Получаем данные пользователя
      const user = await storage.getUser(userId);
      
      if (!user) {
        throw new Error(`User with ID ${userId} not found`);
      }
      
      console.log(`Creating Payeer payment for user ${userId}, amount: ${amount}`);
      
      // Сохраняем информацию о платеже в базе данных
      const paymentId = await storage.createPayeerPayment({
        userId: userId,
        amount: amount.toString(),
        orderId: orderId,
        status: 'pending',
        currency: 'USD'
      });
      
      console.log(`Payment created with ID ${paymentId}`);
      
      // Формируем данные для оплаты
      const formData = {
        m_shop: this.merchantId,
        m_orderid: orderId,
        m_amount: amount.toFixed(2),
        m_curr: 'USD',
        m_desc: Buffer.from(`Пополнение счета для ${user.username}`).toString('base64'),
        m_sign: '', // Подпись будет добавлена ниже
      };
      
      // Создаем подпись
      formData.m_sign = this.generateSign([
        formData.m_shop,
        formData.m_orderid,
        formData.m_amount,
        formData.m_curr,
        formData.m_desc,
      ]);
      
      return {
        formData,
        formUrl: this.baseUrl,
        paymentId: paymentId.toString()
      };
    } catch (error) {
      console.error('Error creating Payeer payment:', error);
      throw error;
    }
  }
  
  /**
   * Проверяет подпись и обрабатывает уведомление от Payeer об успешном платеже
   * @param data Данные уведомления
   * @returns Статус обработки
   */
  static async processNotification(data: any): Promise<{ success: boolean; message: string }> {
    try {
      const {
        m_operation_id,
        m_operation_ps,
        m_operation_date,
        m_operation_pay_date,
        m_shop,
        m_orderid,
        m_amount,
        m_curr,
        m_desc,
        m_status,
        m_sign,
      } = data;
      
      // Проверяем обязательные параметры
      if (!m_operation_id || !m_shop || !m_orderid || !m_amount || !m_curr || !m_status || !m_sign) {
        return { success: false, message: 'Missing required parameters' };
      }
      
      // Проверяем ID магазина
      if (m_shop !== this.merchantId) {
        return { success: false, message: 'Invalid merchant ID' };
      }
      
      // Проверяем подпись
      const signString = [
        m_operation_id,
        m_operation_ps,
        m_operation_date,
        m_operation_pay_date,
        m_shop,
        m_orderid,
        m_amount,
        m_curr,
        m_desc,
        m_status,
      ].join(':');
      
      const calculatedSign = crypto
        .createHash('sha256')
        .update(signString + this.secretKey)
        .digest('base64')
        .toString();
      
      if (calculatedSign !== m_sign) {
        return { success: false, message: 'Invalid signature' };
      }
      
      // Проверяем статус платежа
      if (m_status !== 'success') {
        return { success: false, message: `Payment status is not success: ${m_status}` };
      }
      
      // Находим платеж в базе данных
      const payment = await storage.getPayeerPaymentByOrderId(m_orderid);
      
      if (!payment) {
        return { success: false, message: `Payment with order ID ${m_orderid} not found` };
      }
      
      // Проверяем, не был ли платеж уже обработан
      if (payment.status === 'completed') {
        return { success: true, message: 'Payment already processed' };
      }
      
      // Проверяем сумму платежа
      if (parseFloat(payment.amount) !== parseFloat(m_amount)) {
        return {
          success: false,
          message: `Amount mismatch: expected ${payment.amount}, got ${m_amount}`,
        };
      }
      
      // Обновляем статус платежа в базе данных
      await storage.updatePayeerPayment(payment.id, {
        status: 'completed',
        transactionId: m_operation_id,
        completedAt: new Date(),
      });
      
      // Зачисляем средства пользователю
      await this.processSuccessfulPayment(payment.userId, parseFloat(payment.amount));
      
      return { success: true, message: 'Payment processed successfully' };
    } catch (error) {
      console.error('Error processing Payeer notification:', error);
      return { success: false, message: 'Internal server error' };
    }
  }
  
  /**
   * Генерирует подпись для запроса
   * @param params Параметры для подписи
   * @returns Подпись
   */
  private static generateSign(params: string[]): string {
    const signString = params.join(':');
    return crypto
      .createHash('sha256')
      .update(signString + this.secretKey)
      .digest('base64')
      .toString();
  }
  
  /**
   * Обрабатывает успешный платеж
   * @param userId ID пользователя
   * @param amount Сумма платежа
   */
  private static async processSuccessfulPayment(userId: number, amount: number): Promise<void> {
    try {
      console.log(`Processing successful payment for user ${userId}, amount: ${amount}`);
      
      // Получаем текущий баланс пользователя
      const user = await storage.getUser(userId);
      
      if (!user) {
        throw new Error(`User with ID ${userId} not found`);
      }
      
      // Рассчитываем новый баланс
      const currentBalance = parseFloat(user.balance);
      const newBalance = currentBalance + amount;
      
      // Обновляем баланс пользователя
      await storage.updateUserBalance(userId, newBalance.toString());
      
      console.log(`User balance updated: ${currentBalance} + ${amount} = ${newBalance}`);
    } catch (error) {
      console.error('Error processing successful payment:', error);
      throw error;
    }
  }
  
  /**
   * Получает статус платежа по его ID
   * @param paymentId ID платежа
   * @returns Статус платежа
   */
  static async getPaymentStatus(paymentId: number): Promise<string> {
    try {
      const payment = await storage.getPayeerPayment(paymentId);
      
      if (!payment) {
        throw new Error(`Payment with ID ${paymentId} not found`);
      }
      
      return payment.status;
    } catch (error) {
      console.error('Error getting payment status:', error);
      throw error;
    }
  }
  
  /**
   * Получает все платежи пользователя
   * @param userId ID пользователя
   * @returns Массив платежей
   */
  static async getUserPayments(userId: number): Promise<any[]> {
    try {
      return await storage.getUserPayeerPayments(userId);
    } catch (error) {
      console.error('Error getting user payments:', error);
      throw error;
    }
  }
}