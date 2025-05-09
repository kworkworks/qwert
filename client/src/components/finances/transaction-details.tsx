import React, { useEffect, useState } from 'react';
import { 
  ArrowUpRight, ArrowDownRight, ArrowUp, ArrowDown, 
  Copy, Download, Check, X, ExternalLink,
  Clock, RefreshCw
} from 'lucide-react';
import { FaCreditCard, FaQrcode, FaUniversity, FaMobileAlt } from 'react-icons/fa';
import { CryptoIcon } from '@/components/crypto/CryptoIcon';
import { formatCurrency, cn } from '@/lib/utils';
import type { Transaction, TransactionType, PaymentMethod } from './transaction-list';
import { PaymentButton, PaymentStatusIcon } from './payment-modal';
import { useQuery } from '@tanstack/react-query';

// служебный объект для клиентской стороны без взаимодействия с сервером
const CryptoUtils = {
  getCryptoNetworkInfo: (currency: string): string => {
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
};

interface TransactionDetailsProps {
  transaction: Transaction;
  onClose: () => void;
}

export default function TransactionDetails({ transaction, onClose }: TransactionDetailsProps) {
  // Добавляем запрос деталей платежа по orderId, если он есть
  const { data: paymentDetails, isLoading: isLoadingDetails } = useQuery({
    queryKey: ['/api/payments/details', transaction.orderId],
    queryFn: async () => {
      if (!transaction.orderId) return null;
      
      // Используем реальный API эндпоинт для получения деталей
      const response = await fetch(`/api/payments/details/${transaction.orderId}`);
      if (!response.ok) {
        throw new Error('Ошибка загрузки деталей платежа');
      }
      
      const data = await response.json();
      console.log('Получены детали платежа:', data);
      return data.success ? data.payment : null;
    },
    enabled: !!transaction.orderId, // запрос только при наличии orderId
    refetchInterval: transaction.status === 'pending' ? 10000 : false, // обновляем каждые 10 секунд, если статус платежа в обработке
    retry: 2, // пробуем повторить запрос два раза в случае ошибки
    retryDelay: 1000 // с задержкой в 1 секунду
  });
  
  // Используем детали платежа если они есть, иначе используем оригинальные данные
  const enhancedTransaction = paymentDetails || transaction;
  const getTransactionTypeLabel = (type: TransactionType) => {
    switch (type) {
      case 'deposit':
        return 'Пополнение счета';
      case 'withdraw':
        return 'Вывод средств';
      case 'safe_in':
        return 'Перевод в сейф';
      case 'safe_out':
        return 'Перевод из сейфа';
    }
  };

  const getTransactionIcon = (type: TransactionType) => {
    switch (type) {
      case 'deposit':
        return <ArrowUpRight className="w-8 h-8 text-[#36DE9A]" />;
      case 'withdraw':
        return <ArrowDownRight className="w-8 h-8 text-[#FF5C5C]" />;
      case 'safe_in':
        return <ArrowUp className="w-8 h-8 text-[#FFD166]" />;
      case 'safe_out':
        return <ArrowDown className="w-8 h-8 text-[#36DE9A]" />;
    }
  };

  const getMethodIcon = (method?: PaymentMethod, large = false, cryptoType?: string) => {
    const size = large ? 24 : 16;
    
    switch (method) {
      case 'card':
        return <FaCreditCard size={size} className="text-white" />;
      case 'crypto':
        return <CryptoIcon currency={cryptoType || 'btc'} size={size} />;
      case 'bank':
        return <FaUniversity size={size} className="text-white" />;
      case 'ewallet':
        return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 4C2.89543 4 2 4.89543 2 6V18C2 19.1046 2.89543 20 4 20H20C21.1046 20 22 19.1046 22 18V6C22 4.89543 21.1046 4 20 4H4Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M16 12.01L16.01 11.9989" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M20 9H13V15H20V9Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>;
      case 'sbp':
        return <FaQrcode size={size} className="text-white" />;
      case 'mobile':
        return <FaMobileAlt size={size} className="text-white" />;
      default:
        return null;
    }
  };

  const getMethodName = (method?: PaymentMethod) => {
    switch (method) {
      case 'card':
        return 'Банковская карта';
      case 'crypto':
        return 'Криптовалюта';
      case 'bank':
        return 'Банковский перевод';
      case 'ewallet':
        return 'Электронный кошелек';
      case 'sbp':
        return 'Система быстрых платежей';
      case 'mobile':
        return 'Мобильный платеж';
      default:
        return 'Неизвестный метод';
    }
  };

  const getStatusLabel = (status: 'completed' | 'pending' | 'rejected') => {
    switch (status) {
      case 'completed':
        return 'Выполнено';
      case 'pending':
        return 'В обработке';
      case 'rejected':
        return 'Отклонено';
    }
  };

  const getStatusIcon = (status: 'completed' | 'pending' | 'rejected') => {
    switch (status) {
      case 'completed':
        return <PaymentStatusIcon type="success" />;
      case 'pending':
        return <PaymentStatusIcon type="warning" />;
      case 'rejected':
        return <PaymentStatusIcon type="error" />;
    }
  };

  const formatTransactionDate = (date: Date) => {
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const minute = 60 * 1000;
    const hour = minute * 60;
    const day = hour * 24;
    
    if (diff < minute) {
      return 'Только что';
    } else if (diff < hour) {
      const minutes = Math.floor(diff / minute);
      return `${minutes} ${minutes === 1 ? 'минуту' : minutes < 5 ? 'минуты' : 'минут'} назад`;
    } else if (diff < day) {
      const hours = Math.floor(diff / hour);
      return `${hours} ${hours === 1 ? 'час' : hours < 5 ? 'часа' : 'часов'} назад`;
    } else {
      const days = Math.floor(diff / day);
      return `${days} ${days === 1 ? 'день' : days < 5 ? 'дня' : 'дней'} назад`;
    }
  };

  // Показываем индикатор загрузки, если идет загрузка деталей
  if (isLoadingDetails && transaction.orderId) {
    return (
      <div className="flex flex-col items-center justify-center p-10 space-y-4">
        <RefreshCw className="w-10 h-10 text-[#36DE9A] animate-spin" />
        <p className="text-gray-400">Загрузка деталей транзакции...</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex items-center">
        <div className="flex-1">
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-lg bg-[#252F33] flex items-center justify-center mr-4">
              {getTransactionIcon(enhancedTransaction.type)}
            </div>
            <div>
              <h3 className="text-xl font-semibold">
                {getTransactionTypeLabel(enhancedTransaction.type)}
              </h3>
              <div className="flex items-center text-sm text-gray-400 mt-1">
                <Clock className="w-3.5 h-3.5 mr-1.5" />
                {formatTimeAgo(new Date(enhancedTransaction.date))}
              </div>
            </div>
          </div>
        </div>
        <div>
          <span className={cn(
            "text-2xl font-semibold",
            (enhancedTransaction.type === 'deposit' || enhancedTransaction.type === 'safe_out') 
              ? "text-[#36DE9A]" 
              : "text-[#FF5C5C]"
          )}>
            {(enhancedTransaction.type === 'deposit' || enhancedTransaction.type === 'safe_out') ? '+' : '-'}
            {formatCurrency(enhancedTransaction.amount)}
          </span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        <div className="bg-[#1A2023] rounded-xl border border-[#252F33] p-5">
          <h4 className="text-base font-medium mb-4">Детали транзакции</h4>
          
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-400">ID транзакции</span>
              <div className="flex items-center group">
                <span>{enhancedTransaction.id}</span>
                <button 
                  onClick={() => navigator.clipboard.writeText(enhancedTransaction.id.toString())}
                  className="ml-2 text-gray-400 hover:text-[#36DE9A] opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            {/* Отображаем orderId, если он есть */}
            {transaction.orderId && (
              <div className="flex justify-between">
                <span className="text-gray-400">ID заказа</span>
                <div className="flex items-center group">
                  <span className="max-w-[180px] truncate">{transaction.orderId}</span>
                  <button 
                    onClick={() => navigator.clipboard.writeText(transaction.orderId || '')}
                    className="ml-2 text-gray-400 hover:text-[#36DE9A] opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
            
            <div className="flex justify-between">
              <span className="text-gray-400">Дата и время</span>
              <span>{formatTransactionDate(new Date(enhancedTransaction.date))}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-400">Статус</span>
              <div className="flex items-center">
                <div className={cn(
                  "w-2 h-2 rounded-full mr-2",
                  enhancedTransaction.status === 'completed' 
                    ? "bg-[#36DE9A]" 
                    : enhancedTransaction.status === 'pending' 
                      ? "bg-[#FFD166]" 
                      : "bg-[#FF5C5C]"
                )}></div>
                <span className={cn(
                  enhancedTransaction.status === 'completed' 
                    ? "text-[#36DE9A]" 
                    : enhancedTransaction.status === 'pending' 
                      ? "text-[#FFD166]" 
                      : "text-[#FF5C5C]"
                )}>
                  {getStatusLabel(enhancedTransaction.status)}
                </span>
              </div>
            </div>
            
            {enhancedTransaction.method && (
              <div className="flex justify-between">
                <span className="text-gray-400">Способ оплаты</span>
                <div className="flex items-center">
                  <div className="w-5 h-5 rounded bg-[#252F33] flex items-center justify-center mr-2">
                    {getMethodIcon(enhancedTransaction.method)}
                  </div>
                  <span>{getMethodName(enhancedTransaction.method)}</span>
                </div>
              </div>
            )}
            
            {enhancedTransaction.methodDetails && (
              <div className="flex justify-between">
                <span className="text-gray-400">Детали</span>
                <span>{enhancedTransaction.methodDetails}</span>
              </div>
            )}
            
            {/* Отображаем информацию о криптовалюте */}
            {enhancedTransaction.cryptoAmount && enhancedTransaction.cryptoType && (
              <div className="flex justify-between">
                <span className="text-gray-400">Сумма в крипто</span>
                <span>{enhancedTransaction.cryptoAmount} {enhancedTransaction.cryptoType}</span>
              </div>
            )}
            
            {/* Показываем детали из API */}
            {paymentDetails && paymentDetails.pay_amount && paymentDetails.pay_currency && (
              <div className="flex justify-between">
                <span className="text-gray-400">Сумма к оплате</span>
                <span>{paymentDetails.pay_amount} {paymentDetails.pay_currency.toUpperCase()}</span>
              </div>
            )}
            
            {/* Информация о сети */}
            {paymentDetails && paymentDetails.pay_currency && (
              <div className="flex justify-between">
                <span className="text-gray-400">Сеть</span>
                <span>{CryptoUtils.getCryptoNetworkInfo(paymentDetails.pay_currency)}</span>
              </div>
            )}
            
            {enhancedTransaction.fee !== undefined && enhancedTransaction.fee > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-400">Комиссия</span>
                <span>{formatCurrency(enhancedTransaction.fee)}</span>
              </div>
            )}
            
            <div className="border-t border-[#252F33] pt-4 mt-2">
              <div className="flex justify-between font-medium">
                <span className="text-gray-400">Общая сумма</span>
                <span className={cn(
                  (enhancedTransaction.type === 'deposit' || enhancedTransaction.type === 'safe_out') 
                    ? "text-[#36DE9A]" 
                    : "text-[#FF5C5C]"
                )}>
                  {(enhancedTransaction.type === 'deposit' || enhancedTransaction.type === 'safe_out') ? '+' : '-'}
                  {formatCurrency(enhancedTransaction.amount + (enhancedTransaction.fee || 0))}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        {transaction.status === 'pending' && (transaction.type === 'deposit' || transaction.type === 'withdraw') && (
          <div className="bg-[#1A2023] rounded-xl border border-[#FFD166]/30 p-5">
            <div className="flex items-start">
              <PaymentStatusIcon type="warning" size="small" />
              <div className="ml-3">
                <h4 className="text-base font-medium">Транзакция в обработке</h4>
                <p className="text-sm text-gray-400 mt-1">
                  {transaction.type === 'deposit' 
                    ? 'Ваш платеж обрабатывается. Это может занять до 15 минут.' 
                    : 'Ваш запрос на вывод обрабатывается. Это может занять до 24 часов.'}
                </p>
              </div>
            </div>
          </div>
        )}
        
        {transaction.status === 'rejected' && (
          <div className="bg-[#1A2023] rounded-xl border border-[#FF5C5C]/30 p-5">
            <div className="flex items-start">
              <PaymentStatusIcon type="error" size="small" />
              <div className="ml-3">
                <h4 className="text-base font-medium">Транзакция отклонена</h4>
                <p className="text-sm text-gray-400 mt-1">
                  {transaction.type === 'deposit' 
                    ? 'Ваш платеж был отклонен. Пожалуйста, проверьте данные платежа или выберите другой способ оплаты.' 
                    : 'Ваш запрос на вывод был отклонен. Пожалуйста, проверьте детали вывода или обратитесь в службу поддержки.'}
                </p>
              </div>
            </div>
          </div>
        )}
        
        {enhancedTransaction.method === 'crypto' && paymentDetails && (
          <div className="bg-[#1A2023] rounded-xl border border-[#252F33] p-5">
            <h4 className="text-base font-medium mb-4">Информация о криптотранзакции</h4>
            
            <div className="space-y-4">
              {paymentDetails.payment_id && (
                <div className="flex justify-between">
                  <span className="text-gray-400">ID платежа</span>
                  <div className="flex items-center group">
                    <span className="max-w-[180px] truncate">{paymentDetails.payment_id}</span>
                    <button 
                      onClick={() => navigator.clipboard.writeText(paymentDetails.payment_id)}
                      className="ml-2 text-gray-400 hover:text-[#36DE9A] opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
              
              {paymentDetails.pay_address && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Адрес для оплаты</span>
                  <div className="flex items-center group">
                    <span className="max-w-[180px] truncate">{paymentDetails.pay_address}</span>
                    <button 
                      onClick={() => navigator.clipboard.writeText(paymentDetails.pay_address)}
                      className="ml-2 text-gray-400 hover:text-[#36DE9A] opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
              
              {(paymentDetails.pay_amount && paymentDetails.pay_currency) && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Сумма к оплате</span>
                  <span>{paymentDetails.pay_amount} {paymentDetails.pay_currency}</span>
                </div>
              )}
              
              {paymentDetails.purchase_id && (
                <div className="flex justify-between">
                  <span className="text-gray-400">ID заказа</span>
                  <div className="flex items-center group">
                    <span className="max-w-[180px] truncate">{paymentDetails.purchase_id}</span>
                    <button 
                      onClick={() => navigator.clipboard.writeText(paymentDetails.purchase_id)}
                      className="ml-2 text-gray-400 hover:text-[#36DE9A] opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
              
              {(enhancedTransaction.cryptoType) && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Сеть</span>
                  <span>{enhancedTransaction.cryptoType}</span>
                </div>
              )}
              
              {paymentDetails.actually_paid && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Фактически оплачено</span>
                  <span>{paymentDetails.actually_paid} {paymentDetails.pay_currency}</span>
                </div>
              )}
              
              {paymentDetails.outcome_amount && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Получено (USD)</span>
                  <span>${paymentDetails.outcome_amount}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      <div className="flex gap-4 pt-2">
        {(transaction.type === 'deposit' || transaction.type === 'withdraw') && transaction.status === 'completed' && (
          <PaymentButton
            onClick={() => {}} // Добавьте функцию для загрузки чека
            variant="outline"
            icon={<Download className="w-4 h-4" />}
          >
            Скачать чек
          </PaymentButton>
        )}
        
        <PaymentButton onClick={onClose}>
          Закрыть
        </PaymentButton>
      </div>
    </div>
  );
}