import React from 'react';
import { Check, Copy, Download, ArrowRight, CreditCard, Clock, ShieldCheck } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { PaymentStatusIcon, PaymentButton, PaymentCard } from './payment-modal';
import confetti from '@/lib/confetti';

interface TransactionSuccessProps {
  type: 'deposit' | 'withdraw';
  amount: number;
  transactionId: string;
  paymentMethod: string;
  date: Date;
  onClose: () => void;
  onNewTransaction: () => void;
  onViewHistory: () => void;
}

export default function TransactionSuccess({
  type,
  amount,
  transactionId,
  paymentMethod,
  date,
  onClose,
  onNewTransaction,
  onViewHistory
}: TransactionSuccessProps) {
  
  // Запускаем конфетти при первом рендере для депозитов
  React.useEffect(() => {
    if (type === 'deposit') {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [type]);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col items-center justify-center py-4">
        <PaymentStatusIcon 
          type={type === 'deposit' ? 'success' : 'info'} 
          size="large" 
        />
        
        <h3 className="text-xl font-semibold mt-5 mb-2 text-center">
          {type === 'deposit' 
            ? 'Депозит успешно выполнен!' 
            : 'Запрос на вывод создан'}
        </h3>
        
        <p className="text-gray-400 text-center max-w-sm">
          {type === 'deposit'
            ? `${formatCurrency(amount)} успешно зачислено на ваш торговый счет`
            : `Ваш запрос на вывод ${formatCurrency(amount)} отправлен на обработку`}
        </p>
      </div>
      
      <PaymentCard className="border-[#2A3437]">
        <h4 className="text-sm font-medium text-gray-400 mb-3">Информация о транзакции</h4>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-400">ID транзакции:</span>
            <div className="flex items-center group">
              <span className="text-white mr-2">{transactionId}</span>
              <button 
                onClick={() => navigator.clipboard.writeText(transactionId)}
                className="text-gray-400 hover:text-[#36DE9A] opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="flex justify-between">
            <span className="text-gray-400">Сумма:</span>
            <span className={type === 'deposit' ? "text-[#36DE9A]" : "text-white"}>
              {type === 'deposit' ? '+' : '-'}{formatCurrency(amount)}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-gray-400">Способ оплаты:</span>
            <span className="text-white">{paymentMethod}</span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-gray-400">Статус:</span>
            <div className="flex items-center">
              <div className={cn(
                "w-2 h-2 rounded-full mr-2",
                type === 'deposit' ? "bg-[#36DE9A]" : "bg-[#FFD166]"
              )}></div>
              <span className={type === 'deposit' ? "text-[#36DE9A]" : "text-[#FFD166]"}>
                {type === 'deposit' ? 'Выполнено' : 'В обработке'}
              </span>
            </div>
          </div>
          
          <div className="flex justify-between">
            <span className="text-gray-400">Дата и время:</span>
            <span className="text-white">{date.toLocaleString('ru-RU')}</span>
          </div>
        </div>
      </PaymentCard>
      
      {type === 'deposit' ? (
        <PaymentCard className="border-[#2A3437] flex items-center bg-gradient-to-r from-[#172124] to-[#1A2023]">
          <div className="w-10 h-10 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mr-4 flex-shrink-0">
            <CreditCard className="w-5 h-5 text-[#36DE9A]" />
          </div>
          <div>
            <p className="text-white font-medium">Средства доступны для торговли</p>
            <p className="text-sm text-gray-400 mt-1">
              Ваш баланс обновлен и вы можете начать торговлю прямо сейчас
            </p>
          </div>
        </PaymentCard>
      ) : (
        <PaymentCard className="border-[#2A3437] flex items-start bg-gradient-to-r from-[#172124] to-[#1A2023]">
          <div className="w-10 h-10 rounded-full bg-[#FFD166]/20 flex items-center justify-center mr-4 flex-shrink-0 mt-1">
            <Clock className="w-5 h-5 text-[#FFD166]" />
          </div>
          <div>
            <p className="text-white font-medium">Обработка вывода средств</p>
            <p className="text-sm text-gray-400 mt-1">
              Заявка будет обработана в течение 24 часов. Вы получите уведомление о статусе заявки.
            </p>
            <div className="flex items-center mt-3 text-sm text-[#FFD166]">
              <ShieldCheck className="w-4 h-4 mr-2" />
              Средства будут отправлены по указанным вами реквизитам
            </div>
          </div>
        </PaymentCard>
      )}
      
      <div className="flex items-center gap-3 pt-2">
        <PaymentButton 
          variant="outline"
          onClick={onNewTransaction}
        >
          {type === 'deposit' ? 'Пополнить еще' : 'Новый вывод'}
        </PaymentButton>
        
        <PaymentButton 
          onClick={onViewHistory}
        >
          История операций
        </PaymentButton>
      </div>
    </div>
  );
}