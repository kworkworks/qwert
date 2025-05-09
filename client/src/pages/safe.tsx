import React, { useState, useEffect } from 'react';
import { useTradeStore } from '@/store/trade-store';
import { 
  ArrowLeft, 
  ShieldCheck, 
  ArrowDown, 
  ArrowUp, 
  LockKeyhole, 
  Shield, 
  TrendingUp,
  ChevronRight,
  Clock,
  Check,
  X
} from 'lucide-react';
import { useLocation } from 'wouter';
import { formatCurrency } from '@/lib/utils';
import Sidebar from '@/components/sidebar';
import { useIsMobile } from '@/hooks/use-mobile';
import { motion } from 'framer-motion';

// Типы транзакций для сейфа
type SafeTransactionType = 'deposit' | 'withdraw';

// Интерфейс транзакции
interface SafeTransaction {
  id: string;
  type: SafeTransactionType;
  amount: number;
  date: Date;
  status: 'completed' | 'pending' | 'rejected';
}

export default function Safe() {
  const [_, setLocation] = useLocation();
  const isMobile = useIsMobile();
  const { currentUser, updateSafeBalance } = useTradeStore();
  const [amount, setAmount] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<SafeTransaction[]>([]);

  // Получаем текущий баланс и баланс сейфа из хранилища
  const balance = currentUser?.balance || 0;
  const safeBalance = currentUser?.safeBalance || 0;

  // Обработчик изменения ввода суммы
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Проверка на допустимый формат числа
    if (/^\d*\.?\d{0,2}$/.test(value) || value === '') {
      setAmount(value);
      setErrorMessage(null);
    }
  };

  // Функция для быстрого ввода процента от баланса
  const handleQuickAmount = (percent: number) => {
    const sourceBalance = activeTab === 'deposit' ? balance : safeBalance;
    const calculatedAmount = (sourceBalance * percent) / 100;
    setAmount(calculatedAmount.toFixed(2));
    setErrorMessage(null);
  };

  // Функция для установки максимальной суммы
  const handleMaxAmount = () => {
    const sourceBalance = activeTab === 'deposit' ? balance : safeBalance;
    setAmount(sourceBalance.toFixed(2));
    setErrorMessage(null);
  };

  // Валидация суммы перевода
  const validateAmount = (): boolean => {
    const numAmount = parseFloat(amount);
    
    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMessage('Введите корректную сумму');
      return false;
    }

    if (activeTab === 'deposit') {
      if (numAmount > balance) {
        setErrorMessage('Недостаточно средств на балансе');
        return false;
      }
    } else {
      if (numAmount > safeBalance) {
        setErrorMessage('Недостаточно средств в сейфе');
        return false;
      }
    }

    return true;
  };

  // Выполнение транзакции
  const executeTransaction = async () => {
    if (!validateAmount()) return;
    
    setIsProcessing(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    
    try {
      const numAmount = parseFloat(amount);
      
      // Имитация задержки сети
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // В реальном приложении здесь был бы запрос к API
      if (activeTab === 'deposit') {
        // Перевод в сейф
        updateSafeBalance(numAmount, 'deposit');
        setSuccessMessage(`${formatCurrency(numAmount)} успешно переведено в сейф`);
        
        // Добавление транзакции в историю
        const newTransaction: SafeTransaction = {
          id: `tx-${Date.now()}`,
          type: 'deposit',
          amount: numAmount,
          date: new Date(),
          status: 'completed'
        };
        setTransactions(prev => [newTransaction, ...prev]);
      } else {
        // Вывод из сейфа
        updateSafeBalance(numAmount, 'withdraw');
        setSuccessMessage(`${formatCurrency(numAmount)} успешно выведено из сейфа`);
        
        // Добавление транзакции в историю
        const newTransaction: SafeTransaction = {
          id: `tx-${Date.now()}`,
          type: 'withdraw',
          amount: numAmount,
          date: new Date(),
          status: 'completed'
        };
        setTransactions(prev => [newTransaction, ...prev]);
      }
      
      // Очистка поля суммы после успешной транзакции
      setAmount('');
    } catch (error) {
      console.error('Ошибка при выполнении транзакции:', error);
      setErrorMessage('Произошла ошибка при выполнении транзакции');
    } finally {
      setIsProcessing(false);
    }
  };

  // Загрузка истории транзакций
  useEffect(() => {
    // В реальном приложении здесь был бы запрос к API
    // Создаем демонстрационные данные для истории транзакций
    const demoTransactions: SafeTransaction[] = [
      {
        id: 'tx-1',
        type: 'deposit',
        amount: 500,
        date: new Date(Date.now() - 86400000 * 2), // 2 дня назад
        status: 'completed'
      },
      {
        id: 'tx-2',
        type: 'withdraw',
        amount: 200,
        date: new Date(Date.now() - 86400000 * 4), // 4 дня назад
        status: 'completed'
      },
      {
        id: 'tx-3',
        type: 'deposit',
        amount: 1000,
        date: new Date(Date.now() - 86400000 * 7), // 7 дней назад
        status: 'completed'
      }
    ];
    
    setTransactions(demoTransactions);
  }, []);

  // Форматирование даты
  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="flex h-screen bg-[#0F1214] text-white">
      {/* Боковая панель */}
      {!isMobile && <Sidebar />}
      
      {/* Основной контент */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto p-4 md:p-6 pb-20">
          {/* Шапка */}
          <div className="flex items-center mb-6">
            <button 
              onClick={() => setLocation('/ru/trade')}
              className="text-gray-400 hover:text-white mr-4"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-xl font-semibold flex items-center">
              <ShieldCheck className="text-[#5D87FF] mr-2" /> 
              Безопасный сейф
            </h1>
          </div>
          
          {/* Информация о сейфе */}
          <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-5 mb-6 border border-[#252F33] relative overflow-hidden">
            {/* Декоративный элемент */}
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-[#5D87FF]/5 rounded-full blur-3xl"></div>
            
            <div className="relative z-10">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6">
                <div>
                  <h2 className="text-sm text-gray-400 mb-1 flex items-center">
                    <ShieldCheck className="text-[#5D87FF] w-4 h-4 mr-1" />
                    Средства в сейфе
                  </h2>
                  <div className="text-3xl font-bold text-[#5D87FF]">
                    {formatCurrency(safeBalance)}
                  </div>
                </div>
                
                <div className="mt-4 md:mt-0">
                  <div className="text-sm text-gray-400 mb-1">Ваш баланс</div>
                  <div className="text-xl font-medium text-white">{formatCurrency(balance)}</div>
                </div>
              </div>
              
              <div className="bg-[#11151A]/80 p-4 rounded-lg mb-4 border border-[#252F33]">
                <div className="flex items-center mb-2">
                  <Shield className="text-[#5D87FF] w-5 h-5 mr-2" />
                  <h3 className="text-white font-medium">Преимущества сейфа</h3>
                </div>
                <ul className="text-gray-300 text-sm space-y-2">
                  <li className="flex items-start">
                    <Check className="text-[#36DE9A] w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Повышенная безопасность для ваших средств</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="text-[#36DE9A] w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Защита от необдуманных торговых решений</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="text-[#36DE9A] w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Мгновенный перевод средств на торговый счет при необходимости</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          
          {/* Форма перевода средств */}
          <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-5 mb-6 border border-[#252F33]">
            <div className="flex border-b border-[#252F33] mb-5">
              <button
                className={`py-2 px-4 flex items-center ${
                  activeTab === 'deposit' 
                    ? 'text-[#5D87FF] border-b-2 border-[#5D87FF]' 
                    : 'text-gray-400 hover:text-white'
                }`}
                onClick={() => setActiveTab('deposit')}
              >
                <ArrowDown className="w-4 h-4 mr-2" />
                Перевести в сейф
              </button>
              <button
                className={`py-2 px-4 flex items-center ${
                  activeTab === 'withdraw' 
                    ? 'text-[#5D87FF] border-b-2 border-[#5D87FF]' 
                    : 'text-gray-400 hover:text-white'
                }`}
                onClick={() => setActiveTab('withdraw')}
              >
                <ArrowUp className="w-4 h-4 mr-2" />
                Вывести из сейфа
              </button>
            </div>
            
            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-1">
                {activeTab === 'deposit' ? 'Сумма для перевода в сейф' : 'Сумма для вывода из сейфа'}
              </label>
              <div className="flex">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={amount}
                    onChange={handleAmountChange}
                    placeholder="0.00"
                    className="w-full bg-[#11151A] border border-[#252F33] rounded-lg py-3 px-4 text-white focus:outline-none focus:border-[#5D87FF] focus:ring-1 focus:ring-[#5D87FF]"
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">₽</span>
                </div>
                <button
                  onClick={handleMaxAmount}
                  className="ml-2 px-3 py-3 bg-[#252F33] hover:bg-[#36363F] rounded-lg text-sm text-gray-300 focus:outline-none transition-colors"
                >
                  MAX
                </button>
              </div>
              
              {errorMessage && (
                <div className="mt-2 text-[#FF5C5C] text-sm flex items-center">
                  <X className="w-4 h-4 mr-1" />
                  {errorMessage}
                </div>
              )}
              
              {successMessage && (
                <div className="mt-2 text-[#36DE9A] text-sm flex items-center">
                  <Check className="w-4 h-4 mr-1" />
                  {successMessage}
                </div>
              )}
            </div>
            
            <div className="flex space-x-2 mb-4">
              <button
                onClick={() => handleQuickAmount(25)}
                className="flex-1 px-2 py-1.5 bg-[#252F33] hover:bg-[#36363F] rounded-lg text-sm text-gray-300 focus:outline-none transition-colors"
              >
                25%
              </button>
              <button
                onClick={() => handleQuickAmount(50)}
                className="flex-1 px-2 py-1.5 bg-[#252F33] hover:bg-[#36363F] rounded-lg text-sm text-gray-300 focus:outline-none transition-colors"
              >
                50%
              </button>
              <button
                onClick={() => handleQuickAmount(75)}
                className="flex-1 px-2 py-1.5 bg-[#252F33] hover:bg-[#36363F] rounded-lg text-sm text-gray-300 focus:outline-none transition-colors"
              >
                75%
              </button>
              <button
                onClick={() => handleQuickAmount(100)}
                className="flex-1 px-2 py-1.5 bg-[#252F33] hover:bg-[#36363F] rounded-lg text-sm text-gray-300 focus:outline-none transition-colors"
              >
                100%
              </button>
            </div>
            
            <button
              onClick={executeTransaction}
              disabled={isProcessing || !amount}
              className={`w-full py-3 rounded-lg font-medium flex items-center justify-center ${
                isProcessing || !amount 
                  ? 'bg-gray-600 cursor-not-allowed' 
                  : activeTab === 'deposit' 
                    ? 'bg-gradient-to-r from-[#5D87FF] to-[#4878F0] hover:shadow-lg hover:shadow-[#5D87FF]/20' 
                    : 'bg-gradient-to-r from-[#5D87FF] to-[#4878F0] hover:shadow-lg hover:shadow-[#5D87FF]/20'
              } transition-all`}
            >
              {isProcessing ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Обработка...
                </>
              ) : activeTab === 'deposit' ? (
                <>
                  <ArrowDown className="w-4 h-4 mr-2" />
                  Перевести в сейф
                </>
              ) : (
                <>
                  <ArrowUp className="w-4 h-4 mr-2" />
                  Вывести из сейфа
                </>
              )}
            </button>
          </div>
          
          {/* История транзакций */}
          <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-5 border border-[#252F33]">
            <h2 className="text-white font-medium mb-4 flex items-center">
              <Clock className="w-5 h-5 text-gray-400 mr-2" />
              История операций
            </h2>
            
            {transactions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px]">
                  <thead>
                    <tr className="border-b border-[#252F33] text-left">
                      <th className="py-2 px-4 text-gray-400 font-medium text-sm">Тип</th>
                      <th className="py-2 px-4 text-gray-400 font-medium text-sm">Сумма</th>
                      <th className="py-2 px-4 text-gray-400 font-medium text-sm">Дата</th>
                      <th className="py-2 px-4 text-gray-400 font-medium text-sm">Статус</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="border-b border-[#252F33]/60 hover:bg-[#252F33]/20">
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            {tx.type === 'deposit' ? (
                              <div className="w-8 h-8 rounded-full bg-[#5D87FF]/10 flex items-center justify-center mr-2">
                                <ArrowDown className="w-4 h-4 text-[#5D87FF]" />
                              </div>
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-[#5D87FF]/10 flex items-center justify-center mr-2">
                                <ArrowUp className="w-4 h-4 text-[#5D87FF]" />
                              </div>
                            )}
                            <span>
                              {tx.type === 'deposit' ? 'В сейф' : 'Из сейфа'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={tx.type === 'deposit' ? 'text-[#FF5C5C]' : 'text-[#36DE9A]'}>
                            {tx.type === 'deposit' ? '-' : '+'}{formatCurrency(tx.amount)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-300">
                          {formatDate(tx.date)}
                        </td>
                        <td className="py-3 px-4">
                          {tx.status === 'completed' ? (
                            <span className="px-2 py-1 bg-[#36DE9A]/10 text-[#36DE9A] text-xs rounded-full flex items-center w-fit">
                              <Check className="w-3 h-3 mr-1" />
                              Выполнено
                            </span>
                          ) : tx.status === 'pending' ? (
                            <span className="px-2 py-1 bg-[#FFD166]/10 text-[#FFD166] text-xs rounded-full flex items-center w-fit">
                              <Clock className="w-3 h-3 mr-1" />
                              В обработке
                            </span>
                          ) : (
                            <span className="px-2 py-1 bg-[#FF5C5C]/10 text-[#FF5C5C] text-xs rounded-full flex items-center w-fit">
                              <X className="w-3 h-3 mr-1" />
                              Отклонено
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-6 text-gray-400">
                <LockKeyhole className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>История операций пуста</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}