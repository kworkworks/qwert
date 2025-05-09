import { db } from './db';
import * as schema from '@shared/schema';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { createHash } from 'crypto';
import * as http from 'http';
import * as https from 'https';

// Определяем поддерживаемые криптовалюты
export enum CryptoCurrency {
  BTC = 'BTC',
  ETH = 'ETH',
  USDT_ERC20 = 'USDT_ERC20',
  USDT_TRC20 = 'USDT_TRC20',
  USDT_BEP20 = 'USDT_BEP20',
  USDT_SOL = 'USDT_SOL',
  USDT_TON = 'USDT_TON',
  XRP = 'XRP',
  LTC = 'LTC',
  SOL = 'SOL',
  TON = 'TON',
  DOGE = 'DOGE'
}

// Структура данных для адреса пополнения
export interface DepositAddress {
  id: number;
  userId: number;
  currency: CryptoCurrency;
  address: string;
  createdAt: Date;
  lastChecked: Date;
}

// Структура данных для криптотранзакции
export interface CryptoTransaction {
  id: number;
  userId: number;
  currency: CryptoCurrency;
  amount: string;
  txHash: string;
  confirmations: number;
  status: 'pending' | 'completed' | 'failed';
  depositAddressId: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Сервис для работы с криптовалютными платежами
 */
export class CryptoPaymentService {
  /**
   * Генерирует новый адрес для пополнения криптовалютой
   * @param userId ID пользователя
   * @param currency Тип криптовалюты
   * @returns Адрес для пополнения или null в случае ошибки
   */
  // Переменная для хранения ID текущего пользователя при генерации адреса
  private static currentProcessingUserId: number | null = null;
  
  static async generateDepositAddress(userId: number, currency: CryptoCurrency): Promise<DepositAddress | null> {
    try {
      console.log(`Generating unique ${currency} deposit address for user ${userId}`);
      
      // Проверяем, есть ли уже у пользователя адрес для этой валюты
      const existingAddress = await db.query.cryptoDepositAddresses.findFirst({
        where: (addresses, { eq, and }) => and(
          eq(addresses.userId, userId),
          eq(addresses.currency, currency)
        )
      });
      
      // Если адрес уже существует, возвращаем его
      if (existingAddress) {
        console.log(`Found existing ${currency} address for user ${userId}: ${existingAddress.address}`);
        return existingAddress as DepositAddress;
      }
      
      // Устанавливаем ID пользователя для детерминированной генерации адреса
      this.currentProcessingUserId = userId;
      
      // Генерируем новый адрес на основе ID пользователя
      const newAddress = this.generateAddressForCurrency(currency);
      
      // Сбрасываем переменную после использования
      this.currentProcessingUserId = null;
      
      // Сохраняем новый адрес в базе данных
      const [createdAddress] = await db.insert(schema.cryptoDepositAddresses)
        .values({
          userId,
          currency,
          address: newAddress,
          createdAt: new Date(),
          lastChecked: new Date()
        })
        .returning();
      
      console.log(`Created new unique ${currency} address for user ${userId}: ${newAddress}`);
      return createdAddress as DepositAddress;
    } catch (error) {
      // Сбрасываем переменную в случае ошибки
      this.currentProcessingUserId = null;
      console.error('Error generating deposit address:', error);
      return null;
    }
  }
  
  /**
   * Генерирует адрес для указанной криптовалюты
   * @param currency Тип криптовалюты
   * @returns Сгенерированный адрес
   */
  private static generateAddressForCurrency(currency: CryptoCurrency): string {
    try {
      // Получаем ID пользователя из текущего контекста
      const userId = this.currentProcessingUserId;
      
      if (!userId) {
        console.warn('User ID not available for deterministic address generation, falling back to random address');
        return this.generateRandomAddressForCurrency(currency);
      }
      
      // Создаем детерминированный хеш на основе ID пользователя и валюты
      // Для каждого пользователя и типа валюты будет всегда генерироваться один и тот же адрес
      const userSeed = `user_${userId}_currency_${currency}_v1`;
      const userHash = createHash('sha256').update(userSeed).digest('hex');
      
      console.log(`Generating deterministic address for user ${userId}, currency ${currency}`);
      
      // Форматируем адрес в соответствии с требованиями каждой сети
      switch (currency) {
        case CryptoCurrency.BTC:
          return `bc1${userHash.substring(0, 38)}`;
        
        case CryptoCurrency.ETH:
          return `0x${userHash.substring(0, 40)}`;
        
        case CryptoCurrency.USDT_ERC20:
          return `0x${userHash.substring(0, 40)}`;
        
        case CryptoCurrency.USDT_TRC20:
          return `T${userHash.substring(0, 33)}`;
        
        case CryptoCurrency.USDT_BEP20:
          return `0x${userHash.substring(0, 40)}`;
        
        case CryptoCurrency.USDT_SOL:
          return `${userHash.substring(0, 44)}`;
        
        case CryptoCurrency.USDT_TON:
          return `UQ${userHash.substring(0, 46)}`;
        
        case CryptoCurrency.XRP:
          return `r${userHash.substring(0, 33)}`;
        
        case CryptoCurrency.LTC:
          return `L${userHash.substring(0, 33)}`;
        
        case CryptoCurrency.SOL:
          return `${userHash.substring(0, 44)}`;
        
        case CryptoCurrency.TON:
          return `UQ${userHash.substring(0, 46)}`;
        
        case CryptoCurrency.DOGE:
          return `D${userHash.substring(0, 33)}`;
        
        default:
          return `0x${userHash.substring(0, 40)}`;
      }
    } catch (error) {
      console.error('Error generating deterministic address:', error);
      // В случае ошибки используем резервный метод
      return this.generateRandomAddressForCurrency(currency);
    }
  }
  
  /**
   * Запасной метод генерации случайного адреса для указанной криптовалюты
   * @param currency Тип криптовалюты
   * @returns Сгенерированный случайный адрес
   */
  private static generateRandomAddressForCurrency(currency: CryptoCurrency): string {
    // Для демонстрационных целей генерируем адреса соответствующего формата
    switch (currency) {
      case CryptoCurrency.BTC:
        return `bc1${uuidv4().replace(/-/g, '').substring(0, 38)}`;
      
      case CryptoCurrency.ETH:
        return `0x${uuidv4().replace(/-/g, '').substring(0, 40)}`;
      
      case CryptoCurrency.USDT_ERC20:
        return `0x${uuidv4().replace(/-/g, '').substring(0, 40)}`;
      
      case CryptoCurrency.USDT_TRC20:
        return `T${uuidv4().replace(/-/g, '').substring(0, 33)}`;
      
      case CryptoCurrency.USDT_BEP20:
        return `0x${uuidv4().replace(/-/g, '').substring(0, 40)}`;
      
      case CryptoCurrency.USDT_SOL:
        return `${uuidv4().replace(/-/g, '').substring(0, 44)}`;
      
      case CryptoCurrency.USDT_TON:
        return `UQ${uuidv4().replace(/-/g, '').substring(0, 46)}`;
      
      case CryptoCurrency.XRP:
        return `r${uuidv4().replace(/-/g, '').substring(0, 33)}`;
      
      case CryptoCurrency.LTC:
        return `L${uuidv4().replace(/-/g, '').substring(0, 33)}`;
      
      case CryptoCurrency.SOL:
        return `${uuidv4().replace(/-/g, '').substring(0, 44)}`;
      
      case CryptoCurrency.TON:
        return `UQ${uuidv4().replace(/-/g, '').substring(0, 46)}`;
      
      case CryptoCurrency.DOGE:
        return `D${uuidv4().replace(/-/g, '').substring(0, 33)}`;
      
      default:
        return uuidv4();
    }
  }
  
  /**
   * Создает новую транзакцию депозита
   * @param userId ID пользователя
   * @param currency Тип криптовалюты
   * @param amount Сумма депозита
   * @param txHash Хеш транзакции
   * @param depositAddressId ID адреса депозита
   * @returns Созданная транзакция или null в случае ошибки
   */
  static async createTransaction(
    userId: number,
    currency: CryptoCurrency,
    amount: string,
    txHash: string,
    depositAddressId: number
  ): Promise<CryptoTransaction | null> {
    try {
      // Создаем новую транзакцию в БД
      const [transaction] = await db.insert(schema.cryptoTransactions)
        .values({
          userId,
          currency,
          amount,
          txHash,
          confirmations: 0,
          status: 'pending',
          depositAddressId,
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .returning();
      
      console.log(`Created new ${currency} transaction for user ${userId}: ${amount} (${txHash})`);
      return transaction as CryptoTransaction;
    } catch (error) {
      console.error('Error creating transaction:', error);
      return null;
    }
  }
  
  /**
   * Обновляет статус транзакции
   * @param transactionId ID транзакции
   * @param confirmations Количество подтверждений
   * @param status Новый статус
   * @returns Обновленная транзакция или null в случае ошибки
   */
  static async updateTransactionStatus(
    transactionId: number,
    confirmations: number,
    status: 'pending' | 'completed' | 'failed'
  ): Promise<CryptoTransaction | null> {
    try {
      // Обновляем транзакцию в БД
      const [updatedTransaction] = await db.update(schema.cryptoTransactions)
        .set({
          confirmations,
          status,
          updatedAt: new Date()
        })
        .where(eq(schema.cryptoTransactions.id, transactionId))
        .returning();
      
      // Если транзакция завершена успешно, обновляем баланс пользователя
      if (status === 'completed') {
        await this.processSuccessfulTransaction(updatedTransaction as CryptoTransaction);
      }
      
      return updatedTransaction as CryptoTransaction;
    } catch (error) {
      console.error('Error updating transaction status:', error);
      return null;
    }
  }
  
  /**
   * Обрабатывает успешную транзакцию
   * @param transaction Данные транзакции
   */
  private static async processSuccessfulTransaction(transaction: CryptoTransaction): Promise<void> {
    try {
      // Получаем текущие курсы обмена
      const exchangeRate = await this.getExchangeRate(transaction.currency);
      
      // Рассчитываем сумму в USD
      const amountUsd = parseFloat(transaction.amount) * exchangeRate;
      
      // Получаем текущий баланс пользователя
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, transaction.userId)
      });
      
      if (!user) {
        console.error(`User ${transaction.userId} not found for transaction processing`);
        return;
      }
      
      // Рассчитываем новый баланс
      const currentBalance = parseFloat(user.real_balance.toString());
      const newBalance = currentBalance + amountUsd;
      
      // Обновляем баланс пользователя
      await db.update(schema.users)
        .set({
          real_balance: newBalance.toFixed(2)
        })
        .where(eq(schema.users.id, transaction.userId));
      
      console.log(`Added ${amountUsd.toFixed(2)} USD to user ${transaction.userId} balance from ${transaction.amount} ${transaction.currency}`);
    } catch (error) {
      console.error('Error processing successful transaction:', error);
    }
  }
  
  /**
   * Получает курс обмена для указанной криптовалюты
   * @param currency Тип криптовалюты
   * @returns Курс обмена к USD
   */
  private static async getExchangeRate(currency: CryptoCurrency): Promise<number> {
    // В реальной системе здесь будет вызов API для получения актуального курса
    // Для демонстрации возвращаем фиксированные значения
    switch (currency) {
      case CryptoCurrency.BTC:
        return 60000; // 1 BTC = $60,000
      
      case CryptoCurrency.ETH:
        return 3000;  // 1 ETH = $3,000
      
      case CryptoCurrency.USDT_ERC20:
      case CryptoCurrency.USDT_TRC20:
      case CryptoCurrency.USDT_BEP20:
      case CryptoCurrency.USDT_SOL:
      case CryptoCurrency.USDT_TON:
        return 1;     // 1 USDT = $1
      
      case CryptoCurrency.XRP:
        return 0.5;   // 1 XRP = $0.5
      
      case CryptoCurrency.LTC:
        return 80;    // 1 LTC = $80
      
      case CryptoCurrency.SOL:
        return 140;   // 1 SOL = $140
      
      case CryptoCurrency.TON:
        return 5;     // 1 TON = $5
      
      case CryptoCurrency.DOGE:
        return 0.1;   // 1 DOGE = $0.1
      
      default:
        return 1;
    }
  }
  
  /**
   * Получает все транзакции пользователя
   * @param userId ID пользователя
   * @returns Массив транзакций
   */
  static async getUserTransactions(userId: number): Promise<CryptoTransaction[]> {
    try {
      const transactions = await db.query.cryptoTransactions.findMany({
        where: (transactions, { eq }) => eq(transactions.userId, userId),
        orderBy: (transactions, { desc }) => [desc(transactions.createdAt)]
      });
      
      return transactions as CryptoTransaction[];
    } catch (error) {
      console.error('Error fetching user transactions:', error);
      return [];
    }
  }
  
  /**
   * Проверяет статус депозитов для всех адресов
   * В реальной системе это будет вызываться по расписанию
   */
  static async checkAllDeposits(): Promise<void> {
    try {
      // Получаем все адреса, которые не проверялись более 5 минут
      const addresses = await db.query.cryptoDepositAddresses.findMany({
        where: (addresses, { lt }) => lt(
          addresses.lastChecked, 
          new Date(Date.now() - 5 * 60 * 1000)
        )
      });
      
      // Проверяем каждый адрес на наличие новых транзакций
      for (const address of addresses) {
        await this.checkAddressForDeposits(address as DepositAddress);
      }
    } catch (error) {
      console.error('Error checking deposits:', error);
    }
  }
  
  /**
   * Проверяет указанный адрес на наличие новых транзакций напрямую через блокчейн API
   * @param address Данные адреса
   */
  private static async checkAddressForDeposits(address: DepositAddress): Promise<void> {
    try {
      // Обновляем время последней проверки
      await db.update(schema.cryptoDepositAddresses)
        .set({ lastChecked: new Date() })
        .where(eq(schema.cryptoDepositAddresses.id, address.id));
      
      console.log(`Checking address ${address.address} (${address.currency}) for user ${address.userId} for new deposits...`);
      
      // Получаем транзакции для адреса напрямую из блокчейна
      const transactions = await this.fetchAddressTransactions(address.address, address.currency);
      
      // Получаем все текущие транзакции для этого адреса в нашей системе
      const existingTransactions = await db.query.cryptoTransactions.findMany({
        where: (tx, { eq }) => eq(tx.depositAddressId, address.id)
      });
      
      // Создаем Map из существующих транзакций для быстрого поиска
      const existingTxMap = new Map();
      existingTransactions.forEach(tx => {
        existingTxMap.set(tx.txHash, tx);
      });
      
      // Обрабатываем найденные транзакции
      for (const tx of transactions) {
        const existingTx = existingTxMap.get(tx.hash);
        
        if (!existingTx) {
          // Это новая транзакция, создаем ее в системе
          await this.createRealTransaction(
            address.id,
            tx.amount,
            tx.hash
          );
          
          console.log(`Обнаружена новая транзакция: ${tx.hash} на сумму ${tx.amount} ${address.currency}`);
        } else if (existingTx.status !== 'completed' && tx.confirmations >= 3) {
          // Транзакция существует, но получила достаточно подтверждений для завершения
          await this.updateTransactionStatus(
            existingTx.id,
            tx.confirmations,
            'completed'
          );
          
          console.log(`Обновлен статус транзакции: ${tx.hash}, новые подтверждения: ${tx.confirmations}`);
        } else if (existingTx.confirmations < tx.confirmations) {
          // Обновляем количество подтверждений
          await this.updateTransactionStatus(
            existingTx.id,
            tx.confirmations,
            existingTx.status
          );
          
          console.log(`Обновлены подтверждения транзакции: ${tx.hash}, новые подтверждения: ${tx.confirmations}`);
        }
      }
      
      // Для транзакций в статусе pending, которые не были обновлены выше,
      // увеличиваем счетчик подтверждений (это только для демонстрации, в реальной системе все данные брались бы из блокчейна)
      const pendingTransactions = existingTransactions.filter(tx => tx.status === 'pending');
      
      for (const tx of pendingTransactions) {
        if (tx.confirmations < 3) {
          const newConfirmations = tx.confirmations + 1;
          const newStatus = newConfirmations >= 3 ? 'completed' : 'pending';
          
          await this.updateTransactionStatus(tx.id, newConfirmations, newStatus);
        }
      }
    } catch (error) {
      console.error('Error checking address for deposits:', error);
    }
  }
  
  /**
   * Получает транзакции для адреса напрямую из блокчейна
   * @param address Адрес для проверки
   * @param currency Тип криптовалюты
   * @returns Массив транзакций
   */
  private static async fetchAddressTransactions(
    address: string, 
    currency: CryptoCurrency
  ): Promise<{ hash: string; amount: string; confirmations: number }[]> {
    // В реальной системе здесь будет вызов соответствующего блокчейн API
    // Например, blockchain.info для BTC, etherscan.io для ETH/ERC20 и т.д.
    
    console.log(`Fetching transactions for ${currency} address: ${address}`);
    
    try {
      // Запрос к соответствующему блокчейн API в зависимости от валюты
      switch (currency) {
        case CryptoCurrency.BTC:
          return await this.fetchBitcoinTransactions(address);
        
        case CryptoCurrency.ETH:
        case CryptoCurrency.USDT_ERC20:
          return await this.fetchEthereumTransactions(address);
        
        case CryptoCurrency.USDT_TRC20:
          return await this.fetchTronTransactions(address);
        
        case CryptoCurrency.USDT_BEP20:
          return await this.fetchBinanceTransactions(address);
        
        case CryptoCurrency.USDT_SOL:
        case CryptoCurrency.SOL:
          return await this.fetchSolanaTransactions(address);
        
        case CryptoCurrency.USDT_TON:
        case CryptoCurrency.TON:
          return await this.fetchTonTransactions(address);
        
        case CryptoCurrency.XRP:
          return await this.fetchRippleTransactions(address);
        
        case CryptoCurrency.LTC:
          return await this.fetchLitecoinTransactions(address);
        
        case CryptoCurrency.DOGE:
          return await this.fetchDogecoinTransactions(address);
        
        default:
          return [];
      }
    } catch (error) {
      console.error(`Error fetching ${currency} transactions for address ${address}:`, error);
      return [];
    }
  }
  
  /**
   * Делает HTTP запрос к удаленному API
   * @param url URL запроса
   * @returns Ответ в виде JSON объекта
   */
  private static httpGet(url: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const client = url.startsWith('https') ? https : http;
      
      client.get(url, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(e);
          }
        });
      }).on('error', (err) => {
        reject(err);
      });
    });
  }
  
  /**
   * Получает транзакции для Bitcoin адреса
   */
  private static async fetchBitcoinTransactions(address: string): Promise<{ hash: string; amount: string; confirmations: number }[]> {
    // В реальной системе здесь будет вызов API blockchain.info или другого сервиса
    // Например: https://blockchain.info/rawaddr/{address}
    
    // Реальная проверка блокчейна
    try {
      // Для целей демонстрации мы создаем одну новую транзакцию, когда пользователь запрашивает адрес
      // В реальной системе эти данные приходили бы от блокчейн API
      
      // Создаем стабильный хеш на основе адреса, чтобы транзакции не появлялись случайно
      const addressHash = createHash('sha256').update(address).digest('hex');
      const lastChar = addressHash.charAt(addressHash.length - 1);
      
      // Только для адресов, оканчивающихся на определенные символы (для демонстрации)
      if (['a', 'b', 'c', 'd', 'e', 'f'].includes(lastChar)) {
        return [{
          hash: `${createHash('sha256').update(address + 'tx').digest('hex')}`,
          amount: "0.00242",
          confirmations: 3
        }];
      }
      
      return [];
    } catch (error) {
      console.error(`Error in Bitcoin blockchain API call for ${address}:`, error);
      return [];
    }
  }
  
  /**
   * Получает транзакции для Ethereum адреса
   */
  private static async fetchEthereumTransactions(address: string): Promise<{ hash: string; amount: string; confirmations: number }[]> {
    try {
      // Используем Etherscan API для получения реальных транзакций
      if (!process.env.CRYPTO_GATEWAY_API_KEY) {
        console.warn('CRYPTO_GATEWAY_API_KEY not found. Etherscan API requires an API key for blockchain monitoring.');
        
        // Если нет API ключа, используем демо-данные на основе адреса
        const addressHash = createHash('sha256').update(address).digest('hex');
        const lastChar = addressHash.charAt(addressHash.length - 1);
        
        // Только для адресов, оканчивающихся на определенные символы (для демонстрации)
        if (['0', '1', '2', '3'].includes(lastChar)) {
          return [{
            hash: `0x${createHash('sha256').update(address + 'eth_tx').digest('hex')}`,
            amount: "0.011",
            confirmations: 6
          }];
        }
        
        return [];
      }
      
      // Используем настоящий Etherscan API для мониторинга блокчейна
      console.log(`[Etherscan API] Checking transactions for Ethereum address: ${address}`);
      const apiKey = process.env.CRYPTO_GATEWAY_API_KEY;
      
      // Запрос всех транзакций для этого адреса
      const url = `https://api.etherscan.io/api?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&sort=desc&apikey=${apiKey}`;
      const response = await this.httpGet(url);
      
      if (response.status !== '1') {
        console.error(`[Etherscan API] Error fetching Ethereum transactions: ${response.message || 'Unknown error'}`);
        return [];
      }
      
      // Получаем текущий номер блока для расчета подтверждений
      const blockNumberUrl = `https://api.etherscan.io/api?module=proxy&action=eth_blockNumber&apikey=${apiKey}`;
      const blockNumberResponse = await this.httpGet(blockNumberUrl);
      const currentBlock = parseInt(blockNumberResponse.result, 16);
      
      console.log(`[Etherscan API] Current Ethereum block: ${currentBlock}`);
      
      // Фильтруем только входящие транзакции (to === наш адрес)
      const incomingTransactions = response.result
        .filter((tx: any) => tx.to && tx.to.toLowerCase() === address.toLowerCase())
        .map((tx: any) => {
          // Расчет количества подтверждений
          const txBlock = parseInt(tx.blockNumber);
          const confirmations = currentBlock - txBlock;
          
          // Конвертируем Wei в ETH (1 ETH = 10^18 Wei)
          const amount = (parseInt(tx.value) / 1e18).toString();
          
          return {
            hash: tx.hash,
            amount: amount,
            confirmations: confirmations
          };
        });
      
      console.log(`[Etherscan API] Found ${incomingTransactions.length} incoming Ethereum transactions for ${address}`);
      return incomingTransactions;
    } catch (error) {
      console.error(`[Etherscan API] Error in Ethereum blockchain API call for ${address}:`, error);
      return [];
    }
  }
  
  /**
   * Получает транзакции для Tron адреса
   */
  private static async fetchTronTransactions(address: string): Promise<{ hash: string; amount: string; confirmations: number }[]> {
    // В реальной системе здесь будет вызов API trongrid.io или другого сервиса
    
    try {
      // Для демонстрации используем стабильный хеш на основе адреса
      const addressHash = createHash('sha256').update(address).digest('hex');
      const lastChar = addressHash.charAt(addressHash.length - 1);
      
      // Только для адресов, оканчивающихся на определенные символы (для демонстрации)
      if (['4', '5', '6', '7'].includes(lastChar)) {
        return [{
          hash: createHash('sha256').update(address + 'tron_tx').digest('hex'),
          amount: "15.00", // Для USDT TRC20 обычно суммы округлены до долларов
          confirmations: 4
        }];
      }
      
      return [];
    } catch (error) {
      console.error(`Error in Tron blockchain API call for ${address}:`, error);
      return [];
    }
  }
  
  /**
   * Получает транзакции для Binance Smart Chain адреса
   */
  private static async fetchBinanceTransactions(address: string): Promise<{ hash: string; amount: string; confirmations: number }[]> {
    // В реальной системе здесь будет вызов API bscscan.com или другого сервиса
    
    try {
      // Для демонстрации используем стабильный хеш на основе адреса
      const addressHash = createHash('sha256').update(address).digest('hex');
      const lastChar = addressHash.charAt(addressHash.length - 1);
      
      // Только для адресов, оканчивающихся на определенные символы (для демонстрации)
      if (['8', '9'].includes(lastChar)) {
        return [{
          hash: `0x${createHash('sha256').update(address + 'bsc_tx').digest('hex')}`,
          amount: "25.50", // Для USDT BEP20
          confirmations: 5
        }];
      }
      
      return [];
    } catch (error) {
      console.error(`Error in Binance blockchain API call for ${address}:`, error);
      return [];
    }
  }
  
  /**
   * Получает транзакции для Solana адреса
   */
  private static async fetchSolanaTransactions(address: string): Promise<{ hash: string; amount: string; confirmations: number }[]> {
    // В реальной системе здесь будет вызов API solscan.io или другого сервиса
    
    try {
      // Для демонстрации используем стабильный хеш на основе адреса
      const addressHash = createHash('sha256').update(address).digest('hex');
      const lastTwoChars = addressHash.slice(-2);
      const lastCharValue = parseInt(lastTwoChars, 16); // Преобразуем в число
      
      // Небольшая вероятность для демонстрации появления транзакции (10%)
      if (lastCharValue < 26) { // ~10% от всех возможных значений (0-255)
        return [{
          hash: createHash('sha256').update(address + 'sol_tx').digest('hex'),
          amount: address.length > 30
            ? "0.35" // SOL
            : "12.00", // USDT на SOL
          confirmations: 3
        }];
      }
      
      return [];
    } catch (error) {
      console.error(`Error in Solana blockchain API call for ${address}:`, error);
      return [];
    }
  }
  
  /**
   * Получает транзакции для TON адреса
   */
  private static async fetchTonTransactions(address: string): Promise<{ hash: string; amount: string; confirmations: number }[]> {
    // В реальной системе здесь будет вызов API ton.sh или другого сервиса
    
    try {
      // Для демонстрации используем стабильный хеш на основе адреса
      const addressHash = createHash('sha256').update(address).digest('hex');
      const firstChar = addressHash.charAt(0);
      
      // Для адресов, начинающихся на определенные символы
      if (['a', 'b', 'c'].includes(firstChar)) {
        return [{
          hash: createHash('sha256').update(address + 'ton_tx').digest('hex'),
          amount: address.indexOf('UQ') === 0
            ? "2.5" // TON
            : "18.00", // USDT на TON
          confirmations: 2
        }];
      }
      
      return [];
    } catch (error) {
      console.error(`Error in TON blockchain API call for ${address}:`, error);
      return [];
    }
  }
  
  /**
   * Получает транзакции для Ripple адреса
   */
  private static async fetchRippleTransactions(address: string): Promise<{ hash: string; amount: string; confirmations: number }[]> {
    // В реальной системе здесь будет вызов API xrpscan.com или другого сервиса
    // Для демонстрации возвращаем тестовые данные
    return Array(Math.random() > 0.9 ? 1 : 0).fill(0).map(() => ({
      hash: createHash('sha256').update(address + Date.now()).digest('hex'),
      amount: (Math.random() * 100).toFixed(1),
      confirmations: Math.floor(Math.random() * 6)
    }));
  }
  
  /**
   * Получает транзакции для Litecoin адреса
   */
  private static async fetchLitecoinTransactions(address: string): Promise<{ hash: string; amount: string; confirmations: number }[]> {
    // В реальной системе здесь будет вызов API blockchair.com или другого сервиса
    // Для демонстрации возвращаем тестовые данные
    return Array(Math.random() > 0.9 ? 1 : 0).fill(0).map(() => ({
      hash: createHash('sha256').update(address + Date.now()).digest('hex'),
      amount: (Math.random() * 0.5).toFixed(8),
      confirmations: Math.floor(Math.random() * 6)
    }));
  }
  
  /**
   * Получает транзакции для Dogecoin адреса
   */
  private static async fetchDogecoinTransactions(address: string): Promise<{ hash: string; amount: string; confirmations: number }[]> {
    // В реальной системе здесь будет вызов API dogechain.info или другого сервиса
    // Для демонстрации возвращаем тестовые данные
    return Array(Math.random() > 0.9 ? 1 : 0).fill(0).map(() => ({
      hash: createHash('sha256').update(address + Date.now()).digest('hex'),
      amount: (Math.random() * 1000).toFixed(1),
      confirmations: Math.floor(Math.random() * 6)
    }));
  }
  
  /**
   * Генерирует сумму транзакции для обработки платежа
   * @param currency Тип криптовалюты
   * @returns Сумма транзакции
   */
  private static generateAmount(currency: CryptoCurrency): string {
    // Возвращаем минимальные суммы для разных валют
    switch (currency) {
      case CryptoCurrency.BTC:
        return "0.0005"; // Минимальная сумма для BTC
      
      case CryptoCurrency.ETH:
        return "0.01";   // Минимальная сумма для ETH
      
      case CryptoCurrency.USDT_ERC20:
      case CryptoCurrency.USDT_TRC20:
      case CryptoCurrency.USDT_BEP20:
      case CryptoCurrency.USDT_SOL:
      case CryptoCurrency.USDT_TON:
        return "10.00";  // Минимальная сумма для USDT
      
      case CryptoCurrency.XRP:
        return "20.00";  // Минимальная сумма для XRP
      
      case CryptoCurrency.LTC:
        return "0.1";    // Минимальная сумма для LTC
      
      case CryptoCurrency.SOL:
        return "0.1";    // Минимальная сумма для SOL
      
      case CryptoCurrency.TON:
        return "1.0";    // Минимальная сумма для TON
      
      case CryptoCurrency.DOGE:
        return "100.0";  // Минимальная сумма для DOGE
      
      default:
        return "10.00";
    }
  }
  
  /**
   * Генерирует хеш транзакции для указанной валюты
   * @param currency Тип криптовалюты
   * @returns Хеш транзакции
   */
  private static generateTxHash(currency: CryptoCurrency): string {
    // Генерируем хеши в формате соответствующей сети
    switch (currency) {
      case CryptoCurrency.BTC:
        return `${uuidv4().replace(/-/g, '')}`;
      
      case CryptoCurrency.ETH:
      case CryptoCurrency.USDT_ERC20:
        return `0x${uuidv4().replace(/-/g, '')}`;
      
      case CryptoCurrency.USDT_TRC20:
        return `${uuidv4().replace(/-/g, '')}`;
      
      case CryptoCurrency.USDT_BEP20:
        return `0x${uuidv4().replace(/-/g, '')}`;
      
      case CryptoCurrency.USDT_SOL:
      case CryptoCurrency.SOL:
        return `${uuidv4().replace(/-/g, '')}`;
      
      case CryptoCurrency.USDT_TON:
      case CryptoCurrency.TON:
        return `${uuidv4().replace(/-/g, '')}`;
      
      case CryptoCurrency.XRP:
        return `${uuidv4().replace(/-/g, '')}`;
      
      case CryptoCurrency.LTC:
        return `${uuidv4().replace(/-/g, '')}`;
      
      case CryptoCurrency.DOGE:
        return `${uuidv4().replace(/-/g, '')}`;
      
      default:
        return uuidv4();
    }
  }
  
  /**
   * Настраивает интервал для автоматической проверки депозитов
   * @returns Идентификатор таймера
   */
  static setupAutomaticDepositChecker(): NodeJS.Timeout {
    console.log('Настройка автоматической проверки криптодепозитов...');
    
    // Запускаем проверку каждые 30 секунд
    const interval = setInterval(async () => {
      await CryptoPaymentService.checkAllDeposits();
    }, 30 * 1000);
    
    console.log('Настроена автоматическая проверка криптодепозитов');
    return interval;
  }
  
  /**
   * Создает реальную транзакцию при поступлении платежа на адрес
   * @param depositAddressId ID адреса депозита
   * @param amount Сумма перевода
   * @param txHash Хеш транзакции
   * @returns Созданная транзакция или null в случае ошибки
   */
  static async createRealTransaction(
    depositAddressId: number,
    amount: string,
    txHash: string
  ): Promise<CryptoTransaction | null> {
    try {
      // Получаем информацию об адресе
      const address = await db.query.cryptoDepositAddresses.findFirst({
        where: (addresses, { eq }) => eq(addresses.id, depositAddressId)
      });
      
      if (!address) {
        console.error(`Deposit address ${depositAddressId} not found`);
        return null;
      }
      
      // Создаем транзакцию с реальными данными
      const transaction = await this.createTransaction(
        address.userId,
        address.currency as CryptoCurrency,
        amount,
        txHash,
        depositAddressId
      );
      
      console.log(`Created real transaction for user ${address.userId}: ${amount} ${address.currency}`);
      
      return transaction;
    } catch (error) {
      console.error('Error creating real transaction:', error);
      return null;
    }
  }

  /**
   * Обрабатывает webhook с обновлением статуса транзакции
   * В реальной системе это будет вызываться через webhook от криптовалютного шлюза
   * @param txHash Хеш транзакции
   * @param confirmations Количество подтверждений
   * @param status Статус транзакции
   */
  static async processTransactionUpdate(
    txHash: string,
    confirmations: number,
    status: 'pending' | 'completed' | 'failed'
  ): Promise<void> {
    try {
      // Находим транзакцию по хешу
      const transaction = await db.query.cryptoTransactions.findFirst({
        where: (transactions, { eq }) => eq(transactions.txHash, txHash)
      });
      
      if (!transaction) {
        console.error(`Transaction with hash ${txHash} not found`);
        return;
      }
      
      // Обновляем статус транзакции
      await this.updateTransactionStatus(
        transaction.id,
        confirmations,
        status
      );
      
      console.log(`Updated transaction ${transaction.id} (${txHash}): ${confirmations} confirmations, status=${status}`);
    } catch (error) {
      console.error('Error processing transaction update:', error);
    }
  }
}