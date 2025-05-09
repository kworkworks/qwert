import React, { useState, useEffect } from 'react';
import { Link } from 'wouter';
import Sidebar from '@/components/sidebar';
import { useTradeStore } from '@/store/trade-store';
import { useQuery, QueryClient } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { 
  ArrowUpRight, ArrowDownRight, ArrowUp, ArrowDown, CreditCard, 
  Wallet, ShieldCheck, Building, Gift, History, 
  Landmark, Coins, LandmarkIcon, UserCheck,
  BarChart4, GanttChartSquare, AreaChart, CandlestickChart, Copy,
  Check, RefreshCw, PieChart, AlertCircle, Clock, Badge
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { 
  FaCreditCard, FaQrcode, FaMobileAlt, FaUniversity, 
  FaBitcoin, FaEthereum, FaDollarSign, FaCoins
} from 'react-icons/fa';
import { 
  SiTether, SiLitecoin, SiDogecoin, SiBinance, SiSolana, 
  SiCardano, SiRipple, SiPolkadot, SiPolygon, SiChainlink, 
  SiStellar, SiDash, SiZcash, SiMonero
} from 'react-icons/si';
import { formatCurrency, cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { QRCodeSVG } from 'qrcode.react';
import CryptoIcon from '@/components/crypto/CryptoIcon';

// Import components
import PaymentModal, { PaymentOption, AmountItem, PaymentButton } from '@/components/finances/payment-modal';
import TransactionSuccess from '@/components/finances/transaction-success';
import TransactionList, { Transaction } from '@/components/finances/transaction-list';
import TransactionDetails from '@/components/finances/transaction-details';
import PromoCode from '@/components/finances/promo-code';
import CardForm, { CardData } from '@/components/finances/card-form';
import CryptoForm, { CryptoData } from '@/components/finances/crypto-form';
import BankForm, { BankData } from '@/components/finances/bank-form';
import { PayeerPaymentModal } from '@/components/finances/PayeerPaymentModal';
import NOWPaymentsModal from '@/components/finances/NOWPaymentsModal';
// WithdrawalModal больше не используется - вся логика интегрирована на страницу
import WithdrawContent from './withdraw-content';

// Компонент для отображения одной криптотранзакции с анимацией
interface TransactionItemProps {
  amount: string;
  currency: string;
  value: string;
  username: string;
  timeAgo: string;
  confirmations: number;
  status: 'pending' | 'confirmed' | 'failed';
  animate?: boolean;
}

const TransactionItem: React.FC<TransactionItemProps> = ({ 
  amount, currency, value, username, timeAgo, confirmations, status, animate = false 
}) => {
  const [isAnimating, setIsAnimating] = useState(animate);
  
  // Запускаем анимацию раз в 30 секунд для первой транзакции
  useEffect(() => {
    if (animate) {
      const interval = setInterval(() => {
        setIsAnimating(true);
        setTimeout(() => setIsAnimating(false), 3000);
      }, 30000);
      
      // Инициируем первую анимацию с небольшой задержкой после загрузки
      setTimeout(() => {
        setIsAnimating(true);
        setTimeout(() => setIsAnimating(false), 3000);
      }, 5000);
      
      return () => clearInterval(interval);
    }
  }, [animate]);
  
  const getStatusColor = () => {
    switch (status) {
      case 'confirmed': return 'text-[#36DE9A]';
      case 'pending': return 'text-[#FFB800]';
      case 'failed': return 'text-[#FF5C5C]';
      default: return 'text-gray-400';
    }
  };
  
  const getStatusIcon = () => {
    switch (status) {
      case 'confirmed': return <Check size={14} className="text-[#36DE9A]" />;
      case 'pending': return <RefreshCw size={14} className="text-[#FFB800] animate-spin" />;
      case 'failed': return <ArrowUp size={14} className="text-[#FF5C5C]" />;
      default: return null;
    }
  };
  
  return (
    <div className={`p-3 rounded-md ${isAnimating ? 'bg-[#0D3624] border border-[#36DE9A]' : 'bg-[#1A1E20] border border-[#252F33]'} transition-all duration-300`}>
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <div className={`w-8 h-8 rounded-full bg-[#252F33] flex items-center justify-center ${isAnimating ? 'animate-pulse' : ''}`}>
            <ArrowDown size={16} className="text-[#36DE9A]" />
          </div>
          <div>
            <div className="text-sm font-medium flex items-center">
              {amount} <span className="text-gray-400 ml-1">{currency}</span>
              <span className="text-xs text-gray-400 ml-2">≈ ${value}</span>
            </div>
            <div className="text-xs text-gray-500">{username}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-400 flex items-center justify-end">
            {getStatusIcon()}
            <span className={`ml-1 ${getStatusColor()}`}>
              {confirmations}/3
            </span>
          </div>
          <div className="text-xs text-gray-500">{timeAgo}</div>
        </div>
      </div>
      
      {/* Прогресс-бар для анимированного перевода */}
      {isAnimating && (
        <div className="mt-2 w-full h-1 bg-[#252F33] rounded-full overflow-hidden">
          <div 
            className="h-full bg-[#36DE9A] rounded-full" 
            style={{ width: '100%', animation: 'progressAnim 3s ease-in-out' }}
          ></div>
        </div>
      )}
    </div>
  );
};

type PaymentMethod = 'card' | 'crypto' | 'bank' | 'ewallet' | 'mobile' | 'sbp' | 'payeer';

type ActiveTab = 'deposit' | 'withdraw' | 'history' | 'promo';

interface PaymentMethodInfo {
  id: PaymentMethod;
  name: string;
  icon: React.ReactNode;
  description: string;
}

export default function FinancesPage() {
  const { currentUser } = useTradeStore();
  

  
  // Логирование данных пользователя для отладки
  useEffect(() => {
    console.log('Данные текущего пользователя:', currentUser);
    if (currentUser) {
      console.log('publicId:', currentUser.publicId);
      console.log('public_id:', (currentUser as any).public_id);
      console.log('Все ключи объекта currentUser:', Object.keys(currentUser));
    }
  }, [currentUser]);
  
  // Состояние UI
  const [activeTab, setActiveTab] = useState<ActiveTab>('deposit');
  const [amount, setAmount] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('card');
  
  // Типы криптовалют
  type CryptoType = 'btc' | 'eth' | 'bnb' | 'ton' | 'usdt_erc20' | 'usdt_trc20' | 'usdt_bep20' | 'usdt_sol' | 'usdt_ton' | 'busd';
  
  // Состояние для криптовалютного депозита
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoType>('btc');
  
  // Данные о криптовалютах для отображения
  const cryptoCurrencyData: Record<CryptoType, {
    name: string;
    address: string;
    minAmount: string;
    fee: string;
    confirmations: number;
    description: string;
  }> = {
    'btc': {
      name: 'Bitcoin',
      address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
      minAmount: '0.0005 BTC',
      fee: '0.00001 BTC',
      confirmations: 3,
      description: 'Отправьте BTC на указанный адрес. Средства будут зачислены после подтверждения транзакции в сети.'
    },
    'eth': {
      name: 'Ethereum',
      address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
      minAmount: '0.01 ETH',
      fee: '0.002 ETH',
      confirmations: 12,
      description: 'Отправьте ETH на указанный адрес. Средства будут зачислены после 12 подтверждений транзакции.'
    },
    'bnb': {
      name: 'BNB',
      address: 'bnb136ns6lfw4zs5hg4n85vdthaad7hq5m4gtkgf23',
      minAmount: '0.05 BNB',
      fee: '0.0005 BNB',
      confirmations: 15,
      description: 'Отправьте BNB на указанный адрес. Используйте только сеть BNB Smart Chain (BSC).'
    },
    'ton': {
      name: 'TON',
      address: 'UQBKOm_NKQkl9rjvI9NNwXg0pGRRQDgDcNRllKMjw5Ka0bIL',
      minAmount: '5 TON',
      fee: '0.05 TON',
      confirmations: 5,
      description: 'Отправьте TON на указанный адрес. Самая быстрая сеть для переводов с низкими комиссиями.'
    },
    'usdt_erc20': {
      name: 'USDT ERC20',
      address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
      minAmount: '20 USDT',
      fee: '10 USDT',
      confirmations: 12,
      description: 'Отправьте USDT (ERC20) на указанный адрес. Внимание: высокая комиссия сети Ethereum!'
    },
    'usdt_trc20': {
      name: 'USDT TRC20',
      address: 'TXVrjGLyHc3CdD13U9Z9BSeepEMxqGVbKk',
      minAmount: '10 USDT',
      fee: '1 USDT',
      confirmations: 6,
      description: 'Отправьте USDT (TRC20) на указанный адрес. Самая низкая комиссия среди всех сетей.'
    },
    'usdt_bep20': {
      name: 'USDT BEP20',
      address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
      minAmount: '10 USDT',
      fee: '0.5 USDT',
      confirmations: 15,
      description: 'Отправьте USDT (BEP20) на указанный адрес. Используйте только сеть Binance Smart Chain (BSC).'
    },
    'usdt_sol': {
      name: 'USDT SOL',
      address: 'DgNcT3p5U1SZuJVEJZRpsbubpXpTKgzRqXt8YAZMZxgd',
      minAmount: '10 USDT',
      fee: '0.2 USDT',
      confirmations: 32,
      description: 'Отправьте USDT (SOL) на указанный адрес. Требуется поддержка стандарта SPL.'
    },
    'usdt_ton': {
      name: 'USDT TON',
      address: 'UQD_jY9wyDmzHV2D_aqnwgR19W-21tJmdRXYPSbJK8A9tXJ1',
      minAmount: '10 USDT',
      fee: '0.1 USDT',
      confirmations: 5,
      description: 'Отправьте USDT (TON) на указанный адрес. Быстрые переводы в сети TON с низкой комиссией.'
    },
    'busd': {
      name: 'BUSD',
      address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
      minAmount: '10 BUSD',
      fee: '0.5 BUSD',
      confirmations: 15,
      description: 'Отправьте BUSD на указанный адрес. Используйте только сеть Binance Smart Chain (BSC).'
    }
  };
  
  // Состояние модальных окон
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const [paymentStep, setPaymentStep] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  
  // Данные формы
  const [formValid, setFormValid] = useState(false);
  const [cardData, setCardData] = useState<CardData | null>(null);
  const [cryptoData, setCryptoData] = useState<CryptoData | null>(null);
  const [bankData, setBankData] = useState<BankData | null>(null);

  
  // Информация о транзакции
  const [transactionId, setTransactionId] = useState('');
  

  
  const resetForm = () => {
    setPaymentStep(0);
    setAmount('');
    setFormValid(false);
    setCardData(null);
    setCryptoData(null);
    setBankData(null);
  };
  
  // Закрытие модального окна
  const handleCloseModal = () => {
    setIsPaymentModalOpen(false);
    resetForm();
  };
  
  // Обработка успешного платежа
  const handleSuccessfulPayment = (paymentId: string) => {
    console.log(`Обработка успешного платежа ID: ${paymentId}`);
    setIsPaymentModalOpen(false);
    setTransactionId(paymentId || `TX${Math.floor(Math.random() * 1000000000)}`);
    setShowSuccess(true);
    
    // Перезагрузка данных транзакций после успешного платежа
    if (currentUser?.id) {
      // Принудительно обновляем данные транзакций
      console.log('Обновление списка транзакций');
      queryClient.invalidateQueries({ queryKey: ['/api/payments/history', currentUser.id] });
    }
  };
  
  // Обработчики для Payeer
  const [isPayeerModalOpen, setIsPayeerModalOpen] = useState(false);
  
  const handleOpenPayeerModal = () => {
    setIsPayeerModalOpen(true);
  };
  
  const handleClosePayeerModal = () => {
    setIsPayeerModalOpen(false);
  };
  
  const handlePayeerSuccess = (paymentId: string) => {
    setIsPayeerModalOpen(false);
    setTransactionId(paymentId);
    setShowSuccess(true);
  };
  
  // Обработчики для NOWPayments
  const [isNOWPaymentsModalOpen, setIsNOWPaymentsModalOpen] = useState(false);
  const [nowPaymentsAmount, setNowPaymentsAmount] = useState<number>(10); // Минимальная сумма $10
  
  // Мы больше не используем модальное окно вывода
  
  // Состояния для выбора криптовалюты и отображения иконок
  const [selectedCryptoCurrency, setSelectedCryptoCurrency] = useState<string>('');
  const [availableCryptocurrencies, setAvailableCryptocurrencies] = useState<any[]>([]);
  const [loadingCryptocurrencies, setLoadingCryptocurrencies] = useState(false);
  const [showCryptoAmountInput, setShowCryptoAmountInput] = useState(false);
  
  // Загрузка списка криптовалют
  // Функция для получения иконки криптовалюты
  const getCryptoIcon = (currency: string) => {
    if (!currency) {
      return <FaCoins className="text-gray-400" />;
    }

    // Используем полную версию компонента с расширенным набором иконок
    // Раньше здесь использовалась упрощенная версия, что приводило к неправильному отображению
    currency = currency.toLowerCase();
    
    switch (currency) {
      case 'btc': return <FaBitcoin size={28} className="text-[#F7931A] drop-shadow-md" />;
      case 'eth': return <FaEthereum size={28} className="text-[#627EEA] drop-shadow-md" />;
      case 'ltc': return <SiLitecoin size={28} className="text-[#BFBBBB] drop-shadow-md" />;
      case 'doge': return <SiDogecoin size={28} className="text-[#C2A633] drop-shadow-md" />;
      case 'usdt': return <SiTether size={28} className="text-[#26A17B] drop-shadow-md" />;
      case 'bnb': return <SiBinance size={28} className="text-[#F3BA2F] drop-shadow-md" />;
      case 'sol': return <SiSolana size={28} className="text-[#14F195] drop-shadow-md" />;
      case 'ada': return <SiCardano size={28} className="text-[#0033AD] drop-shadow-md" />;
      case 'xrp': return <SiRipple size={28} className="text-[#23292F] drop-shadow-md" />;
      case 'dot': return <SiPolkadot size={28} className="text-[#E6007A] drop-shadow-md" />;
      case 'usdc': return <FaDollarSign size={28} className="text-[#2775CA] drop-shadow-md" />;
      case 'matic': return <SiPolygon size={28} className="text-[#8247E5] drop-shadow-md" />;
      case 'link': return <SiChainlink size={28} className="text-[#2A5ADA] drop-shadow-md" />;
      
      // USDT на разных сетях
      case 'usdt_erc20': case 'usdterc20': return <SiTether size={28} className="text-[#26A17B] drop-shadow-md" />;
      case 'usdt_trc20': case 'usdttrc20': return <SiTether size={28} className="text-[#26A17B] drop-shadow-md" />;
      case 'usdt_bep20': case 'usdtbsc': return <SiTether size={28} className="text-[#26A17B] drop-shadow-md" />;
      case 'usdt_ton': case 'usdtton': return <SiTether size={28} className="text-[#26A17B] drop-shadow-md" />;
      
      // Если нет совпадений, используем полный компонент как запасной вариант
      default: return <CryptoIcon currency={currency} size={28} className="drop-shadow-md" />;
    }
  };

  const loadCryptocurrencies = async () => {
    try {
      setLoadingCryptocurrencies(true);
      
      const response = await fetch('/api/payments/popular-cryptocurrencies');
      
      if (!response.ok) {
        throw new Error('Не удалось загрузить список криптовалют');
      }
      
      const data = await response.json();
      setAvailableCryptocurrencies(data);
    } catch (error) {
      console.error('Error loading cryptocurrencies:', error);
      toast({
        title: 'Ошибка',
        description: 'Не удалось загрузить список криптовалют',
        variant: 'destructive'
      });
    } finally {
      setLoadingCryptocurrencies(false);
    }
  };
  
  // Загружаем список криптовалют при монтировании компонента
  useEffect(() => {
    loadCryptocurrencies();
  }, []);
  

  
  // Обработчик выбора криптовалюты
  const handleCryptoSelect = (currency: string) => {
    setSelectedCryptoCurrency(currency);
    setShowCryptoAmountInput(true);
  };
  
  const handleOpenNOWPaymentsModal = () => {
    // Если не выбрана криптовалюта, показываем уведомление
    if (!selectedCryptoCurrency && showCryptoAmountInput) {
      toast({
        title: "Не выбрана криптовалюта",
        description: "Выберите криптовалюту для пополнения",
        variant: "destructive"
      });
      return;
    }

    const amountValue = parseFloat(amount);

    // Получаем данные о криптовалюте для отображения
    const selectedCrypto = availableCryptocurrencies.find(c => c.currency === selectedCryptoCurrency);
    const cryptoDisplayName = selectedCrypto?.name?.includes('(') ? 
      selectedCrypto?.name?.split('(')[1]?.replace(')', '') : 
      selectedCryptoCurrency;
    
    // Проверяем, что сумма введена и не меньше минимальной
    if (!amountValue || isNaN(amountValue) || amountValue < 10) {
      toast({
        title: "Недопустимая сумма",
        description: "Минимальная сумма пополнения - $10",
        variant: "destructive"
      });
      return;
    }
    
    setNowPaymentsAmount(amountValue);
    setIsNOWPaymentsModalOpen(true);
  };
  
  const handleCloseNOWPaymentsModal = () => {
    setIsNOWPaymentsModalOpen(false);
  };
  
  const handleNOWPaymentsSuccess = (paymentId: string) => {
    setIsNOWPaymentsModalOpen(false);
    setTransactionId(paymentId);
    setShowSuccess(true);
    
    // Обновляем данные о транзакциях после успешного платежа
    queryClient.invalidateQueries({ queryKey: ['/api/payments/history', currentUser?.id] });
  };
  
  // Справочные данные о методах оплаты
  const paymentMethods: PaymentMethodInfo[] = [
    { 
      id: 'payeer', 
      name: 'Payeer', 
      icon: <Wallet size={22} className="text-[#36DE9A]" />,
      description: 'Мультивалютная система, поддерживает карты, криптовалюты и другие методы. Комиссия 0%'
    },
    { 
      id: 'crypto' as PaymentMethod, 
      name: 'Криптовалюты', 
      icon: <Coins size={22} className="text-[#36DE9A]" />,
      description: 'Моментальное пополнение через криптовалюту: BTC, ETH, USDT, BNB и др. Минимальная сумма $10'
    },
  ];
  
  // Получение реальных транзакций из API
  const { data: transactionsData, isLoading: isLoadingTransactions, error: transactionsError } = useQuery({
    queryKey: ['/api/payments/history', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return { success: false, transactions: [] };
      
      const response = await fetch(`/api/payments/history/${currentUser.id}`);
      if (!response.ok) {
        throw new Error('Ошибка загрузки транзакций');
      }
      
      const data = await response.json();
      console.log('Получены данные транзакций:', data);
      return data;
    },
    enabled: !!currentUser?.id, // запрос только при наличии id пользователя
    staleTime: 1000 * 60 * 5, // кеширование на 5 минут
    refetchOnWindowFocus: false
  });
  
  // Преобразование данных от API в формат Transaction
  const transformApiTransaction = (apiTx: any): Transaction => {
    return {
      id: apiTx.id,
      type: apiTx.type || 'deposit',
      amount: typeof apiTx.amount === 'number' ? apiTx.amount : parseFloat(apiTx.amount || '0'),
      status: apiTx.status || 'pending',
      date: apiTx.date ? new Date(apiTx.date) : new Date(),
      method: apiTx.method,
      methodDetails: apiTx.methodDetails,
      cryptoAmount: apiTx.cryptoAmount,
      cryptoType: apiTx.cryptoType,
      fee: apiTx.fee,
      orderId: apiTx.orderId  // Добавляем поддержку orderId для деталей платежа
    };
  };
  
  // Получение трансформированных транзакций
  const transactions: Transaction[] = React.useMemo(() => {
    if (!transactionsData || !transactionsData.success) {
      console.log('Ошибка в данных транзакций или нет флага success', transactionsData);
      return [];
    }
    
    console.log('Преобразование транзакций:', transactionsData.transactions?.length || 0, 'транзакций');
    const result = (transactionsData.transactions || []).map(transformApiTransaction);
    console.log('Результат преобразования:', result.length, 'транзакций');
    return result;
  }, [transactionsData]);
  
  // Обработчики форм оплаты
  const handleCardFormValidityChange = (isValid: boolean, data: CardData) => {
    setFormValid(isValid);
    setCardData(data);
  };
  
  const handleCryptoFormValidityChange = (isValid: boolean, data: CryptoData) => {
    setFormValid(isValid);
    setCryptoData(data);
  };
  
  const handleBankFormValidityChange = (isValid: boolean, data: BankData) => {
    setFormValid(isValid);
    setBankData(data);
  };
  
  // Обработчик перевода между счетом и сейфом
  const handleSafeTransfer = (type: 'to_safe' | 'from_safe', amount: number) => {
    // Здесь должна быть логика для обработки перевода
    // Для демо добавим транзакцию в историю
    const newTransaction: Transaction = {
      id: Math.floor(Math.random() * 1000) + 8,
      type: type === 'to_safe' ? 'safe_in' : 'safe_out',
      amount,
      status: 'completed',
      date: new Date(),
      fee: 0
    };
    
    // Добавление новой транзакции в историю (имитация)
    console.log('Создана транзакция:', newTransaction);
    
    // Показать сообщение об успешном переводе
    alert(type === 'to_safe' 
      ? `${formatCurrency(amount)} успешно переведено в сейф` 
      : `${formatCurrency(amount)} успешно переведено на торговый счет`);
  };
  
  // Обработчик активации промокода
  const handlePromoActivation = async (code: string): Promise<{success: boolean, message: string, amount?: number}> => {
    // Имитация запроса к серверу
    return new Promise((resolve) => {
      setTimeout(() => {
        // Тестовые данные, в реальном приложении здесь должен быть запрос к API
        if (code === 'WELCOME50') {
          resolve({
            success: true,
            message: 'Промокод успешно активирован! Вы получили 50 USD на ваш счет.',
            amount: 50
          });
        } else if (code === 'BONUS100') {
          resolve({
            success: true,
            message: 'Промокод успешно активирован! Вы получили 100 USD на ваш счет.',
            amount: 100
          });
        } else {
          resolve({
            success: false,
            message: 'Неверный промокод или срок его действия истек.'
          });
        }
      }, 1000);
    });
  };
  
  // Получение соответствующего контента для рендеринга в соответствии с активной вкладкой
  const renderTabContent = () => {
    switch (activeTab) {
      case 'deposit':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-[#1A2023] to-[#171E21] rounded-xl border border-[#252F33] p-5 shadow-md">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-300">Доступно на счете</span>
                  <div className="w-8 h-8 rounded-full bg-[#0D3624] flex items-center justify-center shadow-md shadow-[#36DE9A]/5">
                    <BarChart4 className="w-4 h-4 text-[#36DE9A]" />
                  </div>
                </div>
                <div className="text-2xl font-semibold text-white">{formatCurrency(currentUser?.balance || 0)}</div>
                <div className="text-xs text-gray-500 mt-1">Баланс торгового счета</div>
              </div>
              
              <div className="bg-gradient-to-br from-[#1A2023] to-[#171E21] rounded-xl border border-[#252F33] p-5 shadow-md">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-300">Общий баланс</span>
                  <div className="w-8 h-8 rounded-full bg-[#0D3624] flex items-center justify-center shadow-md shadow-[#36DE9A]/5">
                    <CandlestickChart className="w-4 h-4 text-[#36DE9A]" />
                  </div>
                </div>
                <div className="text-2xl font-semibold text-white">{formatCurrency(currentUser?.balance || 0)}</div>
                <div className="text-xs text-gray-500 mt-1">Сумма всех активов</div>
              </div>
            </div>
            

            <div className="bg-[#1A2023] rounded-xl border border-[#252F33] p-5">
              <h3 className="text-lg font-semibold mb-4">Пополнение криптовалютой</h3>
              
              <div className="p-5 rounded-lg bg-[#171E21] border border-[#252F33]">
                <div className="space-y-4">
                  <div className="border-b border-[#252F33] pb-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Coins size={24} className="text-[#36DE9A]" />
                      <div className="font-medium">Криптовалюты</div>
                    </div>
                    <div className="text-sm text-gray-400">Криптовалютное пополнение</div>
                  </div>
                  
                  {!showCryptoAmountInput ? (
                    <div className="space-y-4 text-center">
                      <div className="text-sm text-gray-400 mb-3">Выберите криптовалюту для пополнения</div>
                      
                      {loadingCryptocurrencies ? (
                        <div className="flex justify-center py-10">
                          <RefreshCw className="w-8 h-8 text-[#36DE9A] animate-spin" />
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-[600px] overflow-y-auto p-1">
                          {availableCryptocurrencies.map((crypto) => (
                            <button
                              key={crypto.currency}
                              className={cn(
                                "flex items-center justify-between p-3 rounded-lg transition-all w-full",
                                selectedCryptoCurrency === crypto.currency
                                  ? "bg-gradient-to-br from-[#0D3624] to-[#0A2A1D] border-2 border-[#36DE9A] shadow-lg shadow-[#36DE9A]/20 scale-[1.02] relative z-10"
                                  : "bg-gradient-to-br from-[#13181B] to-[#0D1113] border border-[#252F33] hover:border-[#36DE9A] hover:from-[#1D2328] hover:to-[#181F23] shadow-md hover:scale-[1.01]"
                              )}
                              onClick={() => handleCryptoSelect(crypto.currency)}
                            >
                              <div className="flex items-center">
                                <div className={cn(
                                  "w-10 h-10 rounded-full flex items-center justify-center mr-3 shadow-xl transition-all",
                                  selectedCryptoCurrency === crypto.currency 
                                    ? "bg-gradient-to-br from-[#36DE9A]/20 to-[#36DE9A]/10 border border-[#36DE9A]"
                                    : "bg-gradient-to-br from-[#1D2328] to-[#131819] border border-gray-800"
                                )}>
                                  {getCryptoIcon(crypto.currency)}
                                </div>
                                <div className="text-left">
                                  <div className={cn(
                                    "text-sm font-bold drop-shadow-md",
                                    selectedCryptoCurrency === crypto.currency
                                      ? "bg-clip-text text-transparent bg-gradient-to-r from-[#36DE9A] via-emerald-300 to-teal-200"
                                      : "text-white"
                                  )}>{crypto.name}</div>
                                </div>
                              </div>
                              <div className="flex flex-col text-right">
                                <div className={cn(
                                  "text-xs font-medium",
                                  selectedCryptoCurrency === crypto.currency
                                    ? "bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-300 drop-shadow-sm"
                                    : "text-gray-300"
                                )}>Мин.: ${crypto.min_amount}</div>
                                <div className="text-xs text-gray-400/80 italic tracking-wide font-light">{crypto.time || '~5 мин.'}</div>
                              </div>
                              {selectedCryptoCurrency === crypto.currency && (
                                <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-[#36DE9A] animate-pulse"></div>
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                      

                    </div>
                  ) : (
                    <div className="space-y-4 text-center">
                      <div className="flex items-center gap-2 justify-center mb-2">
                        <button 
                          className="text-[#36DE9A] hover:underline flex items-center gap-1"
                          onClick={() => {
                            setShowCryptoAmountInput(false);
                            setSelectedCryptoCurrency('');
                          }}
                        >
                          <RefreshCw size={14} />
                          Выбрать другую криптовалюту
                        </button>
                      </div>
                      
                      <div className="inline-flex items-center justify-center bg-gradient-to-br from-[#1D2328] to-[#171E21] rounded-xl px-6 py-4 border border-[#36DE9A] shadow-lg shadow-[#36DE9A]/5 backdrop-blur-sm">
                        <div className="w-16 h-16 bg-gradient-to-br from-[#1D2328] to-[#131819] rounded-full flex items-center justify-center mr-5 shadow-xl shadow-black/20 border border-[#36DE9A]/10">
                          {getCryptoIcon(selectedCryptoCurrency)}
                        </div>
                        <div className="text-left">
                          <div className="font-medium text-lg bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-200 drop-shadow">
                            {availableCryptocurrencies.find(c => c.currency === selectedCryptoCurrency)?.name?.split(' ')[0] || selectedCryptoCurrency}
                          </div>
                          <div className="text-sm mt-1 bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-300 font-semibold">
                            {availableCryptocurrencies.find(c => c.currency === selectedCryptoCurrency)?.name?.includes('(') ? 
                              availableCryptocurrencies.find(c => c.currency === selectedCryptoCurrency)?.name?.split('(')[1]?.replace(')', '') : 
                              selectedCryptoCurrency}
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-sm text-gray-400 mb-3">Введите сумму для пополнения</div>
                      
                      <div className="relative max-w-md mx-auto">
                        <input
                          type="text" 
                          placeholder="0.00" 
                          value={amount}
                          onChange={(e) => {
                            const value = e.target.value.replace(/[^\d.]/g, '');
                            if (/^\d*\.?\d{0,2}$/.test(value)) {
                              setAmount(value);
                            }
                          }}
                          className={cn(
                            "w-full bg-gradient-to-b from-[#131819] to-[#171E21] border rounded-xl px-4 py-4 focus:border-[#36DE9A] focus:outline-none text-lg text-white shadow-inner",
                            amount && parseFloat(amount) > 0 
                              ? 'border-[#36DE9A] shadow-[#36DE9A]/5' 
                              : 'border-[#252F33]'
                          )}
                        />
                        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 flex items-center">
                          <FaDollarSign size={18} className="mr-1 text-[#36DE9A]" />
                          <span>USD</span>
                        </div>
                      </div>
                      
                      <div className="flex justify-center gap-2 max-w-md mx-auto">
                        {[10, 50, 100, 500, 1000].map(presetAmount => (
                          <button
                            key={presetAmount}
                            className={cn(
                              "px-4 py-2.5 rounded-xl text-sm transition-all duration-200",
                              amount === presetAmount.toString()
                                ? "bg-gradient-to-br from-[#0D3624] to-[#0A2A1D] border border-[#36DE9A] text-white shadow-lg shadow-[#36DE9A]/10"
                                : "bg-gradient-to-br from-[#1F262A] to-[#1A2023] border border-[#252F33] text-gray-300 hover:border-[#36DE9A] hover:shadow-md"
                            )}
                            onClick={() => setAmount(presetAmount.toString())}
                          >
                            {formatCurrency(presetAmount)}
                          </button>
                        ))}
                      </div>
                      
                      <div className="flex flex-col items-center gap-2 mt-5">
                        <div className="text-sm text-gray-400">
                          Минимальная сумма пополнения: 10 USD
                        </div>
                        <button 
                          className={cn(
                            "px-6 py-3.5 rounded-xl font-medium transition-all duration-200 max-w-[250px] w-full shadow-md",
                            !amount || parseFloat(amount) < 10 
                              ? "bg-gradient-to-r from-gray-700 to-gray-800 text-gray-400 cursor-not-allowed border border-gray-600" 
                              : "bg-gradient-to-r from-[#36DE9A] to-[#2BB67D] hover:from-[#3BF5AA] hover:to-[#32CC8F] text-black shadow-lg shadow-[#36DE9A]/20 hover:scale-[1.02] hover:shadow-xl border border-[#36DE9A]/30"
                          )}
                          onClick={handleOpenNOWPaymentsModal}
                          disabled={!amount || parseFloat(amount) < 10}
                        >
                          <span className="flex items-center justify-center">
                            <Coins size={18} className="mr-2" />
                            Пополнить {availableCryptocurrencies.find(c => c.currency === selectedCryptoCurrency)?.name?.includes('(') ? 
                              availableCryptocurrencies.find(c => c.currency === selectedCryptoCurrency)?.name?.split('(')[1]?.replace(')', '') : 
                              selectedCryptoCurrency}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 'withdraw':
        return (
          <WithdrawContent 
            currentUser={currentUser} 
            availableCryptocurrencies={availableCryptocurrencies} 
            getCryptoIcon={getCryptoIcon} 
          />
        );
      case 'history':
        return selectedTransaction ? (
          <TransactionDetails 
            transaction={selectedTransaction} 
            onClose={() => setSelectedTransaction(null)} 
          />
        ) : (
          <>
            {isLoadingTransactions ? (
              <div className="flex items-center justify-center p-10">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#36DE9A]"></div>
                <span className="ml-3 text-gray-400">Загрузка транзакций...</span>
              </div>
            ) : transactionsError ? (
              <div className="p-10 text-center text-[#FF5C5C] bg-[#FF5C5C20] rounded-lg">
                <p>Не удалось загрузить историю транзакций</p>
                <p className="text-sm mt-2">Попробуйте обновить страницу или повторите позже</p>
              </div>
            ) : (
              <TransactionList 
                transactions={transactions} 
                onViewDetails={setSelectedTransaction} 
              />
            )}
          </>
        );
        
      case 'promo':
        return (
          <PromoCode onActivate={handlePromoActivation} />
        );
        
      default:
        return null;
    }
  };
  
  // Рендеринг содержимого модального окна в зависимости от шага
  const renderPaymentModalContent = () => {
    // Проверяем, является ли операция депозитом или выводом
    const isDeposit = activeTab === 'deposit';
    const modalTitle = isDeposit ? 'Пополнение счета' : 'Вывод средств';
    
    // Содержимое в зависимости от текущего шага
    switch (paymentStep) {
      case 0: // Выбор способа оплаты
        return (
          <div className="space-y-5">
            <h4 className="text-base font-medium text-gray-400">Выберите способ {isDeposit ? 'оплаты' : 'вывода'}</h4>
            
            <div className="space-y-3">
              {paymentMethods.map(method => (
                <PaymentOption
                  key={method.id}
                  icon={method.icon}
                  title={method.name}
                  description={method.description}
                  selected={selectedPaymentMethod === method.id}
                  onClick={() => {
                    setSelectedPaymentMethod(method.id);

                  }}
                />
              ))}
            </div>
            
            <PaymentButton 
              onClick={() => setPaymentStep(1)}
            >
              Продолжить
            </PaymentButton>
          </div>
        );
        
      case 1: // Ввод деталей платежа
        return (
          <div className="space-y-5">
            <h4 className="text-base font-medium text-gray-400">Укажите реквизиты {isDeposit ? 'оплаты' : 'вывода'}</h4>
            
            {selectedPaymentMethod === 'card' && (
              <CardForm onValidityChange={handleCardFormValidityChange} />
            )}
            
            {selectedPaymentMethod === 'crypto' && (
              <CryptoForm 
                onValidityChange={handleCryptoFormValidityChange} 
                amount={parseFloat(amount) || 0} 
              />
            )}
            
            {selectedPaymentMethod === 'bank' && (
              <BankForm onValidityChange={handleBankFormValidityChange} />
            )}
            
            <div className="flex gap-3 pt-3">
              <PaymentButton 
                variant="outline"
                onClick={() => setPaymentStep(0)}
              >
                Назад
              </PaymentButton>
              
              <PaymentButton 
                onClick={() => setPaymentStep(2)}
                disabled={!formValid}
              >
                Продолжить
              </PaymentButton>
            </div>
          </div>
        );
        
      case 2: // Подтверждение платежа
        return (
          <div className="space-y-5">
            <h4 className="text-base font-medium text-gray-400">Проверьте детали {isDeposit ? 'платежа' : 'вывода'}</h4>
            
            <div className="bg-[#1A2023] rounded-xl border border-[#252F33] p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Метод:</span>
                <div className="flex items-center">
                  <div className="w-5 h-5 rounded bg-[#252F33] flex items-center justify-center mr-2">
                    {paymentMethods.find(m => m.id === selectedPaymentMethod)?.icon}
                  </div>
                  <span>{paymentMethods.find(m => m.id === selectedPaymentMethod)?.name}</span>
                </div>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">Сумма:</span>
                <span>{formatCurrency(parseFloat(amount) || 0)}</span>
              </div>
              
              {selectedPaymentMethod === 'card' && cardData && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Карта:</span>
                  <span>**** {cardData.cardNumber.slice(-4)}</span>
                </div>
              )}
              
              {selectedPaymentMethod === 'crypto' && cryptoData && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Криптовалюта:</span>
                  <span>{cryptoData.cryptoAmount} {cryptoData.currency.toUpperCase()}</span>
                </div>
              )}
              
              {selectedPaymentMethod === 'bank' && bankData && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Банк:</span>
                  <span>{{
                    'sberbank': 'Сбербанк',
                    'tinkoff': 'Тинькофф',
                    'vtb': 'ВТБ',
                    'alfabank': 'Альфа-Банк',
                    'raiffeisen': 'Райффайзен',
                    'other': 'Другой банк'
                  }[bankData.bank] || bankData.bank}</span>
                </div>
              )}
              
              <div className="flex justify-between">
                <span className="text-gray-400">Комиссия:</span>
                <span>0.00 USD</span>
              </div>
              
              <div className="border-t border-[#252F33] pt-3 mt-1">
                <div className="flex justify-between font-medium">
                  <span className="text-gray-400">Итого к {isDeposit ? 'оплате' : 'получению'}:</span>
                  <span className="text-[#36DE9A]">{formatCurrency(parseFloat(amount) || 0)}</span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 pt-2">
              <PaymentButton 
                variant="outline"
                onClick={() => setPaymentStep(1)}
              >
                Назад
              </PaymentButton>
              
              <PaymentButton 
                onClick={() => {
                  // Для всех методов оплаты используем стандартный обработчик
                  // Генерируем уникальный ID для транзакции
                  handleSuccessfulPayment(`TX-${Date.now().toString(36)}`);
                }}
              >
                {isDeposit ? 'Оплатить' : 'Подтвердить вывод'}
              </PaymentButton>
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };
  
  return (
    <div className="flex flex-col min-h-screen bg-[#13181A]">
      <div className="flex flex-1">
        <Sidebar />
        
        <div className="flex-1 p-6 pl-8">
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">Финансы</h1>
              <div className="flex">
                <div className="bg-[#1A2023] py-1.5 px-2 rounded-lg flex items-center mr-2">
                  <span className="text-gray-400 mr-2">Баланс:</span>
                  <span className="font-medium">{formatCurrency(currentUser?.balance || 0)}</span>
                </div>

              </div>
            </div>
            
            {/* Табы */}
            <div className="bg-[#1A2023] rounded-xl p-1.5 flex">
              <button 
                onClick={() => setActiveTab('deposit')}
                className={cn(
                  "flex items-center justify-center py-2.5 px-4 rounded-lg flex-1 transition-colors",
                  activeTab === 'deposit'
                    ? "bg-[#13181A] text-white"
                    : "text-gray-400 hover:text-white"
                )}
              >
                <ArrowDownRight className={cn(
                  "w-4 h-4 mr-2",
                  activeTab === 'deposit' ? "text-[#36DE9A]" : "text-gray-400"
                )} />
                Пополнение
              </button>
              
              <button 
                onClick={() => setActiveTab('withdraw')}
                className={cn(
                  "flex items-center justify-center py-2.5 px-4 rounded-lg flex-1 transition-colors",
                  activeTab === 'withdraw'
                    ? "bg-[#13181A] text-white"
                    : "text-gray-400 hover:text-white"
                )}
              >
                <ArrowUpRight className={cn(
                  "w-4 h-4 mr-2",
                  activeTab === 'withdraw' ? "text-[#FF5C5C]" : "text-gray-400"
                )} />
                Вывод
              </button>
              
              <button 
                onClick={() => setActiveTab('history')}
                className={cn(
                  "flex items-center justify-center py-2.5 px-4 rounded-lg flex-1 transition-colors",
                  activeTab === 'history'
                    ? "bg-[#13181A] text-white"
                    : "text-gray-400 hover:text-white"
                )}
              >
                <History className={cn(
                  "w-4 h-4 mr-2",
                  activeTab === 'history' ? "text-[#3168D5]" : "text-gray-400"
                )} />
                История
              </button>
              
              <button 
                onClick={() => setActiveTab('promo')}
                className={cn(
                  "flex items-center justify-center py-2.5 px-4 rounded-lg flex-1 transition-colors",
                  activeTab === 'promo'
                    ? "bg-[#13181A] text-white"
                    : "text-gray-400 hover:text-white"
                )}
              >
                <Gift className={cn(
                  "w-4 h-4 mr-2",
                  activeTab === 'promo' ? "text-[#FFD166]" : "text-gray-400"
                )} />
                Промокоды
              </button>
            </div>
            
            {/* Основное содержимое */}
            {renderTabContent()}
          </div>
        </div>
      </div>
      
      {/* Модальное окно оплаты */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={handleCloseModal}
        title={activeTab === 'deposit' ? 'Пополнение счета' : 'Вывод средств'}
        step={paymentStep}
        totalSteps={3}
      >
        {renderPaymentModalContent()}
      </PaymentModal>
      
      {/* Модальное окно успешной операции */}
      {showSuccess && (
        <PaymentModal
          isOpen={showSuccess}
          onClose={() => setShowSuccess(false)}
          title={activeTab === 'deposit' ? 'Платеж выполнен' : 'Заявка создана'}
          step={0}
          totalSteps={1}
        >
          <TransactionSuccess
            type={activeTab as 'deposit' | 'withdraw'}
            amount={parseFloat(amount) || 0}
            transactionId={transactionId}
            paymentMethod={paymentMethods.find(m => m.id === selectedPaymentMethod)?.name || ''}
            date={new Date()}
            onClose={() => setShowSuccess(false)}
            onNewTransaction={() => {
              setShowSuccess(false);
              resetForm();
            }}
            onViewHistory={() => {
              setShowSuccess(false);
              setActiveTab('history');
            }}
          />
        </PaymentModal>
      )}
      
      {/* Модальные окна платежных систем */}
      
      {/* Модальное окно NOWPayments */}
      <NOWPaymentsModal
        isOpen={isNOWPaymentsModalOpen}
        onClose={handleCloseNOWPaymentsModal}
        onSuccess={handleNOWPaymentsSuccess}
        amount={nowPaymentsAmount}
        selectedCurrency={selectedCryptoCurrency}
      />
      
      {/* Больше не используем модальное окно вывода, все реализовано на странице */}
    </div>
  );
}