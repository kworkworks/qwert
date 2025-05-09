import { Router, Request, Response } from 'express';
import { PayeerService } from '../payeer-service';
import { ZodError } from 'zod';
import { formatZodError } from '../utils';

// Создаем экземпляр маршрутизатора
export const payeerPaymentRouter = Router();

// Маршрут для создания платежа
payeerPaymentRouter.post('/create', async (req: Request, res: Response) => {
  try {
    // Проверяем, аутентифицирован ли пользователь
    if (!req.isAuthenticated()) {
      return res.status(401).json({
        success: false,
        message: 'Пользователь не авторизован',
      });
    }

    // Получаем данные из запроса
    const { amount, userId } = req.body;

    // Проверяем наличие необходимых полей
    if (!amount || !userId) {
      return res.status(400).json({
        success: false,
        message: 'Отсутствуют обязательные параметры: amount, userId',
      });
    }

    // Проверяем, что userId соответствует текущему пользователю
    if (userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Доступ запрещен',
      });
    }

    // Проверяем корректность суммы
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Некорректная сумма платежа',
      });
    }

    // Создаем платеж через сервис Payeer
    const paymentData = await PayeerService.createPayment(userId, parsedAmount);

    // Возвращаем данные для создания формы
    return res.status(200).json({
      success: true,
      message: 'Платеж успешно создан',
      formData: paymentData.formData,
      formUrl: paymentData.formUrl,
      paymentId: paymentData.paymentId,
    });
  } catch (error) {
    console.error('Ошибка при создании платежа Payeer:', error);

    // Обработка ошибок валидации Zod
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Ошибка валидации данных',
        errors: formatZodError(error),
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Произошла ошибка при создании платежа',
      error: (error as Error).message,
    });
  }
});

// Маршрут для обработки уведомлений от Payeer
payeerPaymentRouter.post('/notification', async (req: Request, res: Response) => {
  try {
    // Обрабатываем уведомление через сервис Payeer
    const result = await PayeerService.processNotification(req.body);

    if (result.success) {
      return res.status(200).send('OK');
    } else {
      return res.status(400).json({
        success: false,
        message: result.message,
      });
    }
  } catch (error) {
    console.error('Ошибка при обработке уведомления Payeer:', error);
    return res.status(500).json({
      success: false,
      message: 'Произошла ошибка при обработке уведомления',
      error: (error as Error).message,
    });
  }
});

// Маршрут для проверки статуса платежа
payeerPaymentRouter.get('/status/:paymentId', async (req: Request, res: Response) => {
  try {
    // Проверяем, аутентифицирован ли пользователь
    if (!req.isAuthenticated()) {
      return res.status(401).json({
        success: false,
        message: 'Пользователь не авторизован',
      });
    }

    const { paymentId } = req.params;

    if (!paymentId) {
      return res.status(400).json({
        success: false,
        message: 'Отсутствует ID платежа',
      });
    }

    // Проверяем статус платежа
    const status = await PayeerService.getPaymentStatus(parseInt(paymentId));

    return res.status(200).json({
      success: true,
      status,
    });
  } catch (error) {
    console.error('Ошибка при проверке статуса платежа Payeer:', error);
    return res.status(500).json({
      success: false,
      message: 'Произошла ошибка при проверке статуса платежа',
      error: (error as Error).message,
    });
  }
});

// Маршрут для получения истории платежей пользователя
payeerPaymentRouter.get('/history', async (req: Request, res: Response) => {
  try {
    // Проверяем, аутентифицирован ли пользователь
    if (!req.isAuthenticated()) {
      return res.status(401).json({
        success: false,
        message: 'Пользователь не авторизован',
      });
    }

    const userId = req.user.id;

    // Получаем историю платежей
    const payments = await PayeerService.getUserPayments(userId);

    return res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    console.error('Ошибка при получении истории платежей Payeer:', error);
    return res.status(500).json({
      success: false,
      message: 'Произошла ошибка при получении истории платежей',
      error: (error as Error).message,
    });
  }
});

// Маршрут для обработки успешного платежа (редирект от Payeer после успешной оплаты)
payeerPaymentRouter.get('/success', (req: Request, res: Response) => {
  // Здесь мы просто отображаем страницу успешной оплаты
  // Фактическая обработка платежа происходит через уведомление от Payeer
  res.send(`
    <html>
      <head>
        <title>Платеж успешно обработан</title>
        <meta http-equiv="refresh" content="3;url=/" />
        <style>
          body {
            font-family: Arial, sans-serif;
            background-color: #f0f0f0;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
          }
          .container {
            background-color: white;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
            text-align: center;
            max-width: 400px;
          }
          .success {
            color: #36DE9A;
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 15px;
          }
          .message {
            margin-bottom: 20px;
          }
          .redirect {
            color: #666;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="success">Платеж успешно обработан!</div>
          <div class="message">Ваш платеж был успешно обработан. Средства будут зачислены на ваш счет.</div>
          <div class="redirect">Вы будете перенаправлены на главную страницу через 3 секунды...</div>
        </div>
      </body>
    </html>
  `);
});

// Маршрут для обработки неудачного платежа (редирект от Payeer после неудачной оплаты)
payeerPaymentRouter.get('/fail', (req: Request, res: Response) => {
  // Здесь мы просто отображаем страницу неудачной оплаты
  res.send(`
    <html>
      <head>
        <title>Ошибка платежа</title>
        <meta http-equiv="refresh" content="5;url=/" />
        <style>
          body {
            font-family: Arial, sans-serif;
            background-color: #f0f0f0;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
          }
          .container {
            background-color: white;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
            text-align: center;
            max-width: 400px;
          }
          .error {
            color: #FF5C5C;
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 15px;
          }
          .message {
            margin-bottom: 20px;
          }
          .redirect {
            color: #666;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="error">Ошибка при обработке платежа</div>
          <div class="message">К сожалению, произошла ошибка при обработке вашего платежа. Пожалуйста, попробуйте ещё раз или выберите другой способ оплаты.</div>
          <div class="redirect">Вы будете перенаправлены на главную страницу через 5 секунд...</div>
        </div>
      </body>
    </html>
  `);
});