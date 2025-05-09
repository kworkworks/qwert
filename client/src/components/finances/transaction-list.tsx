import React, { useState } from 'react';
import { 
  ArrowUpRight, ArrowDownRight, ArrowUp, ArrowDown, 
  CircleCheck, CircleDashed, Circle, 
  Calendar, Search, Filter, Download, 
  CreditCard, Wallet, Building
} from 'lucide-react';
import { FaCreditCard, FaQrcode, FaMobileAlt } from 'react-icons/fa';
import { CryptoIcon } from '@/components/crypto/CryptoIcon';
import { cn, formatCurrency } from '@/lib/utils';

export type TransactionType = 'deposit' | 'withdraw' | 'safe_in' | 'safe_out';
export type TransactionStatus = 'completed' | 'pending' | 'rejected' | 'waiting';
export type PaymentMethod = 'card' | 'crypto' | 'bank' | 'ewallet' | 'mobile' | 'sbp';

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  date: Date;
  method?: PaymentMethod;
  methodDetails?: string;
  cryptoAmount?: number;
  cryptoType?: string;
  fee?: number;
  orderId?: string; // Добавляем поле для идентификатора заказа
}

interface TransactionListProps {
  transactions: Transaction[];
  onViewDetails: (transaction: Transaction) => void;
}

export default function TransactionList({ 
  transactions, 
  onViewDetails 
}: TransactionListProps) {
  const [filter, setFilter] = useState<'all' | TransactionType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | TransactionStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const filteredTransactions = transactions.filter(transaction => {
    // Тип транзакции
    if (filter !== 'all' && transaction.type !== filter) {
      return false;
    }
    
    // Статус транзакции
    if (statusFilter !== 'all' && transaction.status !== statusFilter) {
      return false;
    }
    
    // Поиск по ID, сумме или деталям метода
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        transaction.id.toString().includes(searchTerm) ||
        transaction.amount.toString().includes(searchTerm) ||
        (transaction.methodDetails && transaction.methodDetails.toLowerCase().includes(searchLower))
      );
    }
    
    // Фильтр по датам
    if (startDate) {
      const start = new Date(startDate);
      if (transaction.date < start) {
        return false;
      }
    }
    
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // Конец дня
      if (transaction.date > end) {
        return false;
      }
    }
    
    return true;
  });

  const getTransactionTypeLabel = (type: TransactionType) => {
    switch (type) {
      case 'deposit':
        return 'Пополнение';
      case 'withdraw':
        return 'Вывод';
      case 'safe_in':
        return 'Перевод в сейф';
      case 'safe_out':
        return 'Перевод из сейфа';
    }
  };

  const getTransactionIcon = (type: TransactionType) => {
    switch (type) {
      case 'deposit':
        return <ArrowUpRight className="w-5 h-5 text-[#36DE9A]" />;
      case 'withdraw':
        return <ArrowDownRight className="w-5 h-5 text-[#FF5C5C]" />;
      case 'safe_in':
        return <ArrowUp className="w-5 h-5 text-[#FFD166]" />;
      case 'safe_out':
        return <ArrowDown className="w-5 h-5 text-[#36DE9A]" />;
    }
  };

  const getTransactionStatusIcon = (status: TransactionStatus) => {
    switch (status) {
      case 'completed':
        return <CircleCheck className="w-4 h-4 text-[#36DE9A]" />;
      case 'pending':
      case 'waiting':
        return <CircleDashed className="w-4 h-4 text-[#FFD166]" />;
      case 'rejected':
        return <Circle className="w-4 h-4 text-[#FF5C5C]" />;
    }
  };
  
  const getTransactionStatusLabel = (status: TransactionStatus) => {
    switch (status) {
      case 'completed':
        return 'Выполнено';
      case 'pending':
        return 'В обработке';
      case 'waiting':
        return 'Ожидание оплаты';
      case 'rejected':
        return 'Отклонено';
    }
  };

  const getMethodIcon = (method?: PaymentMethod, cryptoType?: string) => {
    switch (method) {
      case 'card':
        return <FaCreditCard className="w-4 h-4 text-gray-300" />;
      case 'crypto':
        return cryptoType ? <CryptoIcon currency={cryptoType} size={16} /> : <CryptoIcon currency="btc" size={16} />;
      case 'bank':
        return <Building className="w-4 h-4 text-gray-300" />;
      case 'ewallet':
        return <Wallet className="w-4 h-4 text-gray-300" />;
      case 'sbp':
        return <FaQrcode className="w-4 h-4 text-gray-300" />;
      case 'mobile':
        return <FaMobileAlt className="w-4 h-4 text-gray-300" />;
      default:
        return null;
    }
  };

  const formatTransactionDate = (date: Date) => {
    return date.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-5">
      {/* Фильтры */}
      <div className="flex flex-col space-y-4">
        {/* Верхняя строка фильтров */}
        <div className="flex gap-3">
          <button 
            onClick={() => setFilter('all')}
            className={cn(
              "px-4 py-2 text-sm rounded-xl transition-all duration-200 shadow-sm",
              filter === 'all'
                ? 'bg-gradient-to-br from-[#252F33] to-[#1D2328] text-white border border-[#36DE9A]/30 shadow-md'
                : 'bg-gradient-to-br from-[#1A2023] to-[#171E21] text-gray-400 hover:text-white hover:bg-[#1A2023] border border-[#252F33] hover:border-[#36DE9A]/20'
            )}
          >
            Все
          </button>
          <button 
            onClick={() => setFilter('deposit')}
            className={cn(
              "px-4 py-2 text-sm rounded-xl transition-all duration-200 flex items-center shadow-sm",
              filter === 'deposit'
                ? 'bg-gradient-to-br from-[#0D3624] to-[#0A2A1D] text-[#36DE9A] border border-[#36DE9A] shadow-lg shadow-[#36DE9A]/10'
                : 'bg-gradient-to-br from-[#1A2023] to-[#171E21] text-gray-400 hover:text-[#36DE9A] hover:bg-[#1A2023] border border-[#252F33] hover:border-[#36DE9A]'
            )}
          >
            <ArrowUpRight className="w-4 h-4 mr-2" />
            Пополнения
          </button>
          <button 
            onClick={() => setFilter('withdraw')}
            className={cn(
              "px-4 py-2 text-sm rounded-xl transition-all duration-200 flex items-center shadow-sm",
              filter === 'withdraw'
                ? 'bg-gradient-to-br from-[#3D1E21] to-[#2A1A1A] text-[#FF5C5C] border border-[#FF5C5C] shadow-lg shadow-[#FF5C5C]/10'
                : 'bg-gradient-to-br from-[#1A2023] to-[#171E21] text-gray-400 hover:text-[#FF5C5C] hover:bg-[#1A2023] border border-[#252F33] hover:border-[#FF5C5C]'
            )}
          >
            <ArrowDownRight className="w-4 h-4 mr-2" />
            Выводы
          </button>
          <button 
            onClick={() => setFilter('safe_in')}
            className={cn(
              "px-4 py-2 text-sm rounded-xl transition-all duration-200 flex items-center shadow-sm",
              filter === 'safe_in'
                ? 'bg-gradient-to-br from-[#3D331E] to-[#2A271A] text-[#FFD166] border border-[#FFD166] shadow-lg shadow-[#FFD166]/10'
                : 'bg-gradient-to-br from-[#1A2023] to-[#171E21] text-gray-400 hover:text-[#FFD166] hover:bg-[#1A2023] border border-[#252F33] hover:border-[#FFD166]'
            )}
          >
            <ArrowUp className="w-4 h-4 mr-2" />
            В сейф
          </button>
          <button 
            onClick={() => setFilter('safe_out')}
            className={cn(
              "px-4 py-2 text-sm rounded-xl transition-all duration-200 flex items-center shadow-sm",
              filter === 'safe_out'
                ? 'bg-gradient-to-br from-[#0D3624] to-[#0A2A1D] text-[#36DE9A] border border-[#36DE9A] shadow-lg shadow-[#36DE9A]/10'
                : 'bg-gradient-to-br from-[#1A2023] to-[#171E21] text-gray-400 hover:text-[#36DE9A] hover:bg-[#1A2023] border border-[#252F33] hover:border-[#36DE9A]'
            )}
          >
            <ArrowDown className="w-4 h-4 mr-2" />
            Из сейфа
          </button>
          
          <div className="ml-auto flex gap-2">
            <button className="bg-[#1A2023] hover:bg-[#252F33] text-gray-400 hover:text-white rounded-lg p-2 transition-colors">
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        {/* Нижняя строка фильтров */}
        <div className="grid grid-cols-5 gap-3">
          <div className="col-span-2 relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              <Search className="w-4 h-4" />
            </div>
            <input 
              type="text" 
              placeholder="Поиск по ID или сумме" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gradient-to-b from-[#131819] to-[#171E21] border border-[#252F33] rounded-xl py-2.5 pl-10 pr-3 text-sm focus:outline-none focus:border-[#36DE9A] shadow-inner"
            />
          </div>
          
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              <Calendar className="w-4 h-4" />
            </div>
            <input 
              type="date" 
              placeholder="Дата с" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-gradient-to-b from-[#131819] to-[#171E21] border border-[#252F33] rounded-xl py-2.5 pl-10 pr-3 text-sm focus:outline-none focus:border-[#36DE9A] shadow-inner"
            />
          </div>
          
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              <Calendar className="w-4 h-4" />
            </div>
            <input 
              type="date" 
              placeholder="Дата по" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-gradient-to-b from-[#131819] to-[#171E21] border border-[#252F33] rounded-xl py-2.5 pl-10 pr-3 text-sm focus:outline-none focus:border-[#36DE9A] shadow-inner"
            />
          </div>
          
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              <Filter className="w-4 h-4" />
            </div>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | TransactionStatus)}
              className="w-full bg-gradient-to-b from-[#131819] to-[#171E21] border border-[#252F33] rounded-xl py-2.5 pl-10 pr-3 text-sm focus:outline-none focus:border-[#36DE9A] shadow-inner appearance-none cursor-pointer"
            >
              <option value="all">Все статусы</option>
              <option value="completed">Выполнено</option>
              <option value="pending">В обработке</option>
              <option value="waiting">Ожидание оплаты</option>
              <option value="rejected">Отклонено</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* Список транзакций */}
      {filteredTransactions.length > 0 ? (
        <div className="border border-[#252F33] rounded-xl overflow-hidden shadow-lg">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-[#1A2023] to-[#171E21]">
                <th className="py-4 px-4 text-left text-xs font-medium text-gray-300">Тип</th>
                <th className="py-4 px-4 text-left text-xs font-medium text-gray-300">ID</th>
                <th className="py-4 px-4 text-left text-xs font-medium text-gray-300">Дата</th>
                <th className="py-4 px-4 text-right text-xs font-medium text-gray-300">Сумма</th>
                <th className="py-4 px-4 text-left text-xs font-medium text-gray-300">Метод</th>
                <th className="py-4 px-4 text-left text-xs font-medium text-gray-300">Статус</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#252F33]">
              {filteredTransactions.map((transaction) => (
                <tr 
                  key={transaction.id} 
                  className="hover:bg-gradient-to-r hover:from-[#1A2023] hover:to-[#171E21] cursor-pointer transition-all"
                  onClick={() => onViewDetails(transaction)}
                >
                  <td className="py-3.5 px-4">
                    <div className="flex items-center">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1D2328] to-[#131819] flex items-center justify-center mr-3 shadow-md">
                        {getTransactionIcon(transaction.type)}
                      </div>
                      <span className="text-sm font-medium">
                        {getTransactionTypeLabel(transaction.type)}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-sm text-gray-400">#{transaction.id}</td>
                  <td className="py-3.5 px-4 text-sm text-gray-400">{formatTransactionDate(transaction.date)}</td>
                  <td className="py-3.5 px-4 text-right">
                    <span className={cn(
                      "text-sm font-medium",
                      (transaction.type === 'deposit' || transaction.type === 'safe_out') 
                        ? "text-[#36DE9A]" 
                        : "text-[#FF5C5C]"
                    )}>
                      {(transaction.type === 'deposit' || transaction.type === 'safe_out') ? '+' : '-'}
                      {formatCurrency(transaction.amount)}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    {transaction.method && (
                      <div className="flex items-center">
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#1D2328] to-[#131819] flex items-center justify-center mr-2 shadow-sm">
                          {getMethodIcon(transaction.method, transaction.cryptoType)}
                        </div>
                        <span className="text-sm text-gray-400">{transaction.methodDetails}</span>
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center">
                      {getTransactionStatusIcon(transaction.status)}
                      <span className={cn(
                        "ml-2 text-sm",
                        transaction.status === 'completed' 
                          ? "text-[#36DE9A]" 
                          : (transaction.status === 'pending' || transaction.status === 'waiting')
                            ? "text-[#FFD166]" 
                            : "text-[#FF5C5C]"
                      )}>
                        {getTransactionStatusLabel(transaction.status)}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-10 border border-[#252F33] rounded-lg">
          <p className="text-gray-400">Не найдено транзакций, соответствующих заданным фильтрам</p>
        </div>
      )}
    </div>
  );
}