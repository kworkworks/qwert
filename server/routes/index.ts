import { Router } from 'express';
import referralRoutes from './referral';
import cryptoPaymentRoutes from './crypto-payment';
import { payeerPaymentRouter } from './payeer-payment';
import nowpaymentsRoutes from './nowpayments';
import { paymentRouter } from './payment-routes';
import adminRoutes from './admin';
import assetsRoutes from './assets';

// Основной роутер для API
const router = Router();

// Регистрируем маршруты реферальной системы
router.use('/referral', referralRoutes);

// Регистрируем маршруты криптовалютных платежей
router.use('/crypto', cryptoPaymentRoutes);

// Маршруты платежей через Binance Pay удалены

// Регистрируем маршруты платежей через Payeer
router.use('/payeer', payeerPaymentRouter);

// Регистрируем маршруты платежей через NOWPayments
router.use('/nowpayments', nowpaymentsRoutes);

// Регистрируем общие маршруты платежей
router.use('/payments', paymentRouter);

// Регистрируем маршруты для управления активами (валютными парами)
router.use('/assets', assetsRoutes);

// Здесь можно будет добавлять другие группы маршрутов
// например: router.use('/profile', profileRoutes);

// Регистрируем маршруты администратора
router.use('/admin', adminRoutes);

export default router;