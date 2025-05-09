import React, { useState, useEffect } from 'react';
import Sidebar from '../components/sidebar';
import { useTradeStore } from '@/store/trade-store';
import { 
  ArrowUpRight, ArrowDownRight, Wallet, CreditCard, ArrowDown, 
  ArrowUp, CircleCheck, Circle, CircleDashed, History, 
  ShieldCheck, LockKeyhole, Clock, Info, Check, X, Percent, Gift,
  Coins, Receipt, BadgePercent, BadgeDollarSign, User, AlertTriangle
} from 'lucide-react';
import { 
  FaBitcoin, FaEthereum, FaMoneyBillWave, FaCreditCard, 
  FaQrcode, FaUniversity, FaMobileAlt, FaLock, FaHistory,
  FaWallet, FaPercentage, FaTags
} from 'react-icons/fa';
import { SiTether, SiLitecoin, SiDogecoin, SiBinance } from 'react-icons/si';
import { formatCurrency } from '@/lib/utils';


import CardForm, { CardData } from '@/components/finances/card-form';
import CryptoForm, { CryptoData } from '@/components/finances/crypto-form';
import BankForm, { BankData } from '@/components/finances/bank-form';
import PaymentSuccess from '@/components/finances/payment-success';


type TransactionType = 'deposit' | 'withdraw' | 'safe_in' | 'safe_out';

type PaymentMethod = 'card' | 'crypto' | 'bank' | 'ewallet' | 'mobile' | 'sbp';

type PaymentStage = 'method' | 'details' | 'payment' | 'complete';


interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  status: 'completed' | 'pending' | 'rejected';
  date: Date;
  method?: PaymentMethod;
  methodDetails?: string;
  cryptoAmount?: number;
  cryptoType?: string;
  fee?: number;
}


interface PaymentMethodInfo {
  id: PaymentMethod;
  name: string;
  icon: React.ReactNode;
  description: string;
}

export default function FinancesPage() {
  
  const { currentUser } = useTradeStore();
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw' | 'history' | 'promo'>('deposit');
  const [paymentStage, setPaymentStage] = useState<PaymentStage>('method');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('card');
  
  
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [promoCode, setPromoCode] = useState('');
  
  
  const [formValid, setFormValid] = useState(false);
  const [cardData, setCardData] = useState<CardData | null>(null);
  const [cryptoData, setCryptoData] = useState<CryptoData | null>(null);
  const [bankData, setBankData] = useState<BankData | null>(null);
  
  
  const [successTransaction, setSuccessTransaction] = useState({
    id: `TX${Math.floor(Math.random() * 1000000000)}`,
    amount: 0,
    paymentMethod: '',
    date: new Date()
  });
  
  
  const getCurrentAmount = () => {
    return activeTab === 'deposit' 
      ? parseFloat(depositAmount) || 0 
      : parseFloat(withdrawAmount) || 0;
  };
  
  
  const resetForm = () => {
    setPaymentStage('method');
    setDepositAmount('');
    setWithdrawAmount('');
    setFormValid(false);
    setCardData(null);
    setCryptoData(null);
    setBankData(null);
  };
  
  
  const paymentMethods: PaymentMethodInfo[] = [
    { 
      id: 'card', 
      name: 'Банковская карта', 
      icon: <FaCreditCard size={22} className="text-[#36DE9A]" />,
      description: 'Visa, Mastercard, МИР. Моментальное зачисление, комиссия 0%'
    },
    { 
      id: 'crypto', 
      name: 'Криптовалюта', 
      icon: <FaBitcoin size={22} className="text-[#F7931A]" />,
      description: 'BTC, ETH, USDT, BNB и другие. Зачисление после 1 подтверждения сети'
    },
    { 
      id: 'bank', 
      name: 'Банковский перевод', 
      icon: <FaUniversity size={22} className="text-white" />,
      description: 'Перевод со счета в банке. Зачисление в течение 1-3 банковских дней'
    },
    { 
      id: 'ewallet', 
      name: 'Электронные кошельки', 
      icon: <Wallet size={22} className="text-[#36DE9A]" />,
      description: 'YooMoney, QIWI, WebMoney. Моментальное зачисление'
    },
    { 
      id: 'sbp', 
      name: 'Система быстрых платежей', 
      icon: <FaQrcode size={22} className="text-white" />,
      description: 'Мгновенный перевод по номеру телефона. Комиссия 0%'
    },
    { 
      id: 'mobile', 
      name: 'Мобильный платеж', 
      icon: <FaMobileAlt size={22} className="text-[#36DE9A]" />,
      description: 'Оплата с баланса телефона. Доступно для абонентов основных операторов'
    },
  ];
  
  
  const transactions: Transaction[] = [
    { 
      id: 1, 
      type: 'deposit', 
      amount: 500, 
      status: 'completed', 
      date: new Date(2025, 3, 5),
      method: 'card',
      methodDetails: '**** 1234',
      fee: 0
    },
    { 
      id: 2, 
      type: 'withdraw', 
      amount: 200, 
      status: 'completed', 
      date: new Date(2025, 3, 2),
      method: 'bank',
      methodDetails: 'Сбербанк',
      fee: 0
    },
    { 
      id: 3, 
      type: 'deposit', 
      amount: 100, 
      status: 'pending', 
      date: new Date(2025, 3, 1),
      method: 'crypto',
      methodDetails: 'Bitcoin',
      cryptoAmount: 0.0015,
      cryptoType: 'BTC',
      fee: 0.0001
    },
    { 
      id: 4, 
      type: 'withdraw', 
      amount: 50, 
      status: 'rejected', 
      date: new Date(2025, 2, 28),
      method: 'ewallet',
      methodDetails: 'QIWI',
      fee: 1.5
    },
    { 
      id: 5, 
      type: 'safe_in', 
      amount: 500, 
      status: 'completed', 
      date: new Date(2025, 2, 27),
      fee: 0
    },
    { 
      id: 6, 
      type: 'safe_out', 
      amount: 200, 
      status: 'completed', 
      date: new Date(2025, 2, 26),
      fee: 0
    },
    { 
      id: 7, 
      type: 'deposit', 
      amount: 800, 
      status: 'completed', 
      date: new Date(2025, 2, 25),
      method: 'sbp',
      methodDetails: '+7 (9**) ***-45-67',
      fee: 0
    }
  ];

  
  const handleNextStage = () => {
    const currentAmount = getCurrentAmount();
    
    
    if (paymentStage === 'method' && (isNaN(currentAmount) || currentAmount <= 0)) {
      return;
    }
    
    
    if (activeTab === 'withdraw' && currentAmount > (currentUser?.balance || 0)) {
      return;
    }
    
    
    if (paymentStage === 'payment') {
      const methodName = paymentMethods.find(m => m.id === selectedPaymentMethod)?.name || '';
      setSuccessTransaction({
        id: `TX${Math.floor(Math.random() * 1000000000)}`,
        amount: currentAmount,
        paymentMethod: methodName,
        date: new Date()
      });
    }
    
    
    const stages: PaymentStage[] = ['method', 'details', 'payment', 'complete'];
    const currentIndex = stages.indexOf(paymentStage);
    
    if (currentIndex < stages.length - 1) {
      setPaymentStage(stages[currentIndex + 1]);
    }
  };
  
  const handlePreviousStage = () => {
    const stages: PaymentStage[] = ['method', 'details', 'payment', 'complete'];
    const currentIndex = stages.indexOf(paymentStage);
    
    if (currentIndex > 0) {
      setPaymentStage(stages[currentIndex - 1]);
    }
  };
  
  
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
  
  
  const PaymentProgress = () => (
    <div className="flex flex-col space-y-2">
      <div className="flex items-center gap-2">
        <div className="w-7 h-3 flex items-center justify-center">
          <div className={`h-1.5 w-4 rounded-full ${paymentStage === 'method' ? 'bg-[#3168D5]' : 'bg-[#445559]'}`}></div>
        </div>
        <span className={`text-sm ${paymentStage === 'method' ? 'text-white' : 'text-[#728C94]'}`}>Метод оплаты</span>
      </div>
      
      <div className="flex items-center ml-3.5">
        <div className="w-[2px] h-4 bg-[#445559]"></div>
      </div>
      
      <div className="flex items-center gap-2">
        <div className="w-7 h-3 flex items-center justify-center">
          <div className={`h-1.5 w-2.5 rounded-full ${paymentStage === 'details' ? 'bg-[#3168D5]' : 'bg-[#445559]'}`}></div>
        </div>
        <span className={`text-sm ${paymentStage === 'details' ? 'text-white' : 'text-[#728C94]'}`}>Детали платежа</span>
      </div>
      
      <div className="flex items-center ml-3.5">
        <div className="w-[2px] h-4 bg-[#445559]"></div>
      </div>
      
      <div className="flex items-center gap-2">
        <div className="w-7 h-3 flex items-center justify-center">
          <div className={`h-1.5 w-2.5 rounded-full ${paymentStage === 'payment' ? 'bg-[#3168D5]' : 'bg-[#445559]'}`}></div>
        </div>
        <span className={`text-sm ${paymentStage === 'payment' ? 'text-white' : 'text-[#728C94]'}`}>
          {activeTab === 'deposit' ? 'Процесс оплаты' : 'Подтверждение'}
        </span>
      </div>
      
      <div className="flex items-center ml-3.5">
        <div className="w-[2px] h-4 bg-[#445559]"></div>
      </div>
      
      <div className="flex items-center gap-2">
        <div className="w-7 h-3 flex items-center justify-center">
          <div className={`h-1.5 w-2.5 rounded-full ${paymentStage === 'complete' ? 'bg-[#3168D5]' : 'bg-[#445559]'}`}></div>
        </div>
        <span className={`text-sm ${paymentStage === 'complete' ? 'text-white' : 'text-[#728C94]'}`}>Завершение</span>
      </div>
    </div>
  );

  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CircleCheck className="w-4 h-4 text-[#36DE9A]" />;
      case 'pending':
        return <CircleDashed className="w-4 h-4 text-[#FFD166]" />;
      case 'rejected':
        return <Circle className="w-4 h-4 text-[#FF5C5C]" />;
      default:
        return <Circle className="w-4 h-4 text-gray-400" />;
    }
  };

  
  const getMethodIcon = (method?: PaymentMethod) => {
    switch (method) {
      case 'card':
        return <FaCreditCard className="w-4 h-4 text-white" />;
      case 'crypto':
        return <FaBitcoin className="w-4 h-4 text-[#F7931A]" />;
      case 'bank':
        return <FaUniversity className="w-4 h-4 text-white" />;
      case 'ewallet':
        return <Wallet className="w-4 h-4 text-white" />;
      case 'sbp':
        return <FaQrcode className="w-4 h-4 text-white" />;
      case 'mobile':
        return <FaMobileAlt className="w-4 h-4 text-white" />;
      default:
        return null;
    }
  };

  
  const getTransactionTypeLabel = (type: TransactionType) => {
    switch (type) {
      case 'deposit':
        return 'Депозит';
      case 'withdraw':
        return 'Вывод';
      case 'safe_in':
        return 'Перевод в сейф';
      case 'safe_out':
        return 'Перевод из сейфа';
      default:
        return type;
    }
  };

  
  const getTransactionColor = (type: TransactionType) => {
    switch (type) {
      case 'deposit':
      case 'safe_out':
        return 'text-[#36DE9A]';
      case 'withdraw':
      case 'safe_in':
        return 'text-[#FF5C5C]';
      default:
        return 'text-white';
    }
  };

  
  const getTransactionSign = (type: TransactionType) => {
    switch (type) {
      case 'deposit':
      case 'safe_out':
        return '+';
      case 'withdraw':
      case 'safe_in':
        return '-';
      default:
        return '';
    }
  };

  
  const getTransactionIcon = (type: TransactionType) => {
    switch (type) {
      case 'deposit':
        return <ArrowUpRight className="w-4 h-4 text-[#36DE9A]" />;
      case 'withdraw':
        return <ArrowDownRight className="w-4 h-4 text-[#FF5C5C]" />;
      case 'safe_in':
        return <ArrowUp className="w-4 h-4 text-[#FFD166]" />;
      case 'safe_out':
        return <ArrowDown className="w-4 h-4 text-[#36DE9A]" />;
      default:
        return null;
    }
  };

  
  const formatTransactionDate = (date: Date) => {
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  
  const DepositTab = () => (
    <div className="flex flex-1">
      
      <div className="w-56 min-w-56">
        <PaymentProgress />
        
        
        <div className="mt-6">
          <div className="bg-[#222B2D] border border-[#2E393C] rounded-lg p-3">
            <div className="flex flex-col">
              <span className="text-xs text-[#728C94]">Ваш баланс:</span>
              <span className="text-base font-medium">{formatCurrency(currentUser?.balance || 0)}</span>
            </div>
          </div>
        </div>
      </div>
      
      
      <div className="flex-1 pl-9">
        {paymentStage === 'method' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Выберите способ пополнения</h3>
            
            
            <div className="grid grid-cols-2 gap-3">
              {paymentMethods.slice(0, 4).map(method => (
                <button 
                  key={method.id}
                  onClick={() => setSelectedPaymentMethod(method.id)}
                  className={`bg-[#1A2023] hover:bg-[#252F33] rounded-lg p-4 text-left border transition-all ${
                    selectedPaymentMethod === method.id 
                      ? 'border-[#36DE9A] border-2' 
                      : 'border-[#252F33] hover:border-[#36DE9A]/30'
                  }`}
                >
                  <div className="flex items-center mb-2">
                    <div className="w-9 h-9 rounded-full bg-[#252F33] flex items-center justify-center mr-3">
                      {method.icon}
                    </div>
                    <div className="font-medium">{method.name}</div>
                  </div>
                  <p className="text-xs text-gray-400">{method.description}</p>
                </button>
              ))}
            </div>
            
            
            <div className="space-y-2">
              <label className="text-sm text-gray-400">Сумма пополнения</label>
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="0.00" 
                  value={depositAmount}
                  onChange={(e) => {
                    
                    const value = e.target.value.replace(/[^\d.]/g, '');
                    
                    if (/^\d*\.?\d{0,2}$/.test(value)) {
                      setDepositAmount(value);
                    }
                  }}
                  className={`w-full bg-[#1A2023] border ${
                    depositAmount && parseFloat(depositAmount) > 0 
                      ? 'border-[#36DE9A]' 
                      : 'border-[#252F33]'
                  } rounded-lg px-4 py-3 focus:border-[#36DE9A] focus:outline-none text-lg`}
                />
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400">USD</div>
              </div>
            </div>
            
            
            <div className="flex gap-2">
              {[50, 100, 250, 500, 1000].map(amount => (
                <button 
                  key={amount}
                  onClick={() => setDepositAmount(amount.toString())}
                  className="flex-1 bg-[#1A2023] hover:bg-[#252F33] border border-[#252F33] rounded-lg py-2 text-sm"
                >
                  ${amount}
                </button>
              ))}
            </div>
            
            
            <button 
              onClick={handleNextStage}
              className="w-full bg-[#36DE9A] text-black rounded-lg py-3 font-medium hover:bg-[#2dc987] transition-colors"
              disabled={!depositAmount || isNaN(parseFloat(depositAmount)) || parseFloat(depositAmount) <= 0}
            >
              Продолжить
            </button>
          </div>
        )}
        
        {paymentStage === 'details' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Детали платежа</h3>
            
            {selectedPaymentMethod === 'card' && (
              <CardForm onValidityChange={handleCardFormValidityChange} />
            )}
            
            {selectedPaymentMethod === 'crypto' && (
              <CryptoForm 
                onValidityChange={handleCryptoFormValidityChange} 
                amount={parseFloat(depositAmount) || 0} 
              />
            )}
            
            {selectedPaymentMethod === 'bank' && (
              <BankForm onValidityChange={handleBankFormValidityChange} />
            )}
            
            
            <div className="flex gap-3">
              <button 
                onClick={handlePreviousStage}
                className="flex-1 border border-[#36DE9A] text-[#36DE9A] rounded-lg py-3 font-medium hover:bg-[#36DE9A]/10 transition-colors"
              >
                Назад
              </button>
              <button 
                onClick={handleNextStage}
                className="flex-1 bg-[#36DE9A] text-black rounded-lg py-3 font-medium hover:bg-[#2dc987] transition-colors"
                disabled={!formValid}
              >
                Продолжить
              </button>
            </div>
          </div>
        )}
        
        {paymentStage === 'payment' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Оплата</h3>
            
            <div className="bg-[#1A2023] rounded-lg p-5 border border-[#252F33]">
              <h4 className="text-base font-medium mb-4">Информация о платеже</h4>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Метод оплаты:</span>
                  <div className="flex items-center">
                    {getMethodIcon(selectedPaymentMethod)}
                    <span className="ml-2">
                      {paymentMethods.find(m => m.id === selectedPaymentMethod)?.name || 'Неизвестный метод'}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Сумма:</span>
                  <span>{formatCurrency(parseFloat(depositAmount) || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Комиссия:</span>
                  <span>{formatCurrency(0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">К зачислению:</span>
                  <span className="font-medium">{formatCurrency(parseFloat(depositAmount) || 0)}</span>
                </div>
              </div>
              
              {selectedPaymentMethod === 'crypto' && cryptoData && (
                <div className="mt-4 pt-4 border-t border-[#252F33]">
                  <div className="flex items-center justify-center gap-3">
                    <div className="flex-1 bg-[#252F33] h-1 rounded-full overflow-hidden">
                      <div className="bg-[#36DE9A] w-1/3 h-full"></div>
                    </div>
                    <span className="text-sm">1/3 подтверждений</span>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-4 bg-[#1A2023] rounded-lg border border-[#252F33]">
              <div className="flex items-start">
                <CircleDashed className="w-5 h-5 text-[#FFD166] mr-3 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Ожидание платежа</p>
                  <p className="text-sm text-gray-400 mt-1">
                    {selectedPaymentMethod === 'card' && 'Перенаправление на страницу банка...'}
                    {selectedPaymentMethod === 'crypto' && 'Ожидание поступления средств на адрес...'}
                    {selectedPaymentMethod === 'bank' && 'Пожалуйста, выполните банковский перевод согласно указанным реквизитам.'}
                  </p>
                </div>
              </div>
            </div>
            
            
            <div className="flex gap-3">
              <button 
                onClick={handlePreviousStage}
                className="flex-1 border border-[#36DE9A] text-[#36DE9A] rounded-lg py-3 font-medium hover:bg-[#36DE9A]/10 transition-colors"
              >
                Назад
              </button>
              <button 
                onClick={handleNextStage}
                className="flex-1 bg-[#36DE9A] text-black rounded-lg py-3 font-medium hover:bg-[#2dc987] transition-colors"
              >
                {selectedPaymentMethod === 'card' ? 'Перейти к оплате' : 'Проверить статус'}
              </button>
            </div>
          </div>
        )}
        
        {paymentStage === 'complete' && (
          <PaymentSuccess 
            type="deposit"
            amount={parseFloat(depositAmount) || 0}
            transactionId={successTransaction.id}
            paymentMethod={successTransaction.paymentMethod}
            date={successTransaction.date}
            onComplete={() => setActiveTab('history')}
            onNew={resetForm}
          />
        )}
      </div>
    </div>
  );

  
  const WithdrawTab = () => {
    
    const withdrawCommission = parseFloat(withdrawAmount) * 0.02; 
    const withdrawTotal = parseFloat(withdrawAmount) - withdrawCommission;
    
    
    const isWithdrawValid = () => {
      const amount = parseFloat(withdrawAmount);
      return !isNaN(amount) && amount > 0 && amount <= (currentUser?.balance || 0);
    };
    
    return (
      <div className="flex flex-1">
        
        <div className="w-56 min-w-56">
          <PaymentProgress />
          
          
          <div className="mt-6">
            <div className="bg-[#222B2D] border border-[#2E393C] rounded-lg p-3">
              <div className="flex flex-col">
                <span className="text-xs text-[#728C94]">Ваш баланс:</span>
                <span className="text-base font-medium">{formatCurrency(currentUser?.balance || 0)}</span>
              </div>
            </div>
          </div>
        </div>
        
        
        <div className="flex-1 pl-9">
          {paymentStage === 'method' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Выберите способ вывода</h3>
              
              
              <div className="grid grid-cols-3 gap-3">
                {paymentMethods.slice(0, 3).map(method => (
                  <button 
                    key={method.id}
                    onClick={() => setSelectedPaymentMethod(method.id)}
                    className={`bg-[#1A2023] hover:bg-[#252F33] rounded-lg p-3 flex flex-col items-center ${
                      selectedPaymentMethod === method.id ? 'border-2 border-[#36DE9A]' : 'border border-[#252F33]'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-[#252F33] flex items-center justify-center mb-2">
                      {method.icon}
                    </div>
                    <span className="text-sm">{method.name}</span>
                  </button>
                ))}
              </div>
              
              
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Сумма вывода</label>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="0.00" 
                    value={withdrawAmount}
                    onChange={(e) => {
                      
                      const value = e.target.value.replace(/[^\d.]/g, '');
                      
                      if (/^\d*\.?\d{0,2}$/.test(value)) {
                        setWithdrawAmount(value);
                      }
                    }}
                    className={`w-full bg-[#1A2023] border ${
                      withdrawAmount && isWithdrawValid() 
                        ? 'border-[#36DE9A]' 
                        : withdrawAmount && !isWithdrawValid()
                          ? 'border-[#FF5C5C]'
                          : 'border-[#252F33]'
                    } rounded-lg px-4 py-3 focus:border-[#36DE9A] focus:outline-none text-lg`}
                  />
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400">USD</div>
                </div>
                
                {parseFloat(withdrawAmount) > (currentUser?.balance || 0) && (
                  <p className="text-xs text-[#FF5C5C] mt-1 flex items-center">
                    <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                    Недостаточно средств на балансе
                  </p>
                )}
              </div>
              
              
              <div className="flex gap-2">
                {[25, 50, 75, 100].map(percent => (
                  <button 
                    key={percent}
                    onClick={() => {
                      const amount = (currentUser?.balance || 0) * (percent / 100);
                      setWithdrawAmount(amount.toFixed(2));
                    }}
                    className="flex-1 bg-[#1A2023] hover:bg-[#252F33] border border-[#252F33] rounded-lg py-2 text-sm"
                  >
                    {percent}%
                  </button>
                ))}
              </div>
              
              
              <div className="bg-[#1A2023] rounded-lg p-4 border border-[#252F33]">
                <h4 className="font-medium mb-3">Информация о выводе</h4>
                
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Сумма:</span>
                    <span>{!isNaN(parseFloat(withdrawAmount)) ? formatCurrency(parseFloat(withdrawAmount)) : formatCurrency(0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Комиссия:</span>
                    <span>{!isNaN(withdrawCommission) ? `${formatCurrency(withdrawCommission)} (2%)` : formatCurrency(0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Способ:</span>
                    <span>
                      {selectedPaymentMethod === 'card' && 'Банковская карта'}
                      {selectedPaymentMethod === 'crypto' && 'Криптовалюта'}
                      {selectedPaymentMethod === 'bank' && 'Банковский перевод'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Срок зачисления:</span>
                    <span>
                      {selectedPaymentMethod === 'card' && 'До 3 рабочих дней'}
                      {selectedPaymentMethod === 'crypto' && 'До 1 часа'}
                      {selectedPaymentMethod === 'bank' && '3-5 рабочих дней'}
                    </span>
                  </div>
                  
                  <div className="border-t border-[#252F33] pt-3 mt-3">
                    <div className="flex justify-between font-medium">
                      <span>Итого к получению:</span>
                      <span>{!isNaN(withdrawTotal) && withdrawTotal > 0 ? formatCurrency(withdrawTotal) : formatCurrency(0)}</span>
                    </div>
                  </div>
                  
                  <div className="pt-2">
                    <div className="flex items-start text-xs text-gray-400">
                      <Info className="w-3.5 h-3.5 mt-0.5 mr-2 flex-shrink-0" />
                      <span>Минимальная сумма для вывода: 10 USD. Перед выводом необходимо пройти верификацию.</span>
                    </div>
                  </div>
                </div>
              </div>
              
              
              <button 
                onClick={handleNextStage}
                className="w-full bg-[#36DE9A] text-black rounded-lg py-3 font-medium hover:bg-[#2dc987] transition-colors"
                disabled={!isWithdrawValid()}
              >
                Продолжить
              </button>
            </div>
          )}
          
          {paymentStage === 'details' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Реквизиты для вывода</h3>
              
              {selectedPaymentMethod === 'card' && (
                <CardForm onValidityChange={handleCardFormValidityChange} />
              )}
              
              {selectedPaymentMethod === 'crypto' && (
                <CryptoForm 
                  onValidityChange={handleCryptoFormValidityChange} 
                  amount={parseFloat(withdrawAmount) || 0} 
                />
              )}
              
              {selectedPaymentMethod === 'bank' && (
                <BankForm onValidityChange={handleBankFormValidityChange} />
              )}
              
              
              <div className="flex gap-3">
                <button 
                  onClick={handlePreviousStage}
                  className="flex-1 border border-[#36DE9A] text-[#36DE9A] rounded-lg py-3 font-medium hover:bg-[#36DE9A]/10 transition-colors"
                >
                  Назад
                </button>
                <button 
                  onClick={handleNextStage}
                  className="flex-1 bg-[#36DE9A] text-black rounded-lg py-3 font-medium hover:bg-[#2dc987] transition-colors"
                  disabled={!formValid}
                >
                  Продолжить
                </button>
              </div>
            </div>
          )}
          
          {paymentStage === 'payment' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Подтверждение вывода</h3>
              
              <div className="bg-[#1A2023] rounded-lg p-5 border border-[#252F33]">
                <h4 className="text-base font-medium mb-4">Проверьте данные</h4>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Метод вывода:</span>
                    <div className="flex items-center">
                      {getMethodIcon(selectedPaymentMethod)}
                      <span className="ml-2">
                        {paymentMethods.find(m => m.id === selectedPaymentMethod)?.name || 'Неизвестный метод'}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Реквизиты:</span>
                    <span>
                      {selectedPaymentMethod === 'card' && cardData?.cardNumber.substring(0, 19)}
                      {selectedPaymentMethod === 'crypto' && cryptoData?.address.substring(0, 10) + '...'}
                      {selectedPaymentMethod === 'bank' && bankData?.accountNumber.substring(0, 10) + '...'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Сумма:</span>
                    <span>{formatCurrency(parseFloat(withdrawAmount) || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Комиссия:</span>
                    <span>{formatCurrency(withdrawCommission || 0)} (2%)</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-gray-400">К получению:</span>
                    <span>{formatCurrency(withdrawTotal || 0)}</span>
                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-[#1A2023] rounded-lg border border-[#252F33]">
                <div className="flex items-start">
                  <Info className="w-5 h-5 text-[#FFD166] mr-3 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">Подтверждение вывода</p>
                    <p className="text-sm text-gray-400 mt-1">
                      После подтверждения запрос будет отправлен на обработку. Средства будут списаны с вашего баланса.
                    </p>
                  </div>
                </div>
              </div>
              
              
              <div className="flex gap-3">
                <button 
                  onClick={handlePreviousStage}
                  className="flex-1 border border-[#36DE9A] text-[#36DE9A] rounded-lg py-3 font-medium hover:bg-[#36DE9A]/10 transition-colors"
                >
                  Назад
                </button>
                <button 
                  onClick={handleNextStage}
                  className="flex-1 bg-[#36DE9A] text-black rounded-lg py-3 font-medium hover:bg-[#2dc987] transition-colors"
                >
                  Подтвердить вывод
                </button>
              </div>
            </div>
          )}
          
          {paymentStage === 'complete' && (
            <PaymentSuccess 
              type="withdraw"
              amount={parseFloat(withdrawAmount) || 0}
              transactionId={successTransaction.id}
              paymentMethod={successTransaction.paymentMethod}
              date={successTransaction.date}
              onComplete={() => setActiveTab('history')}
              onNew={resetForm}
            />
          )}
        </div>
      </div>
    );
  };

  
  const HistoryTab = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold mb-3">История операций</h3>
      
      <div className="overflow-x-auto bg-[#172124] rounded-xl p-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#252F33]">
              <th className="text-left py-3 px-4 font-medium text-gray-400">Операция</th>
              <th className="text-left py-3 px-4 font-medium text-gray-400">Метод</th>
              <th className="text-left py-3 px-4 font-medium text-gray-400">Сумма</th>
              <th className="text-left py-3 px-4 font-medium text-gray-400">Дата и время</th>
              <th className="text-right py-3 px-4 font-medium text-gray-400">Статус</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id} className="border-b border-[#252F33] hover:bg-[#1A2023]">
                <td className="py-3 px-4">
                  <div className="flex items-center">
                    {getTransactionIcon(tx.type)}
                    <span className="ml-2">{getTransactionTypeLabel(tx.type)}</span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  {tx.method ? (
                    <div className="flex items-center">
                      {getMethodIcon(tx.method)}
                      <span className="ml-2">{tx.methodDetails}</span>
                    </div>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <div>
                    <span className={getTransactionColor(tx.type)}>
                      {getTransactionSign(tx.type)}{formatCurrency(tx.amount)}
                    </span>
                    {tx.cryptoAmount && tx.cryptoType && (
                      <div className="text-xs text-gray-400 mt-0.5">
                        {tx.cryptoAmount} {tx.cryptoType}
                      </div>
                    )}
                    {tx.fee !== undefined && tx.fee > 0 && (
                      <div className="text-xs text-gray-400 mt-0.5">
                        Комиссия: {formatCurrency(tx.fee)}
                      </div>
                    )}
                  </div>
                </td>
                <td className="py-3 px-4 text-gray-400">{formatTransactionDate(tx.date)}</td>
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end">
                    <span className="mr-2 whitespace-nowrap">{
                      tx.status === 'completed' ? 'Выполнено' :
                      tx.status === 'pending' ? 'В обработке' : 'Отклонено'
                    }</span>
                    {getStatusIcon(tx.status)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  
  const PromoTab = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold mb-3">Промокоды</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4 bg-[#172124] rounded-xl p-5">
          <div className="space-y-2">
            <label className="text-sm text-gray-400">Введите промокод</label>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Например: TRADE100" 
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                className="w-full bg-[#1A2023] border border-[#252F33] rounded-lg px-4 py-3 uppercase focus:border-[#36DE9A] focus:outline-none"
              />
            </div>
          </div>
          
          <button 
            className="w-full bg-[#36DE9A] text-black rounded-lg py-3 font-medium hover:bg-[#2dc987] transition-colors"
            disabled={!promoCode.trim()}
          >
            Активировать промокод
          </button>
          
          <div className="p-3 bg-[#1A2023] rounded-lg border border-[#252F33]">
            <div className="flex items-start">
              <Info className="w-4 h-4 text-[#36DE9A] mr-2 mt-0.5" />
              <span className="text-xs text-gray-400">
                Активируйте промокод и получите бонус на свой торговый счет. Промокоды можно получить в нашем телеграм-канале или от партнеров.
              </span>
            </div>
          </div>
        </div>
        
        <div className="bg-[#172124] rounded-xl p-5">
          <h4 className="font-medium mb-4">Активные бонусы</h4>
          
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between py-2 border-b border-[#252F33]">
              <div className="flex items-center">
                <Gift className="w-4 h-4 text-[#36DE9A] mr-2" />
                <span>Приветственный бонус</span>
              </div>
              <span className="text-[#36DE9A]">+$50.00</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-[#252F33]">
              <div className="flex items-center">
                <Percent className="w-4 h-4 text-[#FFD166] mr-2" />
                <span>Кэшбэк 5%</span>
              </div>
              <span className="text-[#FFD166]">Активен</span>
            </div>
            
            <div className="pt-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Всего бонусов:</span>
                <span className="font-medium">$52.50</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex w-full h-screen bg-[#080A0B] overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 p-4 md:p-6 overflow-y-auto h-full">
        <div className="max-w-5xl mx-auto">
          
          <div className="mb-4 pl-2">
            <h1 className="text-lg font-medium">Управление финансами</h1>
            <p className="text-sm text-[#90B2BB]">{currentUser?.username || 'user1@gmail.com'}</p>
          </div>
          
          
          <div className="flex w-full mb-6 bg-transparent">
            <div className="flex flex-1 space-x-2">
              <button 
                className={`flex items-center justify-center gap-2 flex-1 h-8 px-2 rounded-lg ${
                  activeTab === 'deposit' 
                  ? 'bg-[#222B2D] text-white'
                  : 'bg-transparent text-[#728C94] hover:bg-[#172124]'
                }`}
                onClick={() => {
                  setActiveTab('deposit');
                  resetForm();
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M11.9167 3.66667V1.66667C11.9167 1.48986 11.8464 1.32029 11.7214 1.19526C11.5964 1.07024 11.4268 1 11.25 1H2.58333C2.22971 1 1.89057 1.14048 1.64052 1.39052C1.39048 1.64057 1.25 1.97971 1.25 2.33333M1.25 2.33333C1.25 2.68696 1.39048 3.02609 1.64052 3.27614C1.89057 3.52619 2.22971 3.66667 2.58333 3.66667H12.5833C12.7601 3.66667 12.9297 3.7369 13.0547 3.86193C13.1798 3.98695 13.25 4.15652 13.25 4.33333V7M1.25 2.33333V11.6667C1.25 12.0203 1.39048 12.3594 1.64052 12.6095C1.89057 12.8595 2.22971 13 2.58333 13H13.4167" 
                    stroke={activeTab === 'deposit' ? 'white' : '#728C94'} 
                    strokeWidth="1.5"
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="text-sm">Пополнение</span>
              </button>
              
              <button 
                className={`flex items-center justify-center gap-2 flex-1 h-8 px-2 rounded-lg ${
                  activeTab === 'withdraw' 
                  ? 'bg-[#222B2D] text-white'
                  : 'bg-transparent text-[#728C94] hover:bg-[#172124]'
                }`}
                onClick={() => {
                  setActiveTab('withdraw');
                  resetForm();
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M7.08337 9.99992H8.41671C8.77033 9.99992 9.10947 9.85944 9.35952 9.60939C9.60956 9.35935 9.75004 9.02021 9.75004 8.66658C9.75004 8.31296 9.60956 7.97382 9.35952 7.72378C9.10947 7.47373 8.77033 7.33325 8.41671 7.33325H6.41671C6.01671 7.33325 5.68337 7.46659 5.48337 7.73325L1.75004 11.3333" 
                    stroke={activeTab === 'withdraw' ? 'white' : '#728C94'} 
                    strokeWidth="1.5"
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="text-sm">Вывод</span>
              </button>
              
              <button 
                className={`flex items-center justify-center gap-2 flex-1 h-8 px-2 rounded-lg ${
                  activeTab === 'history' 
                  ? 'bg-[#222B2D] text-white'
                  : 'bg-transparent text-[#728C94] hover:bg-[#172124]'
                }`}
                onClick={() => setActiveTab('history')}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4.41667 1.33325H11.0833M3.08333 3.99992H12.4167M3.08333 6.66659H12.4167C13.153 6.66659 13.75 7.26354 13.75 7.99992V13.3333C13.75 14.0696 13.153 14.6666 12.4167 14.6666H3.08333C2.34695 14.6666 1.75 14.0696 1.75 13.3333V7.99992C1.75 7.26354 2.34695 6.66659 3.08333 6.66659Z" 
                    stroke={activeTab === 'history' ? 'white' : '#728C94'} 
                    strokeWidth="1.5"
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="text-sm">История</span>
              </button>
              
              <button 
                className={`flex items-center justify-center gap-2 flex-1 h-8 px-2 rounded-lg ${
                  activeTab === 'promo' 
                  ? 'bg-[#222B2D] text-white'
                  : 'bg-transparent text-[#728C94] hover:bg-[#172124]'
                }`}
                onClick={() => setActiveTab('promo')}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M11.9166 2.33341L2.58329 11.6667M5.24996 3.33341C5.24996 4.25389 4.50377 5.00008 3.58329 5.00008C2.66282 5.00008 1.91663 4.25389 1.91663 3.33341C1.91663 2.41294 2.66282 1.66675 3.58329 1.66675C4.50377 1.66675 5.24996 2.41294 5.24996 3.33341ZM12.5833 10.6667C12.5833 11.5872 11.8371 12.3334 10.9166 12.3334C9.99615 12.3334 9.24996 11.5872 9.24996 10.6667C9.24996 9.74627 9.99615 9.00008 10.9166 9.00008C11.8371 9.00008 12.5833 9.74627 12.5833 10.6667Z" 
                    stroke={activeTab === 'promo' ? 'white' : '#728C94'} 
                    strokeWidth="1.5"
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="text-sm">Промокоды</span>
              </button>
            </div>
          </div>
          
          
          <div className="bg-[#13181A] rounded-xl p-4">
            {activeTab === 'deposit' && <DepositTab />}
            {activeTab === 'withdraw' && <WithdrawTab />}
            {activeTab === 'history' && <HistoryTab />}
            {activeTab === 'promo' && <PromoTab />}
          </div>
        </div>
      </main>
    </div>
  );
}
