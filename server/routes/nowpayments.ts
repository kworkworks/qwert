import express, { Request } from 'express';
import { NOWPaymentsService } from '../nowpayments-service';
import { z } from 'zod';
import { AuthService } from '../auth-service';
import { storage } from '../storage';

// Расширяем тип Request для поддержки пользовательских данных в middleware
interface AuthRequest extends Request {
  user?: {
    id: number;
    publicId: string;
  };
}

const router = express.Router();

// Добавляем middleware проверки аутентификации для защищенных маршрутов
const authMiddleware = AuthService.createAuthMiddleware();

// Схема валидации для создания платежа
const createPaymentSchema = z.object({
  amount: z.number().min(10), // Минимальная сумма пополнения 10$
  currency: z.string().optional(), // Опциональная валюта, по умолчанию BTC
});

/**
 * Получение списка поддерживаемых криптовалют
 */
router.get('/currencies', async (req, res) => {
  try {
    const currencies = await NOWPaymentsService.getAvailableCurrencies();
    if (!currencies) {
      return res.status(500).json({ error: 'Не удалось получить список криптовалют' });
    }
    
    return res.json({ currencies });
  } catch (error) {
    console.error('Ошибка при получении списка валют:', error);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

/**
 * Получение списка популярных криптовалют с минимальными суммами
 */
router.get('/popular-cryptocurrencies', async (req, res) => {
  try {
    // Используем только наш встроенный список для стабильности
    const popularCurrencies = NOWPaymentsService.getPopularCryptocurrencies();
    return res.json(popularCurrencies);
    
    // API не используется для получения минимальных сумм, чтобы избежать ошибок
    // const currencies = await NOWPaymentsService.getMinAmounts();
    // if (!currencies) {
    //   const popularCurrencies = NOWPaymentsService.getPopularCryptocurrencies();
    //   return res.json(popularCurrencies);
    // }
    // return res.json(currencies);
  } catch (error) {
    console.error('Ошибка при получении популярных криптовалют:', error);
    // В случае ошибки тоже возвращаем популярные криптовалюты из встроенного списка
    const popularCurrencies = NOWPaymentsService.getPopularCryptocurrencies();
    return res.json(popularCurrencies);
  }
});

/**
 * Создание нового платежа 
 */
router.post('/create', authMiddleware, async (req: AuthRequest, res) => {
  try {
    // Проверяем авторизацию
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: 'Необходима авторизация' });
    }
    
    const userId = req.user.id;
    
    // Валидация данных
    const validationResult = createPaymentSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ 
        error: 'Неверные данные',
        details: validationResult.error.errors 
      });
    }
    
    const { amount, currency = 'BTC' } = validationResult.data;
    
    // Создаем платеж
    const payment = await NOWPaymentsService.createPayment(userId, amount, currency);
    
    if (!payment) {
      return res.status(500).json({ error: 'Не удалось создать платеж' });
    }
    
    return res.json(payment);
  } catch (error) {
    console.error('Ошибка при создании платежа:', error);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

/**
 * Получение статуса платежа
 */
router.get('/status/:paymentId', authMiddleware, async (req: AuthRequest, res) => {
  try {
    // Проверяем авторизацию
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: 'Необходима авторизация' });
    }
    
    const { paymentId } = req.params;
    
    if (!paymentId) {
      return res.status(400).json({ error: 'Не указан ID платежа' });
    }
    
    const status = await NOWPaymentsService.getPaymentStatus(paymentId);
    
    if (status === null) {
      return res.status(404).json({ error: 'Платеж не найден' });
    }
    
    return res.json({ status });
  } catch (error) {
    console.error('Ошибка при получении статуса платежа:', error);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

/**
 * Получение истории платежей пользователя
 */
router.get('/history', authMiddleware, async (req: AuthRequest, res) => {
  try {
    // Получаем ID пользователя из объекта запроса (добавлен middleware)
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ error: 'Необходима авторизация' });
    }
    
    const payments = await NOWPaymentsService.getUserPayments(userId);
    
    return res.json(payments);
  } catch (error) {
    console.error('Ошибка при получении истории платежей:', error);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

/**
 * Обработка вебхука от NOWPayments
 */
router.post('/webhook', async (req, res) => {
  try {
    const signature = req.headers['x-nowpayments-sig'] as string;
    
    if (!signature) {
      return res.status(400).json({ error: 'Отсутствует подпись запроса' });
    }
    
    const success = await NOWPaymentsService.processWebhook(req.body, signature);
    
    if (!success) {
      return res.status(400).json({ error: 'Не удалось обработать вебхук' });
    }
    
    return res.status(200).json({ status: 'ok' });
  } catch (error) {
    console.error('Ошибка при обработке вебхука:', error);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

/**
 * Обновление данных пользователя после пополнения
 */
router.post('/refresh-user-data', authMiddleware, async (req: AuthRequest, res) => {
  try {
    // Проверяем авторизацию
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: 'Необходима авторизация' });
    }
    
    const userId = req.user.id;
    
    // Получаем обновленные данные пользователя
    const user = await storage.getUser(userId);
    
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    // Возвращаем обновленные данные
    res.json({
      success: true,
      user: {
        id: user.id,
        publicId: user.public_id,
        username: user.username,
        email: user.email,
        realBalance: typeof user.real_balance === 'string' ? parseFloat(user.real_balance) : user.real_balance,
        safeBalance: typeof user.safe_balance === 'string' ? parseFloat(user.safe_balance) : user.safe_balance,
        currentAccountType: user.account_type || 'real'
      }
    });
  } catch (error) {
    console.error('Error refreshing user data:', error);
    res.status(500).json({ error: 'Ошибка при обновлении данных пользователя' });
  }
});

export default router;