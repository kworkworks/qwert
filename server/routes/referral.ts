import { Router } from 'express';
import { z } from 'zod';
import { storage } from '../storage';
import { generateRandomCode } from '../utils';
import { insertReferralCodeSchema } from '@shared/schema';

const router = Router();

/**
 * Получение статистики реферальной программы пользователя
 */
router.get('/stats/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    if (isNaN(userId)) {
      return res.status(400).json({ error: 'Некорректный ID пользователя' });
    }

    // Получаем статистику пользователя
    const stats = await storage.getReferralStatistics(userId);
    if (!stats) {
      return res.status(404).json({ error: 'Статистика не найдена' });
    }

    // Получаем список рефералов пользователя
    const referrals = await storage.getReferrals(userId);

    // Получаем список вознаграждений пользователя
    const rewards = await storage.getReferralRewards(userId);

    res.json({
      stats,
      referrals,
      rewards
    });
  } catch (error) {
    console.error('Error in referral stats:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

/**
 * Получение списка реферальных кодов пользователя
 */
router.get('/codes/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    if (isNaN(userId)) {
      return res.status(400).json({ error: 'Некорректный ID пользователя' });
    }

    const codes = await storage.getUserReferralCodes(userId);
    res.json(codes);
  } catch (error) {
    console.error('Error in get referral codes:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

/**
 * Создание нового реферального кода
 */
router.post('/code', async (req, res) => {
  try {
    // Валидация входных данных
    const schema = z.object({
      userId: z.number(),
      code: z.string().optional()
    });

    const validationResult = schema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ error: 'Некорректные данные', details: validationResult.error });
    }

    const { userId, code: customCode } = validationResult.data;

    // Проверяем существование пользователя
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    // Если задан пользовательский код, проверяем его уникальность
    if (customCode) {
      const existingCode = await storage.getReferralCodeByCode(customCode);
      if (existingCode) {
        return res.status(400).json({ error: 'Код уже используется, выберите другой' });
      }
    }

    // Генерируем код, если не задан
    const code = customCode || generateRandomCode(8);

    // Создаем реферальный код
    const referralCode = await storage.createReferralCode({
      userId,
      code,
      type: 'standard'
    });

    res.status(201).json(referralCode);
  } catch (error) {
    console.error('Error in create referral code:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

/**
 * Получение списка вознаграждений пользователя
 */
router.get('/rewards/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    if (isNaN(userId)) {
      return res.status(400).json({ error: 'Некорректный ID пользователя' });
    }

    const rewards = await storage.getReferralRewards(userId);
    res.json(rewards);
  } catch (error) {
    console.error('Error in get referral rewards:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

/**
 * Отслеживание клика по реферальной ссылке
 */
router.post('/track-click', async (req, res) => {
  try {
    // Валидация входных данных
    const schema = z.object({
      code: z.string()
    });

    const validationResult = schema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ error: 'Некорректные данные', details: validationResult.error });
    }

    const { code } = validationResult.data;

    // Ищем реферальный код
    const referralCode = await storage.getReferralCodeByCode(code);
    if (!referralCode) {
      return res.status(404).json({ error: 'Реферальный код не найден' });
    }

    // Обновляем количество кликов
    const updatedCode = await storage.updateReferralCodeClicks(referralCode.id);
    
    res.json({ success: true, code: updatedCode });
  } catch (error) {
    console.error('Error in track referral click:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

/**
 * Регистрация нового реферала
 */
router.post('/register', async (req, res) => {
  try {
    // Валидация входных данных
    const schema = z.object({
      referralId: z.number(), // ID нового пользователя
      referralCode: z.string() // Реферальный код
    });

    const validationResult = schema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ error: 'Некорректные данные', details: validationResult.error });
    }

    const { referralId, referralCode } = validationResult.data;

    // Ищем реферальный код
    const codeData = await storage.getReferralCodeByCode(referralCode);
    if (!codeData) {
      return res.status(404).json({ error: 'Реферальный код не найден' });
    }

    // Проверяем, что реферер и реферал - разные пользователи
    if (codeData.userId === referralId) {
      return res.status(400).json({ error: 'Нельзя использовать свой собственный реферальный код' });
    }

    // Создаем связь реферала
    const referral = await storage.createReferral({
      referrerId: codeData.userId,
      referralId,
      referralCodeId: codeData.id
    });

    // Создаем начальное вознаграждение за регистрацию (например, 5 USD)
    const registrationReward = await storage.createReferralReward({
      referrerId: codeData.userId,
      referralId,
      amount: '5.00',
      type: 'registration',
      sourceId: null
    });

    res.status(201).json({
      success: true,
      referral,
      reward: registrationReward
    });
  } catch (error) {
    console.error('Error in register referral:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

export default router;