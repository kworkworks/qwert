import { Router } from 'express';
import { z } from 'zod';
import { storage } from '../storage';
import { generateRandomCode } from '../utils';
import { promoCodes } from '@shared/schema';

const router = Router();

// Генерация промокода (админ/вип+)
router.post('/generate', async (req, res) => {
  try {
    const schema = z.object({
      userId: z.number().optional(), // Для именного промо
      discount: z.number().min(1).max(100),
      validUntil: z.string().optional(),
      usageLimit: z.number().optional(),
      isPersonal: z.boolean().optional(),
      code: z.string().optional(),
    });
    const validation = schema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: 'Некорректные данные', details: validation.error });
    }
    const { userId, discount, validUntil, usageLimit, isPersonal, code } = validation.data;
    // Проверка на VIP+ и лимит 1 в неделю для именных
    if (isPersonal && userId) {
      const user = await storage.getUser(userId);
      if (!user || user.account_type !== 'vip+') {
        return res.status(403).json({ error: 'Только для пользователей VIP+' });
      }
      // Проверка лимита 1 в неделю
      const history = await storage.getUserPromoHistory(userId);
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const personalPromos = history.filter(h => h.code && h.date > weekAgo && h.isPersonal);
      if (personalPromos.length > 0) {
        return res.status(429).json({ error: 'Можно создавать именной промокод только раз в неделю' });
      }
    }
    // Проверка уникальности кода
    let promoCode = code || generateRandomCode(10);
    if (await storage.getPromoCodeByCode(promoCode)) {
      return res.status(409).json({ error: 'Промокод уже существует' });
    }
    // Сохраняем промокод
    const promo = await storage.createPromoCode({
      code: promoCode,
      discount,
      validUntil: validUntil ? new Date(validUntil) : undefined,
      usageLimit,
      isPersonal,
      userId,
    });
    res.status(201).json({ success: true, code: promoCode, promo });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка генерации промокода' });
  }
});

// Активация промокода
router.post('/activate', async (req, res) => {
  try {
    const schema = z.object({
      userId: z.number(),
      code: z.string(),
    });
    const validation = schema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: 'Некорректные данные', details: validation.error });
    }
    const { userId, code } = validation.data;
    const result = await storage.activatePromoCode({ userId, code });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка активации промокода' });
  }
});

// История промокодов пользователя
router.get('/history/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const history = await storage.getUserPromoHistory(userId);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения истории промокодов' });
  }
});

export default router; 