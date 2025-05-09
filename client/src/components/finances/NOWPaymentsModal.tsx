import React, { useState, useEffect } from 'react';
import { ArrowRight, Check, Copy, ExternalLink, Coins, RefreshCw, Loader2 } from 'lucide-react';
import { formatCurrency, cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { QRCodeSVG } from 'qrcode.react';

// Интерфейс для криптовалюты
interface CryptoCurrency {
  currency: string;
  min_amount: number;
  name: string;
  icon?: string;
  description?: string;
}

import { 
  FaBitcoin, 
  FaEthereum, 
  FaDollarSign,
  FaCoins,
} from 'react-icons/fa';

import {
  SiLitecoin,
  SiDogecoin,
  SiTether,
  SiBinance,
  SiSolana,
  SiCardano,
  SiRipple,
  SiPolkadot,
  SiPolygon,
  SiChainlink,
  SiStellar,
  SiDash,
  SiZcash,
  SiMonero,
  SiIota,
} from 'react-icons/si';

// Функция для получения иконки криптовалюты
const getCryptoIcon = (currency: string) => {
  currency = currency.toLowerCase();
  
  switch (currency) {
    case 'btc': return <FaBitcoin className="text-[#F7931A]" />;
    case 'eth': return <FaEthereum className="text-[#627EEA]" />;
    case 'ltc': return <SiLitecoin className="text-[#BFBBBB]" />;
    case 'doge': return <SiDogecoin className="text-[#C2A633]" />;
    case 'usdt': return <SiTether className="text-[#26A17B]" />;
    case 'bnb': return <SiBinance className="text-[#F3BA2F]" />;
    case 'sol': return <SiSolana className="text-[#14F195]" />;
    case 'ada': return <SiCardano className="text-[#0033AD]" />;
    case 'xrp': return <SiRipple className="text-[#23292F]" />;
    case 'dot': return <SiPolkadot className="text-[#E6007A]" />;
    case 'usdc': return <FaDollarSign className="text-[#2775CA]" />;
    case 'avax': return <FaCoins className="text-[#E84142]" />;
    case 'matic': return <SiPolygon className="text-[#8247E5]" />;
    case 'bch': return <FaBitcoin className="text-[#8DC351]" />;
    case 'link': return <SiChainlink className="text-[#2A5ADA]" />;
    case 'xlm': return <SiStellar className="text-[#14B6E7]" />;
    case 'uni': return <FaCoins className="text-[#FF007A]" />;
    case 'busd': return <FaDollarSign className="text-[#F0B90B]" />;
    case 'etc': return <FaEthereum className="text-[#328332]" />;
    
    // Дополнительные криптовалюты
    case 'dash': return <SiDash className="text-[#008CE7]" />;
    case 'zec': return <SiZcash className="text-[#ECB244]" />;
    case 'xmr': return <SiMonero className="text-[#FF6600]" />;
    case 'trx': return <FaCoins className="text-[#FF0013]" />;
    case 'xem': return <FaCoins className="text-[#67B7D3]" />;
    case 'iota': return <SiIota className="text-[#0FC1B7]" />;
    case 'atom': return <FaCoins className="text-[#2E3148]" />;
    case 'neo': return <FaCoins className="text-[#58BF00]" />;
    case 'waves': return <FaCoins className="text-[#0155FF]" />;
    case 'vet': return <FaCoins className="text-[#15BDFF]" />;
    case 'dcr': return <FaCoins className="text-[#2ED6A1]" />;
    case 'xtz': return <span className="font-bold text-[#A6E000]">XTZ</span>;
    case 'xvg': return <span className="font-bold text-[#00CBFF]">XVG</span>;
    case 'zrx': return <span className="font-bold text-[#302C2C]">ZRX</span>;
    case 'bsv': return <span className="font-bold text-[#EAB300]">BSV</span>;
    case 'mkr': return <span className="font-bold text-[#1AAB9B]">MKR</span>;
    case 'bat': return <span className="font-bold text-[#FF4724]">BAT</span>;
    case 'ont': return <span className="font-bold text-[#32A4BE]">ONT</span>;
    case 'qtum': return <span className="font-bold text-[#2E9AD0]">QTUM</span>;
    case 'algo': return <span className="font-bold text-[#000000]">ALGO</span>;
    case 'icx': return <span className="font-bold text-[#1FC5C9]">ICX</span>;
    case 'zil': return <span className="font-bold text-[#49C1BF]">ZIL</span>;
    case 'omg': return <span className="font-bold text-[#101010]">OMG</span>;
    case 'dgb': return <span className="font-bold text-[#002352]">DGB</span>;
    case 'kmd': return <span className="font-bold text-[#326464]">KMD</span>;
    case 'rvn': return <span className="font-bold text-[#384182]">RVN</span>;
    case 'bnty': return <span className="font-bold text-[#FD103A]">BNTY</span>;
    case 'usdt_erc20': return <SiTether className="text-[#26A17B]" />;
    case 'usdt_trc20': return <SiTether className="text-[#26A17B]" />;
    case 'usdt_bep20': return <SiTether className="text-[#26A17B]" />;
    case 'usdt_sol': return <SiTether className="text-[#26A17B]" />;
    case 'usdt_ton': return <SiTether className="text-[#26A17B]" />;
    
    default: return <span className="font-bold">{currency.toUpperCase()}</span>;
  }
};

// Описания криптовалют
const getCryptoDescription = (currency: string) => {
  currency = currency.toLowerCase();
  
  switch (currency) {
    case 'btc': return 'Оригинальная и самая популярная криптовалюта';
    case 'eth': return 'Популярная платформа для децентрализованных приложений';
    case 'ltc': return 'Более быстрая и дешевая версия Bitcoin';
    case 'doge': return 'Популярная мем-криптовалюта';
    case 'usdt': return 'Стейблкоин, привязанный к доллару США';
    case 'bnb': return 'Нативная монета экосистемы Binance';
    case 'sol': return 'Высокопроизводительный блокчейн для Dapps';
    case 'ada': return 'Криптовалюта платформы Cardano';
    case 'xrp': return 'Быстрые и дешевые международные переводы';
    case 'dot': return 'Соединяет разные блокчейны в единую сеть';
    case 'usdc': return 'Стейблкоин от Circle и Coinbase';
    case 'avax': return 'Платформа для смарт-контрактов с высокой пропускной способностью';
    case 'matic': return 'Решение для масштабирования Ethereum (Polygon)';
    case 'bch': return 'Форк Bitcoin с увеличенным размером блока';
    case 'link': return 'Децентрализованная сеть оракулов';
    case 'xlm': return 'Платформа для международных платежей';
    case 'uni': return 'Токен децентрализованной биржи Uniswap';
    case 'dash': return 'Ориентирована на конфиденциальность и скорость';
    case 'zec': return 'Криптовалюта с высоким уровнем конфиденциальности';
    case 'xmr': return 'Криптовалюта с максимальной конфиденциальностью';
    case 'trx': return 'Платформа для распределенных приложений TRON';
    case 'usdt_erc20': return 'Tether на сети Ethereum';
    case 'usdt_trc20': return 'Tether на сети TRON';
    case 'usdt_bep20': return 'Tether на сети Binance Smart Chain';
    case 'usdt_sol': return 'Tether на сети Solana';
    case 'usdt_ton': return 'Tether на сети TON';
    default: return 'Криптовалюта';
  }
};

// Функция форматирования статуса платежа
const formatStatus = (status: string) => {
  switch (status.toLowerCase()) {
    case 'waiting': return <span className="text-yellow-500 font-medium">Ожидание платежа</span>;
    case 'confirming': return <span className="text-blue-500 font-medium">Подтверждение</span>;
    case 'confirmed': return <span className="text-green-500 font-medium">Подтверждён</span>;
    case 'sending': return <span className="text-blue-500 font-medium">Отправка</span>;
    case 'finished': return <span className="text-green-500 font-medium">Завершён</span>;
    case 'failed': return <span className="text-red-500 font-medium">Ошибка</span>;
    case 'refunded': return <span className="text-yellow-500 font-medium">Возвращён</span>;
    case 'expired': return <span className="text-gray-500 font-medium">Истёк</span>;
    default: return <span className="text-gray-400">{status}</span>;
  }
};

// Резервный список криптовалют на случай ошибки при загрузке
const FALLBACK_CURRENCIES: CryptoCurrency[] = [
  { 
    currency: 'btc', 
    name: 'Bitcoin', 
    min_amount: 0.0005,
    description: 'Оригинальная криптовалюта'
  },
  { 
    currency: 'eth', 
    name: 'Ethereum', 
    min_amount: 0.01,
    description: 'Популярная платформа для dApps'
  },
  { 
    currency: 'usdt', 
    name: 'Tether (USDT)', 
    min_amount: 10,
    description: 'Стейблкоин, привязанный к USD'
  },
  { 
    currency: 'usdt_trc20', 
    name: 'Tether (USDT TRC20)', 
    min_amount: 10,
    description: 'USDT на блокчейне TRON'
  },
  { 
    currency: 'usdt_bep20', 
    name: 'Tether (USDT BEP20)', 
    min_amount: 10,
    description: 'USDT на Бинанс Смарт Чейн'
  }
];

// Интерфейс для данных платежа
interface PaymentData {
  paymentId: string;
  paymentAmount: string;
  payCurrency: string;
  paymentAddress: string;
  paymentUrl: string;
  qrCode?: string;
  status: string;
  orderId: string;
  createdAt: string;
  expireAt?: string;
}

interface NOWPaymentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (transactionId: string) => void;
  amount: number; // Сумма в USD
  selectedCurrency?: string; // Предварительно выбранная валюта
}

const PaymentStep = {
  SELECT_CURRENCY: 0,
  PAYMENT_DETAILS: 1,
  CONFIRMATION: 2
};

export const NOWPaymentsModal: React.FC<NOWPaymentsModalProps> = ({ 
  isOpen, 
  onClose, 
  onSuccess, 
  amount,
  selectedCurrency: initialCurrency
}) => {
  // Состояние
  const [step, setStep] = useState(PaymentStep.SELECT_CURRENCY);
  const [selectedCurrency, setSelectedCurrency] = useState(initialCurrency || 'btc');
  const [loading, setLoading] = useState(false);
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [statusCheckInterval, setStatusCheckInterval] = useState<NodeJS.Timeout | null>(null);
  const [cryptocurrencies, setCryptocurrencies] = useState<CryptoCurrency[]>([]);
  const [loadingCurrencies, setLoadingCurrencies] = useState(false);
  const [loadingError, setLoadingError] = useState(false);
  
  // Функция для сохранения данных платежа в localStorage с привязкой к пользователю
  const savePaymentDataToLocalStorage = (data: PaymentData) => {
    if (!data) return;
    
    // Получаем ID текущего пользователя
    const userId = localStorage.getItem('currentUserId');
    
    // Если ID пользователя существует, создаем уникальный ключ для хранения
    if (userId) {
      localStorage.setItem(`payment_data_${userId}`, JSON.stringify(data));
      localStorage.setItem(`payment_timestamp_${userId}`, String(Date.now()));
      console.log(`Данные платежа сохранены для пользователя ${userId}`);
    } else {
      console.warn('Не удалось получить ID пользователя для сохранения данных платежа');
    }
  };
  
  // Функция для восстановления данных платежа из localStorage
  const restorePaymentDataFromLocalStorage = () => {
    try {
      // Получаем ID текущего пользователя
      const userId = localStorage.getItem('currentUserId');
      
      if (!userId) {
        console.warn('Не удалось получить ID пользователя для восстановления данных платежа');
        return;
      }
      
      // Используем ключи, привязанные к пользователю
      const storedPaymentData = localStorage.getItem(`payment_data_${userId}`);
      const timestamp = localStorage.getItem(`payment_timestamp_${userId}`);
      
      console.log(`Проверка сохраненных данных платежа для пользователя ${userId}: ${Boolean(storedPaymentData)}`);
      
      // Если данных нет или прошло больше 24 часов, не восстанавливаем
      if (!storedPaymentData || !timestamp) return;
      
      const storedTime = parseInt(timestamp);
      const now = Date.now();
      const twentyFourHours = 24 * 60 * 60 * 1000;
      
      // Если прошло больше 24 часов, удаляем данные
      if (now - storedTime > twentyFourHours) {
        localStorage.removeItem(`payment_data_${userId}`);
        localStorage.removeItem(`payment_timestamp_${userId}`);
        return;
      }
      
      // Восстанавливаем данные
      const parsedData = JSON.parse(storedPaymentData) as PaymentData;
      
      if (parsedData && parsedData.paymentAddress) {
        console.log(`Восстановлены данные платежа для пользователя ${userId}:`, parsedData);
        setPaymentData(parsedData);
        setStep(PaymentStep.PAYMENT_DETAILS);
        
        // Запускаем проверку статуса
        const interval = setInterval(async () => {
          await checkPaymentStatus(parsedData.paymentId);
        }, 15000);
        
        setStatusCheckInterval(interval);
      }
    } catch (error) {
      console.error('Ошибка при восстановлении данных платежа:', error);
    }
  };
  
  // Загрузка списка доступных криптовалют
  const loadCryptocurrencies = async () => {
    try {
      setLoadingCurrencies(true);
      setLoadingError(false);
      
      // Сначала пробуем получить популярные криптовалюты с иконками
      const response = await fetch('/api/payments/popular-cryptocurrencies');
      
      if (!response.ok) {
        throw new Error('Не удалось загрузить список криптовалют');
      }
      
      const data = await response.json();
      
      // Добавляем описания к валютам
      const enhancedData = data.map((currency: CryptoCurrency) => ({
        ...currency,
        description: getCryptoDescription(currency.currency)
      }));
      
      setCryptocurrencies(enhancedData);
    } catch (error) {
      console.error('Ошибка при загрузке криптовалют:', error);
      setLoadingError(true);
      setCryptocurrencies(FALLBACK_CURRENCIES);
      
      toast({
        title: 'Ошибка',
        description: 'Не удалось загрузить список криптовалют. Используются стандартные опции.',
        variant: 'destructive'
      });
    } finally {
      setLoadingCurrencies(false);
    }
  };

  // Функция создания платежа
  const createPayment = async (currencyOverride?: string) => {
    try {
      setLoading(true);
      
      // Используем переданную валюту или выбранную в интерфейсе
      const paymentCurrency = currencyOverride || selectedCurrency;
      
      const response = await fetch('/api/payments/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: parseInt(localStorage.getItem('currentUserId') || '0'), // Получаем ID текущего пользователя из localStorage
          amount,
          currency: paymentCurrency
        })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Ошибка при создании платежа');
      }
      
      const data = await response.json();
      
      // Форматируем данные для отображения
      const paymentInfo: PaymentData = {
        paymentId: data.payment_id || data.paymentId,
        paymentAmount: data.pay_amount || data.paymentAmount,
        payCurrency: data.pay_currency || data.payCurrency,
        paymentAddress: data.pay_address || data.paymentAddress,
        paymentUrl: data.invoice_url || data.pay_address || data.paymentUrl,
        qrCode: data.pay_address || data.paymentAddress,
        status: data.payment_status || data.status || 'waiting',
        orderId: data.order_id || data.orderId || Date.now().toString(),
        createdAt: new Date().toISOString(),
        expireAt: data.expires_at || data.expireAt || new Date(Date.now() + 30 * 60 * 1000).toISOString()
      };
      
      setPaymentData(paymentInfo);
      setStep(PaymentStep.PAYMENT_DETAILS);
      
      // Сохраняем данные в localStorage
      savePaymentDataToLocalStorage(paymentInfo);
      
      // Настраиваем проверку статуса платежа
      const interval = setInterval(async () => {
        await checkPaymentStatus(paymentInfo.paymentId);
      }, 5000); // Проверяем каждые 5 секунд
      
      setStatusCheckInterval(interval);
    } catch (error) {
      console.error('Ошибка при создании платежа:', error);
      toast({
        title: 'Ошибка',
        description: error instanceof Error ? error.message : 'Не удалось создать платеж',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Функция проверки статуса платежа
  const checkPaymentStatus = async (paymentId: string) => {
    try {
      console.log(`Проверка статуса платежа ${paymentId}...`);
      const response = await fetch(`/api/payments/status/${paymentId}`);
      
      if (!response.ok) {
        console.error(`Ошибка при получении статуса платежа: ${response.status}`);
        return;
      }
      
      const data = await response.json();
      console.log(`Получен статус платежа:`, data);
      
      if (!paymentData) {
        console.error('Нет данных о платеже в компоненте');
        return;
      }
      
      // Проверяем, изменился ли статус
      const statusChanged = paymentData.status !== data.status;
      console.log(`Текущий статус: ${paymentData.status}, новый статус: ${data.status}, изменения: ${statusChanged}`);
      
      // Проверяем, является ли новый статус финальным
      const isFinished = ['finished', 'confirmed', 'complete', 'successful'].includes(data.status.toLowerCase());
      console.log(`Статус завершения: ${isFinished}`);
      
      // Обновляем статус
      setPaymentData(prev => {
        if (!prev) return null;
        
        const updatedData = { ...prev, status: data.status };
        console.log('Обновлены данные платежа:', updatedData);
        
        // Сохраняем обновленный статус в localStorage
        savePaymentDataToLocalStorage(updatedData);
        
        return updatedData;
      });
      
      // Если статус указывает на завершение платежа
      if (['finished', 'confirmed', 'complete', 'successful'].includes(data.status.toLowerCase())) {
        if (statusCheckInterval) {
          clearInterval(statusCheckInterval);
          setStatusCheckInterval(null);
        }
        
        // Удаляем данные платежа из localStorage, так как он уже завершен
        const userId = localStorage.getItem('currentUserId');
        if (userId) {
          localStorage.removeItem(`payment_data_${userId}`);
          localStorage.removeItem(`payment_timestamp_${userId}`);
          console.log(`Удалены данные платежа для пользователя ${userId}`);
        }
        
        // Для обратной совместимости также удаляем старые ключи
        localStorage.removeItem('lastPaymentData');
        localStorage.removeItem('lastPaymentTimestamp');
        
        // Переходим к экрану подтверждения
        setStep(PaymentStep.CONFIRMATION);
        
        // Обновляем баланс пользователя через API
        try {
          // Получаем текущий ID пользователя
          const userId = localStorage.getItem('currentUserId');
          
          if (!userId) {
            console.error('Не удалось получить ID пользователя из localStorage');
            return;
          }
          
          // Используем существующий API эндпоинт для получения данных пользователя
          fetch(`/api/v2/users/${userId}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
            }
          }).then(response => {
            if (response.ok) {
              return response.json();
            }
            throw new Error('Не удалось получить обновленные данные пользователя');
          }).then(userData => {
            console.log('Данные пользователя успешно получены после пополнения', userData);
            
            // Обновляем данные в локальном хранилище
            try {
              // Обновляем информацию о пользователе в localStorage
              localStorage.setItem('userData', JSON.stringify(userData));
              
              // Также генерируем событие обновления данных
              const event = new CustomEvent('userDataUpdated', { detail: userData });
              window.dispatchEvent(event);
            } catch (e) {
              console.error('Ошибка при обновлении локальных данных:', e);
            }
          }).catch(error => {
            console.error('Ошибка при обновлении данных пользователя:', error);
          });
        } catch (error) {
          console.error('Ошибка при обновлении данных пользователя:', error);
        }
        
        // Вызываем onSuccess для обновления транзакций
        if (paymentData) {
          onSuccess(paymentData.orderId);
        }
        
        // Уведомляем о успехе
        toast({
          title: '✅ Успешное пополнение!',
          description: `Ваш баланс пополнен на $${amount}`,
          variant: 'default',
          className: 'bg-[#142017] border-[#36DE9A] text-white',
          duration: 5000 // Показываем уведомление 5 секунд
        });
        
        // Задержка, чтобы пользователь увидел уведомление
        setTimeout(() => {
          // Закрываем модальное окно после успешного пополнения
          onClose();
        }, 3000);
      }
      
      // Если статус указывает на ошибку или истечение времени
      if (['failed', 'expired', 'refunded', 'error'].includes(data.status.toLowerCase())) {
        if (statusCheckInterval) {
          clearInterval(statusCheckInterval);
          setStatusCheckInterval(null);
        }
        
        // Удаляем данные платежа из localStorage, так как он завершился с ошибкой
        const userId = localStorage.getItem('currentUserId');
        if (userId) {
          localStorage.removeItem(`payment_data_${userId}`);
          localStorage.removeItem(`payment_timestamp_${userId}`);
          console.log(`Удалены данные платежа для пользователя ${userId} (платеж завершился с ошибкой)`);
        }
        
        // Для обратной совместимости также удаляем старые ключи
        localStorage.removeItem('lastPaymentData');
        localStorage.removeItem('lastPaymentTimestamp');
        
        toast({
          title: 'Не удалось обработать платеж',
          description: 'Попробуйте создать новый платеж',
          variant: 'destructive'
        });
        
        // Возвращаемся к выбору валюты
        setStep(PaymentStep.SELECT_CURRENCY);
      }
    } catch (error) {
      console.error('Ошибка при проверке статуса платежа:', error);
    }
  };
  
  // Копирование адреса в буфер обмена
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Скопировано',
      description: 'Адрес скопирован в буфер обмена',
      variant: 'default'
    });
  };
  
  // Получаем информацию о выбранной валюте
  const selectedCurrencyInfo = cryptocurrencies.find(
    c => c.currency.toLowerCase() === selectedCurrency.toLowerCase()
  );

  // Загружаем список криптовалют при открытии модального окна
  useEffect(() => {
    if (isOpen) {
      loadCryptocurrencies();
      
      // Если начальная валюта была передана, сразу переходим к созданию платежа
      if (initialCurrency) {
        createPayment(initialCurrency);
      } else {
        // Пробуем восстановить данные платежа из localStorage
        restorePaymentDataFromLocalStorage();
      }
    } else {
      // Очищаем интервал проверки статуса при закрытии модального окна
      if (statusCheckInterval) {
        clearInterval(statusCheckInterval);
        setStatusCheckInterval(null);
      }
      
      // Сбрасываем данные платежа
      setPaymentData(null);
      setStep(PaymentStep.SELECT_CURRENCY);
    }
  }, [isOpen, initialCurrency]);

  // Отслеживаем изменения в статусе платежа
  useEffect(() => {
    // Если статус платежа изменился на завершенный, автоматически переходим к экрану подтверждения
    if (paymentData && ['finished', 'confirmed', 'complete', 'successful'].includes(paymentData.status.toLowerCase())) {
      console.log(`Обнаружен успешный статус платежа в useEffect: ${paymentData.status}`);
      setStep(PaymentStep.CONFIRMATION);
    }
  }, [paymentData?.status]);

  // Очищаем интервал при размонтировании компонента
  useEffect(() => {
    return () => {
      if (statusCheckInterval) {
        clearInterval(statusCheckInterval);
      }
    };
  }, [statusCheckInterval]);

  // Если модальное окно закрыто, не рендерим его
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70">
      <div className="bg-[#171E23] rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto overflow-x-hidden">
        <div className="p-6">
          {/* Заголовок */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <Coins className="w-6 h-6 text-[#36DE9A] mr-2" />
              <h3 className="text-lg font-semibold">Пополнение баланса криптовалютой</h3>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
              ✕
            </button>
          </div>
          
          {/* Шаги оплаты */}
          <div className="flex items-center mb-6">
            <div className={cn(
              "flex items-center justify-center w-8 h-8 rounded-full border",
              step >= PaymentStep.SELECT_CURRENCY ? "bg-[#36DE9A] border-[#36DE9A] text-black" : "border-gray-500 text-gray-500"
            )}>
              1
            </div>
            <div className={cn(
              "flex-1 h-0.5 mx-2",
              step >= PaymentStep.PAYMENT_DETAILS ? "bg-[#36DE9A]" : "bg-gray-500"
            )}></div>
            <div className={cn(
              "flex items-center justify-center w-8 h-8 rounded-full border",
              step >= PaymentStep.PAYMENT_DETAILS ? "bg-[#36DE9A] border-[#36DE9A] text-black" : "border-gray-500 text-gray-500"
            )}>
              2
            </div>
            <div className={cn(
              "flex-1 h-0.5 mx-2",
              step >= PaymentStep.CONFIRMATION ? "bg-[#36DE9A]" : "bg-gray-500"
            )}></div>
            <div className={cn(
              "flex items-center justify-center w-8 h-8 rounded-full border",
              step >= PaymentStep.CONFIRMATION ? "bg-[#36DE9A] border-[#36DE9A] text-black" : "border-gray-500 text-gray-500"
            )}>
              3
            </div>
          </div>
          
          {/* Информация о платеже */}
          <div className="bg-[#1A2023] rounded-xl border border-[#252F33] p-4 mb-4">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>Сумма пополнения:</span>
              <span className="font-semibold text-white">{formatCurrency(amount)}</span>
            </div>
            
            {paymentData && (
              <div className="flex justify-between text-sm text-gray-400">
                <span>К оплате:</span>
                <span className="font-semibold text-white">
                  {paymentData.paymentAmount} {paymentData.payCurrency}
                </span>
              </div>
            )}
          </div>
          
          {/* Шаг 1: Выбор валюты */}
          {step === PaymentStep.SELECT_CURRENCY && (
            <div>
              <h4 className="text-base font-medium text-gray-400 mb-3">Выберите криптовалюту для оплаты</h4>
              
              {loadingCurrencies ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <Loader2 className="w-8 h-8 text-[#36DE9A] animate-spin mb-2" />
                  <p className="text-sm text-gray-400">Загрузка доступных криптовалют...</p>
                </div>
              ) : loadingError ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="flex items-center mb-2">
                    <RefreshCw className="w-5 h-5 text-[#36DE9A] mr-2" />
                    <button 
                      onClick={loadCryptocurrencies}
                      className="text-[#36DE9A] text-sm hover:underline"
                    >
                      Попробовать снова
                    </button>
                  </div>
                  <p className="text-sm text-gray-400">Показаны стандартные криптовалюты</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto mb-6">
                  {cryptocurrencies.map(currency => (
                    <div 
                      key={currency.currency}
                      className={cn(
                        "flex items-center p-3 rounded-lg cursor-pointer transition-colors",
                        selectedCurrency === currency.currency.toLowerCase()
                          ? "bg-[#0D3624] border border-[#36DE9A]"
                          : "bg-[#1A2023] border border-[#252F33] hover:border-gray-400"
                      )}
                      onClick={() => setSelectedCurrency(currency.currency.toLowerCase())}
                    >
                      <div className="w-10 h-10 rounded-full bg-[#252F33] flex items-center justify-center mr-3 text-xl">
                        {getCryptoIcon(currency.currency)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{currency.name}</span>
                          {selectedCurrency === currency.currency.toLowerCase() && (
                            <Check className="w-5 h-5 text-[#36DE9A]" />
                          )}
                        </div>
                        <div className="text-sm text-gray-400">{currency.description || getCryptoDescription(currency.currency)}</div>
                        <div className="text-xs text-gray-500 mt-1">Мин. сумма: {currency.min_amount} {currency.currency.toUpperCase()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <button
                onClick={() => createPayment()}
                disabled={loading || loadingCurrencies}
                className="flex items-center justify-center w-full py-3 px-4 bg-[#36DE9A] text-black font-medium rounded-lg hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Создание платежа...' : 'Продолжить'}
                {!loading && <ArrowRight className="w-4 h-4 ml-2" />}
              </button>
            </div>
          )}
          
          {/* Шаг 2: Детали платежа */}
          {step === PaymentStep.PAYMENT_DETAILS && paymentData && (
            <>
              <h4 className="text-base font-medium text-gray-400 mb-3">Оплатите счет</h4>
              
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-white rounded-lg">
                  <QRCodeSVG value={paymentData.paymentAddress} size={160} />
                </div>
              </div>
              
              <div className="space-y-4 mb-6">
                <div className="bg-[#1A2023] rounded-lg border border-[#252F33] p-3">
                  <div className="text-sm text-gray-400 mb-1">Адрес {paymentData.payCurrency} для оплаты:</div>
                  <div className="flex items-center">
                    <div className="flex-1 text-sm break-all mr-2">{paymentData.paymentAddress}</div>
                    <button 
                      onClick={() => copyToClipboard(paymentData.paymentAddress)}
                      className="p-1 rounded hover:bg-[#252F33] transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between bg-[#1A2023] rounded-lg border border-[#252F33] p-3">
                  <div className="text-sm">
                    <div className="text-gray-400">Статус:</div>
                    <div>{formatStatus(paymentData.status)}</div>
                  </div>
                  
                  <a 
                    href={paymentData.paymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center text-sm text-[#36DE9A] hover:text-opacity-80 transition-colors"
                  >
                    Оплатить через браузер
                    <ExternalLink className="w-4 h-4 ml-1" />
                  </a>
                </div>
              </div>
              
              <div className="text-sm text-gray-400 mb-4">
                Перечислите точную сумму {paymentData.paymentAmount} {paymentData.payCurrency} на указанный адрес. 
                Платеж должен быть выполнен в течение 30 минут. После подтверждения транзакции в блокчейне 
                средства будут зачислены на ваш баланс автоматически.
              </div>
              
              <div className="flex justify-center items-center mt-4 mb-2">
                <div className="flex flex-col items-center">
                  <div className="text-sm font-medium mb-2">Статус платежа: {formatStatus(paymentData?.status || 'waiting')}</div>
                  <div className="flex items-center">
                    <Loader2 className="w-5 h-5 mr-2 text-blue-400 animate-spin" />
                    <span className="text-xs text-gray-400">Отслеживание в реальном времени...</span>
                  </div>
                </div>
              </div>
            </>
          )}
          
          {/* Шаг 3: Подтверждение */}
          {step === PaymentStep.CONFIRMATION && (
            <div className="text-center py-4">
              <div className="w-20 h-20 rounded-full bg-[#0D3624] flex items-center justify-center mx-auto mb-4">
                <Check className="w-10 h-10 text-[#36DE9A]" />
              </div>
              <div className="animate-pulse mb-2">
                <span className="inline-block bg-gradient-to-r from-[#36DE9A] to-[#5D9DF8] text-transparent bg-clip-text text-xl font-bold">
                  Поздравляем!
                </span>
              </div>
              <h4 className="text-lg font-medium mb-2">Платеж успешно обработан</h4>
              <p className="text-sm text-gray-400 mb-6">
                Ваш баланс пополнен на <span className="text-[#36DE9A] font-medium">{formatCurrency(amount)}</span>. Средства уже доступны для использования.
              </p>
              <button
                onClick={onClose}
                className="flex items-center justify-center w-full py-3 px-4 bg-[#36DE9A] text-black font-medium rounded-lg hover:bg-opacity-90 transition-colors"
              >
                Закрыть
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NOWPaymentsModal;