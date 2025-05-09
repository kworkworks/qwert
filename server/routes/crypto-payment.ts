import { Router, Request } from 'express';
import { CryptoPaymentService, CryptoCurrency } from '../crypto-payment-service';
import { AuthService } from '../auth-service';
import { db } from '../db';
import * as schema from '@shared/schema';

// Расширяем тип Request для поддержки пользовательских данных в middleware
interface AuthRequest extends Request {
  user?: {
    userId: number;
    publicId: string;
    type: string;
  };
}

const router = Router();

// Получить поддерживаемые криптовалюты
router.get('/supported-currencies', async (req, res) => {
  try {
    const currencies = Object.values(CryptoCurrency);
    
    const currencyDetails = currencies.map(currency => {
      let icon = '';
      let name = '';
      
      switch (currency) {
        case CryptoCurrency.BTC:
          icon = 'bitcoin';
          name = 'Bitcoin';
          break;
        case CryptoCurrency.ETH:
          icon = 'ethereum';
          name = 'Ethereum';
          break;
        case CryptoCurrency.USDT_ERC20:
          icon = 'tether';
          name = 'Tether (ERC20)';
          break;
        case CryptoCurrency.USDT_TRC20:
          icon = 'tether';
          name = 'Tether (TRC20)';
          break;
        case CryptoCurrency.USDT_BEP20:
          icon = 'tether';
          name = 'Tether (BEP20)';
          break;
        case CryptoCurrency.USDT_SOL:
          icon = 'tether';
          name = 'Tether (SOL)';
          break;
        case CryptoCurrency.USDT_TON:
          icon = 'tether';
          name = 'Tether (TON)';
          break;
        case CryptoCurrency.XRP:
          icon = 'ripple';
          name = 'Ripple (XRP)';
          break;
        case CryptoCurrency.LTC:
          icon = 'litecoin';
          name = 'Litecoin';
          break;
        case CryptoCurrency.SOL:
          icon = 'solana';
          name = 'Solana';
          break;
        case CryptoCurrency.TON:
          icon = 'ton';
          name = 'TON';
          break;
        case CryptoCurrency.DOGE:
          icon = 'dogecoin';
          name = 'Dogecoin';
          break;
      }
      
      return {
        currency,
        name,
        icon
      };
    });
    
    res.json({
      success: true,
      currencies: currencyDetails
    });
  } catch (error) {
    console.error('Error fetching supported currencies:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch supported currencies'
    });
  }
});

// Получить существующий адрес пользователя
router.get('/user-address', AuthService.createAuthMiddleware(), async (req: AuthRequest, res) => {
  try {
    const currency = req.query.currency as string;
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }
    
    // Проверяем валидность валюты
    if (!currency || !Object.values(CryptoCurrency).includes(currency as CryptoCurrency)) {
      return res.status(400).json({
        success: false,
        error: 'Valid currency required'
      });
    }
    
    const cryptoCurrency = currency as CryptoCurrency;
    
    // Найти существующий адрес пользователя для данной валюты
    const existingAddress = await db.query.cryptoDepositAddresses.findFirst({
      where: (addresses, { and, eq }) => and(
        eq(addresses.userId, userId),
        eq(addresses.currency, cryptoCurrency)
      )
    });
    
    if (!existingAddress) {
      return res.json({
        success: true,
        exists: false
      });
    }
    
    res.json({
      success: true,
      exists: true,
      address: existingAddress.address,
      addressId: existingAddress.id,
      currency: existingAddress.currency
    });
  } catch (error) {
    console.error('Error getting user address:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve deposit address'
    });
  }
});

// Сгенерировать адрес для депозита
router.post('/generate-address', AuthService.createAuthMiddleware(), async (req: AuthRequest, res) => {
  try {
    const { currency } = req.body;
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }
    
    // Проверяем валидность валюты
    if (!currency || !Object.values(CryptoCurrency).includes(currency as CryptoCurrency)) {
      return res.status(400).json({
        success: false,
        error: 'Valid currency required'
      });
    }
    
    const cryptoCurrency = currency as CryptoCurrency;
    
    // Проверяем, есть ли уже адрес с такой валютой для этого пользователя
    const existingAddress = await db.query.cryptoDepositAddresses.findFirst({
      where: (addresses, { and, eq }) => and(
        eq(addresses.userId, userId),
        eq(addresses.currency, cryptoCurrency)
      )
    });
    
    // Если адрес уже существует, возвращаем его
    if (existingAddress) {
      return res.json({
        success: true,
        address: existingAddress.address,
        currency: existingAddress.currency,
        addressId: existingAddress.id,
        isExisting: true
      });
    }
    
    // Генерируем новый адрес
    const depositAddress = await CryptoPaymentService.generateDepositAddress(
      userId,
      currency as CryptoCurrency
    );
    
    if (!depositAddress) {
      return res.status(500).json({
        success: false,
        error: 'Failed to generate deposit address'
      });
    }
    
    res.json({
      success: true,
      address: depositAddress.address,
      currency: depositAddress.currency,
      addressId: depositAddress.id,
      isExisting: false
    });
  } catch (error) {
    console.error('Error generating deposit address:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate deposit address'
    });
  }
});

// Получить все транзакции пользователя
router.get('/transactions', AuthService.createAuthMiddleware(), async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }
    
    const transactions = await CryptoPaymentService.getUserTransactions(userId);
    
    res.json({
      success: true,
      transactions
    });
  } catch (error) {
    console.error('Error fetching user transactions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch transactions'
    });
  }
});

// Webhook для получения и обработки реальных платежей от криптовалютного шлюза
router.post('/payment-webhook', async (req, res) => {
  try {
    // Проверка подписи запроса (в реальной системе)
    // Здесь должна быть проверка авторизации запроса от криптовалютного шлюза
    
    const { address, amount, txHash, confirmations, status } = req.body;
    
    if (!address || !amount || !txHash || !status) {
      return res.status(400).json({
        success: false,
        error: 'Required parameters missing'
      });
    }
    
    // Находим адрес в нашей системе
    const depositAddress = await db.query.cryptoDepositAddresses.findFirst({
      where: (addresses, { eq }) => eq(addresses.address, address)
    });
    
    if (!depositAddress) {
      return res.status(404).json({
        success: false,
        error: 'Deposit address not found'
      });
    }
    
    // Проверяем, существует ли уже такая транзакция
    const existingTransaction = await db.query.cryptoTransactions.findFirst({
      where: (transactions, { eq }) => eq(transactions.txHash, txHash)
    });
    
    if (existingTransaction) {
      // Если транзакция уже существует, обновляем её статус
      await CryptoPaymentService.processTransactionUpdate(txHash, confirmations, status as 'pending' | 'completed' | 'failed');
      
      res.json({
        success: true,
        message: 'Transaction status updated'
      });
    } else {
      // Создаем новую транзакцию
      const transaction = await CryptoPaymentService.createRealTransaction(
        depositAddress.id,
        amount,
        txHash
      );
      
      if (!transaction) {
        return res.status(500).json({
          success: false,
          error: 'Failed to create transaction'
        });
      }
      
      // Если есть подтверждения, обновляем статус
      if (confirmations > 0) {
        await CryptoPaymentService.processTransactionUpdate(txHash, confirmations, status as 'pending' | 'completed' | 'failed');
      }
      
      res.json({
        success: true,
        message: 'Transaction created successfully'
      });
    }
  } catch (error) {
    console.error('Error processing payment webhook:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process payment webhook'
    });
  }
});

// Обновление статуса транзакции вручную (для тестирования)
router.post('/process-transaction', AuthService.createAuthMiddleware(), async (req: AuthRequest, res) => {
  try {
    const { txHash, confirmations, status } = req.body;
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }
    
    if (!txHash || !status) {
      return res.status(400).json({
        success: false,
        error: 'txHash and status are required'
      });
    }
    
    // Проверяем, принадлежит ли транзакция данному пользователю
    const transaction = await db.query.cryptoTransactions.findFirst({
      where: (transactions, { eq }) => eq(transactions.txHash, txHash)
    });
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found'
      });
    }
    
    if (transaction.userId !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Transaction does not belong to this user'
      });
    }
    
    await CryptoPaymentService.processTransactionUpdate(
      txHash, 
      confirmations || 3, 
      status as 'pending' | 'completed' | 'failed'
    );
    
    res.json({
      success: true,
      message: 'Transaction updated successfully'
    });
  } catch (error) {
    console.error('Error processing transaction update:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update transaction'
    });
  }
});

// Webhook для обработки внешних уведомлений о транзакциях (API интеграция с криптовалютным шлюзом)
router.post('/webhook', async (req, res) => {
  try {
    const { txHash, confirmations, status, address, amount, currency } = req.body;
    
    if (!txHash) {
      return res.status(400).json({
        success: false,
        error: 'Transaction hash is required'
      });
    }
    
    // Секретный ключ для верификации запроса 
    // В реальной системе должна быть проверка подписи или секретного ключа
    const apiKey = req.headers['x-api-key'];
    
    if (!process.env.CRYPTO_GATEWAY_API_KEY || apiKey !== process.env.CRYPTO_GATEWAY_API_KEY) {
      console.warn('Unauthorized webhook attempt with key:', apiKey);
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }
    
    console.log(`Processing webhook for transaction: ${txHash}, status: ${status}, confirmations: ${confirmations}`);
    
    // Проверяем, есть ли уже эта транзакция в нашей системе
    const existingTransaction = await db.query.cryptoTransactions.findFirst({
      where: (transactions, { eq }) => eq(transactions.txHash, txHash)
    });
    
    if (existingTransaction) {
      // Если транзакция уже существует, обновляем её статус
      await CryptoPaymentService.processTransactionUpdate(
        txHash, 
        confirmations || existingTransaction.confirmations, 
        status || existingTransaction.status as 'pending' | 'completed' | 'failed'
      );
      
      console.log(`Updated existing transaction ${txHash} status to ${status}`);
    } else if (address && amount && currency) {
      // Если это новая транзакция, ищем адрес в системе
      const depositAddress = await db.query.cryptoDepositAddresses.findFirst({
        where: (addresses, { eq }) => eq(addresses.address, address)
      });
      
      if (!depositAddress) {
        console.warn(`Received webhook for unknown address: ${address}`);
        return res.status(404).json({
          success: false,
          error: 'Address not found in the system'
        });
      }
      
      // Создаем новую транзакцию
      const transaction = await CryptoPaymentService.createRealTransaction(
        depositAddress.id,
        amount,
        txHash
      );
      
      if (!transaction) {
        console.error(`Failed to create transaction for ${txHash}`);
        return res.status(500).json({
          success: false,
          error: 'Failed to create transaction'
        });
      }
      
      // Если есть статус и подтверждения, обновляем
      if (status && confirmations) {
        await CryptoPaymentService.processTransactionUpdate(
          txHash, 
          confirmations, 
          status as 'pending' | 'completed' | 'failed'
        );
      }
      
      console.log(`Created and processed new transaction ${txHash} for address ${address}`);
    } else {
      return res.status(400).json({
        success: false,
        error: 'For new transactions, address, amount and currency are required'
      });
    }
    
    res.json({
      success: true,
      message: 'Webhook processed successfully'
    });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process webhook'
    });
  }
});

export default router;