import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { apiRequest } from '@/lib/queryClient';

// Типы для статистики
type StatCard = {
  title: string;
  value: string | number;
  percentChange: number;
  icon: React.ReactNode;
  color: string;
};

// Типы для транзакций
type Transaction = {
  id: number;
  user: string;
  type: string;
  amount: string;
  status: string;
  date: string;
};

// Тип для статистики админ-панели
type AdminStats = {
  usersCount: number;
  tradesCount: number;
  income: number;
  newUsers: number;
  percentChange: {
    users: number;
    trades: number;
    income: number;
    newUsers: number;
  };
  deposits: {
    count: number;
    amount: number;
  };
  withdrawals: {
    count: number;
    amount: number;
  };
};

/**
 * Главная страница админ-панели
 */
const AdminHome: React.FC = () => {
  // Состояние для статистики
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Последние транзакции
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Загрузка реальных данных с сервера
  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);
        
        // Загружаем статистику через API
        console.log('Загрузка статистики из базы данных');
        // Сначала пробуем загрузить реальные данные, а если не получится, то загружаем отладочные
        let statsResponse = await apiRequest('GET', '/api/admin/stats');
        
        // Если основной API не работает, используем отладочный API
        if (!statsResponse.ok) {
          console.log('Основной API недоступен, используем отладочный API');
          statsResponse = await apiRequest('GET', '/api/admin/debug/stats');
          
          if (!statsResponse.ok) {
            throw new Error('Не удалось загрузить статистику');
          }
        }
        
        const statsData = await statsResponse.json();
        console.log('Получены данные статистики:', statsData);
        setAdminStats(statsData);
        
        // Загружаем транзакции через API
        console.log('Загрузка транзакций из базы данных');
        // Сначала пробуем загрузить реальные данные, а если не получится, то загружаем отладочные
        let transactionsResponse = await apiRequest('GET', '/api/admin/transactions');
        
        // Если основной API не работает, используем отладочный API
        if (!transactionsResponse.ok) {
          console.log('Основной API транзакций недоступен, используем отладочный API');
          transactionsResponse = await apiRequest('GET', '/api/admin/debug/transactions');
        }
        
        if (transactionsResponse.ok) {
          const transactionsData = await transactionsResponse.json();
          console.log('Получены данные о транзакциях:', transactionsData);
          
          // Преобразуем данные из БД в соответствующий формат
          const formattedTransactions = transactionsData.map((tx: any) => ({
            id: tx.id,
            user: tx.username || tx.user_id || 'Пользователь',
            type: tx.type === 'deposit' ? 'Пополнение' : 'Вывод',
            amount: formatCurrency(parseFloat(tx.display_amount || tx.amount) || 0),
            status: getTransactionStatus(tx.status),
            date: formatDate(tx.created_at)
          }));
          
          setTransactions(formattedTransactions);
        } else {
          console.error('Не удалось загрузить транзакции');
        }
      } catch (err) {
        console.error('Ошибка при загрузке данных:', err);
        setError('Не удалось загрузить данные. Обновите страницу или обратитесь к администратору.');
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  // Форматирование денежных значений
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'USD' }).format(value);
  };

  // Получаем карточки статистики
  const getStatCards = (): StatCard[] => {
    if (!adminStats) return [];
    
    return [
      {
        title: 'Пользователи',
        value: adminStats.usersCount,
        percentChange: adminStats.percentChange.users,
        icon: (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
          </svg>
        ),
        color: 'bg-blue-500',
      },
      {
        title: 'Сделки',
        value: adminStats.tradesCount,
        percentChange: adminStats.percentChange.trades,
        icon: (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"></path>
          </svg>
        ),
        color: 'bg-green-500',
      },
      {
        title: 'Доход',
        value: formatCurrency(adminStats.income),
        percentChange: adminStats.percentChange.income,
        icon: (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
        ),
        color: 'bg-yellow-500',
      },
      {
        title: 'Новые пользователи',
        value: adminStats.newUsers,
        percentChange: adminStats.percentChange.newUsers,
        icon: (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path>
          </svg>
        ),
        color: 'bg-purple-500',
      },
    ];
  };

  // Получаем карточки для депозитов и выводов
  const getDepositWithdrawCards = (): StatCard[] => {
    if (!adminStats) return [];
    
    return [
      {
        title: 'Пополнения',
        value: `${adminStats.deposits.count} / ${formatCurrency(adminStats.deposits.amount)}`,
        percentChange: 0,
        icon: (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
          </svg>
        ),
        color: 'bg-indigo-500',
      },
      {
        title: 'Выводы',
        value: `${adminStats.withdrawals.count} / ${formatCurrency(adminStats.withdrawals.amount)}`,
        percentChange: 0,
        icon: (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
          </svg>
        ),
        color: 'bg-pink-500',
      },
    ];
  };

  // Получение статуса транзакции на русском языке
  const getTransactionStatus = (status: string): string => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'Завершено';
      case 'pending':
        return 'В обработке';
      case 'waiting':
        return 'Ожидание';
      case 'confirming':
        return 'Подтверждение';
      case 'canceled':
      case 'rejected':
      case 'failed':
        return 'Отменено';
      default:
        return 'В обработке';
    }
  };
  
  // Форматирование даты
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };
  
  // Функция рендеринга статуса
  const renderStatus = (status: string) => {
    switch (status) {
      case 'Завершено':
        return <span className="px-2 py-1 text-xs rounded-full bg-green-500/20 text-green-500">{status}</span>;
      case 'Отменено':
        return <span className="px-2 py-1 text-xs rounded-full bg-red-500/20 text-red-500">{status}</span>;
      case 'Ожидание':
        return <span className="px-2 py-1 text-xs rounded-full bg-blue-500/20 text-blue-500">{status}</span>;
      case 'Подтверждение':
        return <span className="px-2 py-1 text-xs rounded-full bg-purple-500/20 text-purple-500">{status}</span>;
      default:
        return <span className="px-2 py-1 text-xs rounded-full bg-yellow-500/20 text-yellow-500">{status}</span>;
    }
  };

  // Показываем лоадер, если данные еще не загружены
  if (loading) {
    return (
      <div className="flex justify-center items-center h-full py-32">
        <div className="w-12 h-12 border-t-2 border-b-2 border-blue-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">Панель управления</h1>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
            Добавить отчёт
          </button>
          <button className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"></path>
            </svg>
            Фильтры
          </button>
        </div>
      </div>

      {/* Карточки с ключевой статистикой */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {getStatCards().map((stat, index) => (
          <motion.div 
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`${stat.color}/10 rounded-lg p-6 border border-gray-800 shadow-lg hover:shadow-xl transition-all`}
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-gray-400 text-sm font-medium mb-1">{stat.title}</h3>
                <p className="text-white text-2xl font-bold">{stat.value}</p>
              </div>
              <div className={`${stat.color} rounded-full p-2 text-white`}>{stat.icon}</div>
            </div>
            <div className="mt-4">
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${stat.percentChange > 0 ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                {stat.percentChange > 0 ? (
                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7"></path>
                  </svg>
                ) : (
                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                )}
                {Math.abs(stat.percentChange)}% за месяц
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Депозиты и выводы */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {getDepositWithdrawCards().map((card, index) => (
          <motion.div 
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + index * 0.1 }}
            className={`${card.color}/10 rounded-lg p-6 border border-gray-800 shadow-lg hover:shadow-xl transition-all`}
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-gray-400 text-sm font-medium mb-1">{card.title}</h3>
                <p className="text-white text-2xl font-bold">{card.value}</p>
              </div>
              <div className={`${card.color} rounded-full p-2 text-white`}>{card.icon}</div>
            </div>
            <div className="mt-4">
              <span className="text-gray-400 text-xs">Количество / Сумма</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Последние транзакции */}
      <motion.div 
        className="bg-[#1E2225] rounded-lg shadow-lg p-6 border border-gray-800"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-white">Последние транзакции</h3>
          <button className="text-blue-500 hover:text-blue-400 transition-colors text-sm">Посмотреть все</button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-800">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">#</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Пользователь</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Тип</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Сумма</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Статус</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Дата</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 bg-[#1E2225]">
              {transactions.map((transaction, index) => (
                <motion.tr 
                  key={transaction.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + index * 0.05 }}
                  className="hover:bg-[#262B30] transition-colors cursor-pointer"
                >
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-300">#{transaction.id}</td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{transaction.user}</div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-300">{transaction.type}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-white">{transaction.amount}</td>
                  <td className="px-4 py-4 whitespace-nowrap">{renderStatus(transaction.status)}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-300">{transaction.date}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminHome;
