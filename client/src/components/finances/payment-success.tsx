import React from 'react';
import { Check, Copy, Download, ArrowRight } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';

interface PaymentSuccessProps {
  type: 'deposit' | 'withdraw';
  amount: number;
  transactionId: string;
  paymentMethod: string;
  date: Date;
  onComplete: () => void;
  onNew: () => void;
}

export default function PaymentSuccess({
  type,
  amount,
  transactionId,
  paymentMethod,
  date,
  onComplete,
  onNew
}: PaymentSuccessProps) {
  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="p-6 bg-[#1A2023] rounded-lg border border-[#252F33] flex flex-col items-center">
        <div className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center mb-4",
          type === 'deposit' 
            ? "bg-[#36DE9A]/20" 
            : "bg-[#FFD166]/20"
        )}>
          <Check className={cn(
            "w-8 h-8", 
            type === 'deposit' 
              ? "text-[#36DE9A]" 
              : "text-[#FFD166]"
          )} />
        </div>
        
        <h4 className="text-xl font-medium mb-2">
          {type === 'deposit' 
            ? 'Платеж выполнен успешно!' 
            : 'Заявка на вывод создана!'}
        </h4>
        
        <p className="text-gray-400 text-center mb-6">
          {type === 'deposit'
            ? `${formatCurrency(amount)} зачислено на ваш счет`
            : `Запрос на вывод ${formatCurrency(amount)} отправлен на обработку`}
        </p>
        
        <div className="w-full px-6 py-4 bg-[#222B2D] rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-400">ID транзакции:</span>
            <div className="flex items-center">
              <span className="mr-2">{transactionId}</span>
              <button className="text-[#36DE9A] hover:text-[#2dc987]">
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="flex justify-between mb-2">
            <span className="text-gray-400">Метод:</span>
            <span>{paymentMethod}</span>
          </div>
          
          <div className="flex justify-between mb-2">
            <span className="text-gray-400">Статус:</span>
            <span className={type === 'deposit' ? "text-[#36DE9A]" : "text-[#FFD166]"}>
              {type === 'deposit' ? 'Выполнено' : 'В обработке'}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-gray-400">Дата и время:</span>
            <span>{date.toLocaleString('ru-RU')}</span>
          </div>
        </div>
      </div>
      
      {type === 'deposit' && (
        <div className="p-4 bg-[#1A2023] rounded-lg border border-[#252F33]">
          <div className="flex items-start">
            <Check className="w-5 h-5 text-[#36DE9A] mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Готово!</p>
              <p className="text-sm text-gray-400 mt-1">
                Ваш счет пополнен. Теперь вы можете использовать средства для торговли.
              </p>
            </div>
          </div>
        </div>
      )}
      
      {type === 'withdraw' && (
        <div className="p-4 bg-[#1A2023] rounded-lg border border-[#252F33]">
          <div className="flex items-start">
            <ArrowRight className="w-5 h-5 text-[#36DE9A] mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Следующие шаги</p>
              <p className="text-sm text-gray-400 mt-1">
                Ваша заявка будет обработана в течение 24 часов. Вы получите уведомление о статусе заявки на email.
              </p>
            </div>
          </div>
        </div>
      )}
      
      <div className="flex gap-3">
        <button 
          onClick={onNew}
          className="flex-1 border border-[#36DE9A] text-[#36DE9A] rounded-lg py-3 font-medium hover:bg-[#36DE9A]/10 transition-colors"
        >
          {type === 'deposit' ? 'Пополнить еще' : 'Новый вывод'}
        </button>
        <button 
          onClick={onComplete}
          className="flex-1 bg-[#36DE9A] text-black rounded-lg py-3 font-medium hover:bg-[#2dc987] transition-colors"
        >
          История операций
          {type === 'deposit' && <Download className="w-4 h-4 ml-2 inline-block" />}
        </button>
      </div>
    </div>
  );
}
