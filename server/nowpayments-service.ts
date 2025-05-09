import crypto from 'crypto';
import { db, sqlRaw } from './db';
import { nowPaymentsTransactions, NOWPAYMENTS_STATUSES, users } from '../shared/schema';
import { eq } from 'drizzle-orm';
import { storage } from './storage';
import { UserService } from './user-service';

interface CryptoMinAmount {
  currency: string;
  min_amount: number;
  name: string;
  icon?: string;
  time?: string; // Время транзакции
}

interface ExchangeRate {
  from_currency: string;
  to_currency: string;
  rate: number;
}

interface WithdrawalRequest {
  userId: number;
  amount: number;
  currency: string;
  address: string;
  description?: string;
}

interface WithdrawalResult {
  id: string;
  status: string;
  amount: number;
  currency: string;
  address: string;
  hash?: string;
  createdAt: string;
  estimatedTime?: string;
  networkFee?: number;
}

/**
 * Сервис для работы с платежами через NOWPayments
 */
export class NOWPaymentsService {
  /**
   * Базовый URL для API NOWPayments
   * @private
   */
  private static baseUrl = 'https://api.nowpayments.io/v1';

  /**
   * API ключ для NOWPayments
   * @private
   */
  private static _apiKey = '';

  /**
   * Public ключ для NOWPayments
   * @private
   */
  private static _publicKey = '';

  /**
   * IPN ключ для проверки вебхуков
   * @private
   */
  private static _ipnSecretKey = '';

  /**
   * Геттер для API ключа
   * @private
   */
  private static get apiKey() {
    if (!this._apiKey) {
      this._apiKey = process.env.NOWPAYMENTS_API_KEY || '';
      if (!this._apiKey) {
        console.error('NOWPAYMENTS_API_KEY не установлен в переменных окружения');
      }
    }
    return this._apiKey;
  }

  /**
   * Геттер для Public ключа
   * @private
   */
  private static get publicKey() {
    if (!this._publicKey) {
      this._publicKey = process.env.NOWPAYMENTS_PUBLIC_KEY || '';
      if (!this._publicKey) {
        console.error('NOWPAYMENTS_PUBLIC_KEY не установлен в переменных окружения');
      }
    }
    return this._publicKey;
  }

  /**
   * Геттер для IPN Secret ключа
   * @private
   */
  private static get ipnSecretKey() {
    if (!this._ipnSecretKey) {
      this._ipnSecretKey = process.env.NOWPAYMENTS_IPN_SECRET_KEY || '';
      if (!this._ipnSecretKey) {
        console.error('NOWPAYMENTS_IPN_SECRET_KEY не установлен в переменных окружения');
      }
    }
    return this._ipnSecretKey;
  }

  /**
   * Получает список доступных криптовалют
   * @returns Массив доступных криптовалют или null в случае ошибки
   */
  static async getAvailableCurrencies(): Promise<any[] | null> {
    try {
      const response = await fetch(`${this.baseUrl}/currencies`, {
        method: 'GET',
        headers: {
          'x-api-key': this.apiKey,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        console.error('Ошибка при получении списка валют:', await response.text());
        return null;
      }

      const data = await response.json();
      return data.currencies || [];
    } catch (error) {
      console.error('Ошибка при запросе списка валют:', error);
      return null;
    }
  }

  /**
   * Создает новый платеж через NOWPayments
   * @param userId ID пользователя
   * @param amount Сумма платежа в USD
   * @param currency Валюта (по умолчанию BTC)
   * @returns Данные для оплаты или null в случае ошибки
   */
  static async createPayment(
    userId: number,
    amount: number,
    currency: string = 'BTC'
  ): Promise<any | null> {
    try {
      // Защита от пустых или некорректных значений
      if (!currency || typeof currency !== 'string') {
        console.error('Некорректная валюта для платежа:', currency);
        currency = 'BTC';
      }
      
      // Генерируем уникальный ID для заказа
      const orderNumber = `ORDER-${Date.now()}-${userId}-${Math.floor(Math.random() * 1000)}`;
      
      // Подготавливаем валюту - приводим к формату NOWPayments
      let payCurrency = currency.toLowerCase();
      
      // Обработка специальных случаев с подчеркиваниями (usdt_erc20, usdt_trc20, и т.д.)
      if (payCurrency.includes('_')) {
        // Удаляем все подчеркивания и объединяем в одно слово
        payCurrency = payCurrency.replace(/_/g, '');
        console.log(`Преобразована валюта: ${currency} -> ${payCurrency}`);
      }
      
      // Выводим данные для отладки
      console.log(`Создание платежа: userId=${userId}, amount=${amount}, currency=${currency}, payCurrency=${payCurrency}`);
      
      // Создаем запрос к API NOWPayments
      const response = await fetch(`${this.baseUrl}/payment`, {
        method: 'POST',
        headers: {
          'x-api-key': this.apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          price_amount: amount, 
          price_currency: 'USD',
          pay_currency: payCurrency,
          order_id: orderNumber,
          order_description: `Пополнение счета на сумму ${amount} USD`,
          is_fee_paid_by_user: true  // Комиссия оплачивается пользователем
        })
      });

      if (!response.ok) {
        console.error('Ошибка при создании платежа:', await response.text());
        return null;
      }

      const paymentData = await response.json();
      console.log('Создан новый платеж:', paymentData);
      
      // Сохраняем данные о платеже в базу данных
      try {
        // Проверяем, что мы получили все необходимые поля
        if (!paymentData.payment_id || !paymentData.order_id || !paymentData.pay_amount || !paymentData.pay_currency) {
          console.error('Неполные данные о платеже:', paymentData);
        }
        
        const cancelUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://protradeoption.com'}/finance`;
        const successUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://protradeoption.com'}/finance?payment=success`;
        
        await db.insert(nowPaymentsTransactions).values({
          userId: userId,
          orderId: paymentData.order_id,
          paymentId: paymentData.payment_id,
          payAmount: String(paymentData.pay_amount),
          payCurrency: paymentData.pay_currency,
          purchaseAmount: String(amount),
          purchaseCurrency: 'USD',
          paymentStatus: paymentData.payment_status || 'waiting',
          paymentAddress: paymentData.pay_address,
          ipnCallbackUrl: paymentData.ipn_callback_url || null,
          successUrl: successUrl,
          cancelUrl: cancelUrl,
        });
        
        console.log(`Данные о платеже ${paymentData.payment_id} сохранены в базу`);
      } catch (dbError) {
        console.error('Ошибка при сохранении платежа в базу данных:', dbError);
      }
      
      // Формируем ответ для клиента с добавлением полезной информации
      return {
        ...paymentData,
        currency_icon: this.getCurrencyIcon(paymentData.pay_currency),
        currency_name: this.getCryptoNameBySymbol(paymentData.pay_currency),
        transaction_url: paymentData.payment_status === 'confirmed' ? 
          this.getTransactionUrl(paymentData.pay_currency, paymentData.pay_address) : null,
        status_text: this.getStatusText(paymentData.payment_status)
      };
    } catch (error) {
      console.error('Ошибка при создании платежа:', error);
      return null;
    }
  }

  /**
   * Обрабатывает вебхук от NOWPayments
   * @param payload Данные вебхука
   * @param signature Подпись из заголовка
   * @returns Успешность обработки
   */
  static async processWebhook(
    payload: any,
    signature: string
  ): Promise<boolean> {
    try {
      // Проверяем подпись вебхука
      const isValidSignature = this.validateSignature(payload, signature);
      
      if (!isValidSignature) {
        console.error('Недействительная подпись вебхука');
        return false;
      }
      
      console.log('Получен вебхук от NOWPayments:', payload);
      
      // Проверяем наличие необходимых полей
      if (!payload.payment_id || !payload.payment_status || !payload.order_id) {
        console.error('Неполные данные в вебхуке:', payload);
        return false;
      }
      
      // Проверяем существование платежа в базе данных
      const existingPayment = await db.query.nowPaymentsTransactions.findFirst({
        where: eq(nowPaymentsTransactions.paymentId, payload.payment_id)
      });
      
      if (!existingPayment) {
        console.error(`Платеж с ID ${payload.payment_id} не найден в базе данных`);
        return false;
      }
      
      // Обновляем статус платежа в базе данных
      await db
        .update(nowPaymentsTransactions)
        .set({
          paymentStatus: payload.payment_status,
          updatedAt: new Date()
        })
        .where(eq(nowPaymentsTransactions.paymentId, payload.payment_id));
      
      console.log(`Статус платежа ${payload.payment_id} обновлен на ${payload.payment_status}`);
      
      // Если статус completed или finished, обновляем баланс пользователя
      if (payload.payment_status === 'finished' || payload.payment_status === 'confirmed') {
        const userId = existingPayment.userId;
        const amount = parseFloat(existingPayment.purchaseAmount);
        
        // Обрабатываем успешный платеж
        await this.processSuccessfulPayment(userId, amount);
      }
      
      return true;
    } catch (error) {
      console.error('Ошибка при обработке вебхука:', error);
      return false;
    }
  }

  /**
   * Получает статус платежа
   * @param paymentId ID платежа
   * @returns Статус платежа или null в случае ошибки
   */
  static async getPaymentStatus(paymentId: string): Promise<string | null> {
    try {
      // Сначала проверяем в базе данных
      const existingPayment = await db.query.nowPaymentsTransactions.findFirst({
        where: eq(nowPaymentsTransactions.paymentId, paymentId)
      });
      
      // Если платеж в базе имеет статус confirmed или finished, не перепроверяем API
      if (existingPayment && 
          (existingPayment.paymentStatus === 'confirmed' || 
           existingPayment.paymentStatus === 'finished')) {
        return existingPayment.paymentStatus;
      }

      // Запрашиваем актуальный статус из API
      const response = await fetch(`${this.baseUrl}/payment/${paymentId}`, {
        method: 'GET',
        headers: {
          'x-api-key': this.apiKey,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        console.error('Ошибка при получении статуса платежа:', await response.text());
        
        // Если не можем получить статус из API, возвращаем статус из базы
        if (existingPayment) {
          return existingPayment.paymentStatus;
        }
        
        return null;
      }

      const data = await response.json();
      
      // Обновляем статус в базе данных
      await sqlRaw(
        `UPDATE "nowpayments_transactions" SET "payment_status" = $1, "updated_at" = NOW() WHERE "payment_id" = $2`,
        [data.payment_status || 'waiting', paymentId]
      );
      
      return data.payment_status || null;
    } catch (error) {
      console.error('Ошибка при запросе статуса платежа:', error);
      return null;
    }
  }

  /**
   * Получает все платежи пользователя
   * @param userId ID пользователя
   * @returns Массив платежей
   */
  static async getUserPayments(userId: number): Promise<any[]> {
    try {
      const result = await sqlRaw(
        `SELECT * FROM "nowpayments_transactions" WHERE "user_id" = $1 ORDER BY "created_at" DESC`,
        [userId]
      );
      
      return result.rows || [];
    } catch (error) {
      console.error('Ошибка при получении платежей пользователя:', error);
      return [];
    }
  }
  
  /**
   * Получает детали платежа по ID заказа
   * @param orderId ID заказа (начинается с ORDER-)
   * @returns Детали платежа или null в случае ошибки
   */
  static async getPaymentDetails(orderId: string): Promise<any | null> {
    try {
      // Получаем данные из базы данных
      const result = await sqlRaw(
        `SELECT * FROM "nowpayments_transactions" WHERE "order_id" = $1 LIMIT 1`,
        [orderId]
      );

      if (!result.rows || result.rows.length === 0) {
        console.error(`Платеж с ID заказа ${orderId} не найден`);
        return null;
      }
      
      const payment = result.rows[0];
      
      // Обновляем статус платежа в реальном времени, если у нас есть payment_id
      if (payment.payment_id) {
        try {
          const status = await this.getPaymentStatus(payment.payment_id ? String(payment.payment_id) : '');
          if (status && payment.payment_status !== status) {
            payment.payment_status = status;
          }
        } catch (statusError) {
          console.error('Ошибка при обновлении статуса платежа:', statusError);
        }
      }

      // Добавляем вспомогательные данные
      payment.currency_icon = this.getCurrencyIcon(payment.pay_currency ? String(payment.pay_currency) : '');
      payment.transaction_url = this.getTransactionUrl(
        payment.pay_currency ? String(payment.pay_currency) : '',
        payment.payment_address ? String(payment.payment_address) : ''
      );
      payment.status_text = this.getStatusText(payment.payment_status ? String(payment.payment_status) : '');
      payment.status_color = this.getStatusColor(payment.payment_status ? String(payment.payment_status) : '');
      payment.formatted_date = new Date(payment.created_at ? payment.created_at : Date.now()).toLocaleString('ru-RU');
      payment.human_amount = `${payment.purchase_amount || '0'} ${payment.purchase_currency || 'USD'}`;

      return payment;
    } catch (error) {
      console.error('Ошибка при получении деталей платежа:', error);
      return null;
    }
  }

  /**
   * Проверяет подпись вебхука
   * @param payload Тело вебхука
   * @param signature Подпись из заголовка
   * @returns Валидность подписи
   */
  private static validateSignature(payload: any, signature: string): boolean {
    try {
      const hmac = crypto.createHmac('sha512', this.ipnSecretKey);
      const computedSignature = hmac.update(JSON.stringify(payload)).digest('hex');
      return crypto.timingSafeEqual(
        Buffer.from(computedSignature, 'hex'),
        Buffer.from(signature, 'hex')
      );
    } catch (error) {
      console.error('Ошибка при проверке подписи:', error);
      return false;
    }
  }

  /**
   * Получает данные о минимальных суммах для криптовалют
   * @returns Список криптовалют с минимальными суммами или null в случае ошибки
   */
  static async getMinAmounts(): Promise<CryptoMinAmount[] | null> {
    try {
      // Проверка наличия API ключа
      if (!this.apiKey) {
        console.error('Не указан API ключ NOWPayments, возвращаем список популярных криптовалют');
        return this.getPopularCryptocurrencies();
      }

      const response = await fetch(`${this.baseUrl}/min-amount`, {
        method: 'GET',
        headers: {
          'x-api-key': this.apiKey,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        console.error('Ошибка при получении минимальных сумм:', await response.text());
        return this.getPopularCryptocurrencies();
      }

      const data = await response.json();
      console.log('Получены данные о минимальных суммах:', data);
      
      // Преобразуем ответ в более удобный формат
      const minAmounts: CryptoMinAmount[] = [];
      
      for (const [currency, amount] of Object.entries(data)) {
        // Пропускаем не-сryptocurrencies элементы в ответе
        if (typeof amount !== 'number') continue;
        
        // Добавляем безопасную обработку
        try {
          // Проверяем, что currency не undefined и не null
          if (!currency) {
            console.warn('Пропущена валюта с пустым именем');
            continue;
          }
          
          const cryptoName = this.getCryptoNameBySymbol(currency);
          const cryptoIcon = this.getCurrencyIcon(currency);
          
          minAmounts.push({
            currency: currency,
            min_amount: amount,
            name: cryptoName,
            icon: cryptoIcon,
            time: currency.toLowerCase().includes('usdt') ? 'до 3 дней' : '1-24 часа'
          });
        } catch (itemError) {
          console.error(`Ошибка при обработке валюты ${currency}:`, itemError);
        }
      }
      
      // Сортируем по популярности и значимости
      minAmounts.sort((a, b) => {
        // Сначала USDT - самые популярные
        if (a.currency.toLowerCase().includes('usdt') && !b.currency.toLowerCase().includes('usdt')) return -1;
        if (!a.currency.toLowerCase().includes('usdt') && b.currency.toLowerCase().includes('usdt')) return 1;
        
        // Затем BTC и ETH
        const topCoins = ['btc', 'eth'];
        const aIsTop = topCoins.includes(a.currency.toLowerCase());
        const bIsTop = topCoins.includes(b.currency.toLowerCase());
        
        if (aIsTop && !bIsTop) return -1;
        if (!aIsTop && bIsTop) return 1;
        
        // Сортировка по алфавиту
        return a.name.localeCompare(b.name);
      });
      
      return minAmounts;
    } catch (error) {
      console.error('Ошибка при запросе минимальных сумм:', error);
      return null;
    }
  }

  /**
   * Получает текущий курс обмена между двумя валютами
   * @param fromCurrency Исходная валюта (например, USD)
   * @param toCurrency Целевая валюта (например, BTC)
   * @returns Курс обмена или null в случае ошибки
   */
  static async getExchangeRate(fromCurrency: string, toCurrency: string): Promise<number | null> {
    try {
      // Обрабатываем специальные случаи с USDT на разных сетях
      let cleanToCurrency = toCurrency;
      
      if (toCurrency.includes('_')) {
        cleanToCurrency = toCurrency.split('_')[0];
      }
      
      console.log(`Получение курса обмена ${fromCurrency} -> ${toCurrency} (очищено: ${cleanToCurrency})`);
      
      const response = await fetch(`${this.baseUrl}/estimate?amount=1&currency_from=${fromCurrency}&currency_to=${cleanToCurrency}`, {
        method: 'GET',
        headers: {
          'x-api-key': this.apiKey,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        console.error('Ошибка при получении курса обмена:', await response.text());
        return null;
      }

      const data = await response.json();
      return data.estimated_amount;
    } catch (error) {
      console.error('Ошибка при запросе курса обмена:', error);
      return null;
    }
  }

  /**
   * Получает URL иконки криптовалюты
   * @param currency Символ криптовалюты
   * @returns URL иконки криптовалюты
   */
  static getCurrencyIcon(currency: string): string {
    if (!currency) return '';
    
    // Нормализуем валюту
    let normalizedCurrency = currency.toLowerCase();
    
    // Обрабатываем специальные случаи для USDT на разных сетях
    if (normalizedCurrency.includes('_')) {
      const parts = normalizedCurrency.split('_');
      normalizedCurrency = parts[0]; // Берем только базовую валюту (usdt, а не usdt_trc20)
    }
    
    // Преобразуем некоторые специфические символы
    if (normalizedCurrency === 'usdttrc20' || normalizedCurrency === 'usdttrx' || normalizedCurrency === 'usdttron') {
      normalizedCurrency = 'usdt';
    }
    
    // Используем CDN для иконок криптовалют
    return `https://s2.coinmarketcap.com/static/img/coins/64x64/${getCoinId(normalizedCurrency)}.png`;
    
    // Вспомогательная функция для получения ID монеты для иконки
    function getCoinId(symbol: string): number {
      const coinIds: Record<string, number> = {
        'btc': 1,      // Bitcoin
        'eth': 1027,   // Ethereum
        'usdt': 825,   // Tether
        'usdc': 3408,  // USD Coin
        'bnb': 1839,   // Binance Coin
        'xrp': 52,     // XRP
        'ada': 2010,   // Cardano
        'sol': 5426,   // Solana
        'doge': 74,    // Dogecoin
        'dot': 6636,   // Polkadot
        'shib': 5994,  // Shiba Inu
        'dai': 4943,   // Dai
        'matic': 3890, // Polygon
        'trx': 1958,   // TRON
        'avax': 5805,  // Avalanche
        'etc': 1321,   // Ethereum Classic
        'ltc': 2,      // Litecoin
        'atom': 3794,  // Cosmos
        'link': 1975,  // Chainlink
        'xmr': 328,    // Monero
        'algo': 4030,  // Algorand
        'xlm': 512,    // Stellar
        'bch': 1831,   // Bitcoin Cash
        'near': 6535,  // NEAR Protocol
        'fil': 2280,   // Filecoin
        'ton': 11419,  // Toncoin
        'ape': 18876,  // ApeCoin
        'vet': 3077,   // VeChain
        'mana': 1966,  // Decentraland
        'sand': 6210,  // The Sandbox
        'egld': 6892,  // MultiversX
        'theta': 2416, // Theta Network
        'axs': 6783,   // Axie Infinity
        'grt': 6719,   // The Graph
        'ftm': 3513,   // Fantom
        'xtz': 2011,   // Tezos
        'chz': 4066,   // Chiliz
        'cake': 7186,  // PancakeSwap
        'kcs': 2087,   // KuCoin Token
        'miota': 1720, // IOTA
        'rune': 4157,  // THORChain
        'gt': 4269,    // GateToken
        'bsv': 3602,   // Bitcoin SV
        'mkr': 1518,   // Maker
        'hbar': 4642,  // Hedera
        'enj': 2130,   // Enjin Coin
        'zec': 1437,   // Zcash
        'cro': 3635,   // Crypto.com Coin
        'gala': 7080,  // Gala
        'ldo': 8000,   // Lido DAO
        'ar': 5632,    // Arweave
        'arb': 42161,  // Arbitrum
        'busd': 4687,  // Binance USD
      };
      
      return coinIds[symbol] || 1; // По умолчанию возвращаем Bitcoin
    }
  }

  /**
   * Получает URL транзакции в блокчейн обозревателе
   * @param currency Валюта платежа
   * @param address Адрес платежа
   * @returns URL для просмотра транзакции
   */
  static getTransactionUrl(currency: string, address: string): string {
    if (!currency || !address) return '';
    
    let normalizedCurrency = currency.toLowerCase();
    
    // Получаем базовую валюту и сеть для USDT и других токенов с подчеркиванием
    let network = '';
    if (normalizedCurrency.includes('_')) {
      const parts = normalizedCurrency.split('_');
      normalizedCurrency = parts[0];
      network = parts[1];
    }
    
    const blockExplorers: Record<string, string> = {
      'btc': `https://www.blockchain.com/explorer/addresses/btc/${address}`,
      'eth': `https://etherscan.io/address/${address}`,
      'usdt': `https://etherscan.io/address/${address}`, // По умолчанию ERC-20
      'usdt_erc20': `https://etherscan.io/address/${address}`,
      'usdt_trc20': `https://tronscan.org/#/address/${address}`,
      'usdt_bsc': `https://bscscan.com/address/${address}`,
      'usdt_sol': `https://solscan.io/account/${address}`,
      'usdt_arb': `https://arbiscan.io/address/${address}`,
      'usdt_matic': `https://polygonscan.com/address/${address}`,
      'usdt_avax': `https://snowtrace.io/address/${address}`,
      'usdt_ton': `https://tonscan.org/address/${address}`,
      'ltc': `https://blockchair.com/litecoin/address/${address}`,
      'xrp': `https://xrpscan.com/account/${address}`,
      'doge': `https://blockchair.com/dogecoin/address/${address}`,
      'trx': `https://tronscan.org/#/address/${address}`,
      'sol': `https://solscan.io/account/${address}`,
      'bnb': `https://bscscan.com/address/${address}`,
      'matic': `https://polygonscan.com/address/${address}`,
      'avax': `https://snowtrace.io/address/${address}`,
      'shib': `https://etherscan.io/token/0x95ad61b0a150d79219dcf64e1e6cc01f0b64c4ce?a=${address}`,
      'atom': `https://www.mintscan.io/cosmos/account/${address}`,
      'ada': `https://cardanoscan.io/address/${address}`,
      'dot': `https://polkascan.io/polkadot/account/${address}`,
      'ton': `https://tonscan.org/address/${address}`,
      'arb': `https://arbiscan.io/address/${address}`,
    };
    
    // Если есть конкретный формат для валюты + сеть
    const specificKey = `${normalizedCurrency}_${network}`;
    if (network && blockExplorers[specificKey]) {
      return blockExplorers[specificKey];
    }
    
    // Иначе ищем по базовой валюте
    return blockExplorers[normalizedCurrency] || '';
  }

  /**
   * Получает человекочитаемый текст статуса платежа
   * @param status Статус платежа
   * @returns Текст статуса на русском языке
   */
  static getStatusText(status: string): string {
    switch (status?.toLowerCase()) {
      case 'waiting':
        return 'Ожидание платежа';
      case 'confirming':
        return 'Подтверждение';
      case 'confirmed':
        return 'Подтверждено';
      case 'sending':
        return 'Отправка';
      case 'partially_paid':
        return 'Частично оплачено';
      case 'finished':
        return 'Завершено';
      case 'failed':
        return 'Ошибка';
      case 'refunded':
        return 'Возвращено';
      case 'expired':
        return 'Истек срок';
      default:
        return 'Неизвестный статус';
    }
  }
  
  /**
   * Получает цвет для отображения статуса платежа
   * @param status Статус платежа
   * @returns HEX код цвета
   */
  static getStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'waiting':
        return '#FFA500'; // оранжевый
      case 'confirming':
        return '#1E90FF'; // синий
      case 'confirmed':
        return '#32CD32'; // зеленый
      case 'sending':
        return '#1E90FF'; // синий
      case 'partially_paid':
        return '#FFA500'; // оранжевый
      case 'finished':
        return '#32CD32'; // зеленый
      case 'failed':
        return '#FF0000'; // красный
      case 'refunded':
        return '#A9A9A9'; // серый
      case 'expired':
        return '#A9A9A9'; // серый
      default:
        return '#808080'; // серый по умолчанию
    }
  }
  
  /**
   * Получает название криптовалюты по ее символу
   * @param symbol Символ криптовалюты
   * @returns Название криптовалюты
   */
  private static getCryptoNameBySymbol(symbol: string | null | undefined): string {
    // Проверяем, что symbol является строкой и не пустой
    if (symbol === null || symbol === undefined || symbol === '') {
      console.warn('Пустой символ криптовалюты при вызове getCryptoNameBySymbol');
      return 'Неизвестная валюта';
    }
    
    try {
      // Приводим к строке для уверенности и нормализуем
      const symbolStr = String(symbol).toLowerCase();
      
      const cryptoNames: Record<string, string> = {
        // Основные криптовалюты
        'btc': 'Bitcoin',
        'eth': 'Ethereum',
        'usdt': 'Tether (USDT)',
        'usdc': 'USD Coin',
        'bnb': 'Binance Coin',
        'xrp': 'XRP',
        'ada': 'Cardano',
        'sol': 'Solana',
        'doge': 'Dogecoin',
        'dot': 'Polkadot',
        'shib': 'Shiba Inu',
        'dai': 'Dai',
        'matic': 'Polygon',
        'trx': 'TRON',
        'avax': 'Avalanche',
        'etc': 'Ethereum Classic',
        'ltc': 'Litecoin',
        'ton': 'TON',
        'arb': 'Arbitrum',
        
        // USDT на разных сетях
        'usdterc20': 'Tether (USDT) ERC-20',
        'usdttrc20': 'Tether (USDT) TRC-20',
        'usdtbsc': 'Tether (USDT) BSC',
        'usdtsol': 'Tether (USDT) Solana',
        'usdtton': 'Tether (USDT) TON',
        'usdtmatic': 'Tether (USDT) Polygon',
        'usdtarb': 'Tether (USDT) Arbitrum'
      };
      
      // Поддержка форматов с подчеркиванием (usdt_erc20, usdt_trc20)
      if (symbolStr.includes('_')) {
        const parts = symbolStr.split('_');
        const baseSymbol = parts[0];
        const network = parts.length > 1 ? parts[1] : '';
        
        if (baseSymbol === 'usdt' && network) {
          try {
            return `Tether (USDT) ${network.toUpperCase()}`;
          } catch (error) {
            console.error(`Ошибка при обработке сети для USDT: ${network}`, error);
            return `Tether (USDT)`;
          }
        } else if (baseSymbol === 'usdt') {
          return 'Tether (USDT)';
        }
      }
      
      return cryptoNames[symbolStr] || `${symbol}`;
    } catch (e) {
      console.error('Ошибка при получении названия криптовалюты:', e);
      return String(symbol);
    }
  }
  
  /**
   * Обрабатывает успешный платеж
   * @param userId ID пользователя
   * @param amount Сумма платежа
   * @returns Успешность операции
   */
  static async processSuccessfulPayment(
    userId: number,
    amount: number
  ): Promise<boolean> {
    try {
      // Добавляем средства на баланс пользователя
      const user = await storage.getUser(userId);
      
      if (!user) {
        console.error(`Пользователь с ID ${userId} не найден`);
        return false;
      }
      
      // Получаем текущий баланс
      let currentBalance = 0;
      if (user.real_balance !== undefined && user.real_balance !== null) {
        if (typeof user.real_balance === 'string') {
          currentBalance = parseFloat(user.real_balance);
        } else if (typeof user.real_balance === 'number') {
          currentBalance = user.real_balance;
        }
      }
      
      // Рассчитываем новый баланс
      const newBalance = currentBalance + amount;
      
      // Обновляем баланс пользователя
      await UserService.updateUserRealBalance(userId, newBalance);
      
      // Создаем запись о транзакции
      await sqlRaw(
        `INSERT INTO "transactions" ("user_id", "type", "amount", "currency", "status", "source", "details", "created_at", "updated_at") 
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())`,
        [userId, 'deposit', amount, 'USD', 'completed', 'nowpayments', JSON.stringify({мессаж: `Пополнение баланса ${amount} USD`})]
      );
      
      console.log(`Баланс пользователя ${userId} успешно пополнен на ${amount} USD`);
      return true;
    } catch (error) {
      console.error('Ошибка при обработке успешного платежа:', error);
      return false;
    }
  }

  /**
   * Получает список популярных криптовалют с дополнительной информацией
   * @returns Массив популярных криптовалют
   */
  static getPopularCryptocurrencies(): CryptoMinAmount[] {
    return [
      // USDT на разных сетях
      {
        currency: 'USDT_TRC20',
        min_amount: 30,
        name: 'Tether (USDT) TRC-20',
        icon: this.getCurrencyIcon('usdt'),
        time: 'до 3 дней'
      },
      {
        currency: 'USDT_ERC20',
        min_amount: 50,
        name: 'Tether (USDT) ERC-20',
        icon: this.getCurrencyIcon('usdt'),
        time: 'до 3 дней'
      },
      {
        currency: 'USDT_BSC',
        min_amount: 30,
        name: 'Tether (USDT) BSC',
        icon: this.getCurrencyIcon('usdt'),
        time: 'до 3 дней'
      },
      {
        currency: 'USDT_TON',
        min_amount: 1,
        name: 'Tether (USDT) TON',
        icon: this.getCurrencyIcon('usdt'),
        time: 'до 3 дней'
      },
      {
        currency: 'USDT_SOL',
        min_amount: 30,
        name: 'Tether (USDT) Solana',
        icon: this.getCurrencyIcon('usdt'),
        time: 'до 3 дней'
      },
      // Популярные криптовалюты
      {
        currency: 'BTC',
        min_amount: 30,
        name: 'Bitcoin',
        icon: this.getCurrencyIcon('btc'),
        time: '1-24 часа'
      },
      {
        currency: 'ETH',
        min_amount: 30,
        name: 'Ethereum',
        icon: this.getCurrencyIcon('eth'),
        time: '1-24 часа'
      },
      {
        currency: 'TON',
        min_amount: 30,
        name: 'TON',
        icon: this.getCurrencyIcon('ton'),
        time: '1-24 часа'
      },
      {
        currency: 'TRX',
        min_amount: 30,
        name: 'TRON',
        icon: this.getCurrencyIcon('trx'),
        time: '1-24 часа'
      },
      {
        currency: 'SOL',
        min_amount: 30,
        name: 'Solana',
        icon: this.getCurrencyIcon('sol'),
        time: '1-24 часа'
      },
      {
        currency: 'MATIC',
        min_amount: 30,
        name: 'Polygon',
        icon: this.getCurrencyIcon('matic'),
        time: '1-24 часа'
      },
      {
        currency: 'ARB',
        min_amount: 30,
        name: 'Arbitrum',
        icon: this.getCurrencyIcon('arb'),
        time: '1-24 часа'
      }
    ];
  }

  /**
   * Создает запрос на вывод средств
   * @param withdrawalRequest Данные для вывода средств
   * @returns Результат создания запроса или null в случае ошибки
   */
  static async createWithdrawal(withdrawalRequest: WithdrawalRequest): Promise<WithdrawalResult | null> {
    // Проверяем достаточность средств на балансе пользователя
    console.log(`Проверка достаточности средств для пользователя ${withdrawalRequest.userId}`);
    const user = await storage.getUser(withdrawalRequest.userId);
    
    if (!user) {
      console.error(`Пользователь с ID ${withdrawalRequest.userId} не найден`);
      throw new Error(`Пользователь с ID ${withdrawalRequest.userId} не найден`);
    }
    
    // Получаем и преобразуем реальный баланс
    console.log(`Данные пользователя:`, user);
    let realBalance = 0;
    
    if (user.real_balance !== undefined && user.real_balance !== null) {
      if (typeof user.real_balance === 'string') {
        realBalance = parseFloat(user.real_balance);
      } else if (typeof user.real_balance === 'number') {
        realBalance = user.real_balance;
      }
      console.log(`Реальный баланс пользователя: ${realBalance}, тип: ${typeof user.real_balance}`);
    } else {
      // Если баланс недоступен, пробуем получить его из базы данных
      console.log(`Баланс недоступен в объекте пользователя, получаем из базы данных`);
      try {
        // Получаем данные пользователя напрямую из базы по ID
        const result = await sqlRaw(
          `SELECT * FROM "users" WHERE "id" = $1 LIMIT 1`,
          [withdrawalRequest.userId]
        );
        
        const userData = result.rows && result.rows.length > 0 ? result.rows[0] : null;

        if (userData && userData.real_balance !== undefined && userData.real_balance !== null) {
          if (typeof userData.real_balance === 'string') {
            realBalance = parseFloat(userData.real_balance);
          } else if (typeof userData.real_balance === 'number') {
            realBalance = userData.real_balance;
          }
          console.log(`Реальный баланс получен из базы данных: ${realBalance}`);
        } else {
          console.error(`Не удалось получить баланс пользователя из базы данных`);
        }
      } catch (error) {
        console.error(`Ошибка при получении баланса из базы данных:`, error);
      }
    }
    
    // Проверка баланса - выбрасываем ошибку если недостаточно средств
    if (isNaN(realBalance) || realBalance <= 0) {
      console.error(`Баланс пользователя недоступен или равен нулю: ${realBalance}`);
      throw new Error(`Невозможно получить баланс пользователя или баланс равен нулю`);
    }

    if (realBalance < withdrawalRequest.amount) {
      console.error(`Недостаточно средств на балансе пользователя: ${realBalance} < ${withdrawalRequest.amount}`);
      const errorMessage = `Недостаточно средств для вывода. Доступно: ${realBalance.toFixed(2)} USD, запрошено: ${withdrawalRequest.amount.toFixed(2)} USD`;
      throw new Error(errorMessage);
    }
      
    try {
      // Генерируем уникальный ID для запроса на вывод
      const withdrawalId = `WITHDRAW-${Date.now()}-${withdrawalRequest.userId}-${Math.floor(Math.random() * 1000)}`;
      
      // Подготавливаем валюту - приводим к формату NOWPayments
      let cryptoCurrency = withdrawalRequest.currency.toLowerCase();
      
      // Обработка специальных случаев с подчеркиваниями (usdt_erc20, usdt_trc20, и т.д.)
      if (cryptoCurrency.includes('_')) {
        // Удаляем все подчеркивания и объединяем в одно слово
        cryptoCurrency = cryptoCurrency.replace(/_/g, '');
        console.log(`Преобразована валюта для вывода: ${withdrawalRequest.currency} -> ${cryptoCurrency}`);
      }
      
      // Создаем запись в базе данных о выводе
      try {
        // Создаем запись о транзакции в истории операций
        await sqlRaw(
          `INSERT INTO "transactions" ("user_id", "type", "amount", "currency", "status", "source", "details", "created_at", "updated_at") 
          VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
          RETURNING id`,
          [withdrawalRequest.userId, 'withdrawal', withdrawalRequest.amount, 'USD', 'pending', 'nowpayments', JSON.stringify({мессаж: `Вывод ${withdrawalRequest.amount} USD на ${withdrawalRequest.currency}`})]
        );
        
        // Списываем средства с баланса пользователя
        const newBalance = realBalance - withdrawalRequest.amount;
        await UserService.updateUserRealBalance(withdrawalRequest.userId, newBalance);
      } catch (error) {
        console.error('Ошибка при создании записи о выводе средств:', error);
        return null;
      }
      
      // TODO: Реализация вывода через NOWPayments API будет добавлена позже
      
      // Формируем результат
      const withdrawalResult: WithdrawalResult = {
        id: withdrawalId,
        status: 'pending',
        amount: withdrawalRequest.amount,
        currency: withdrawalRequest.currency,
        address: withdrawalRequest.address,
        createdAt: new Date().toISOString(),
        estimatedTime: '24-48 часов',
        networkFee: 0
      };
      
      return withdrawalResult;
    } catch (error) {
      console.error('Ошибка при создании запроса на вывод средств:', error);
      throw error;
    }
  }
  
  /**
   * Получает статус запроса на вывод средств
   * @param withdrawalId ID запроса на вывод
   * @returns Статус запроса или null в случае ошибки
   */
  static async getWithdrawalStatus(withdrawalId: string): Promise<string | null> {
    try {
      // Пока нет интеграции с API, ищем в базе данных
      const result = await sqlRaw(
        `SELECT "status" FROM "transactions" WHERE "id" = $1 AND "type" = 'withdrawal' LIMIT 1`,
        [withdrawalId]
      );
      
      if (result.rows && result.rows.length > 0) {
        return result.rows[0].status || 'pending';
      }
      
      return 'pending'; // По умолчанию статус в обработке
    } catch (error) {
      console.error('Ошибка при получении статуса вывода:', error);
      return null;
    }
  }

  /**
   * Получает информацию о сети криптовалюты
   * @param currency Символ криптовалюты
   * @returns Название сети или пустая строка
   */
  static getCryptoNetworkInfo(currency: string): string {
    if (!currency) return '';
    
    const networkMap: Record<string, string> = {
      'btc': 'Bitcoin',
      'eth': 'Ethereum',
      'usdterc20': 'Ethereum (ERC-20)',
      'usdttrc20': 'TRON (TRC-20)',
      'usdtbsc': 'Binance Smart Chain (BEP-20)',
      'usdtsol': 'Solana',
      'usdtton': 'TON',
      'usdtmatic': 'Polygon',
      'usdtarb': 'Arbitrum',
      'bnb': 'Binance Chain',
      'bnbbsc': 'Binance Smart Chain',
      'ton': 'TON',
      'sol': 'Solana',
      'matic': 'Polygon',
      'arb': 'Arbitrum',
      'avax': 'Avalanche',
      'xrp': 'Ripple',
      'doge': 'Dogecoin',
      'shib': 'Ethereum (ERC-20)',
      'ltc': 'Litecoin',
      'trx': 'TRON',
      'busd': 'Binance USD (ERC-20)',
      'dai': 'Ethereum (ERC-20)',
      'ape': 'Ethereum (ERC-20)',
    };
    
    return networkMap[currency.toLowerCase()] || 'Неизвестная сеть';
  }
}
