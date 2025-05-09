import React, { useState } from 'react';
import { ArrowUp, ArrowDown, Info, Lock, Shield } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { PaymentButton, PaymentStatusIcon } from './payment-modal';

interface SafeTransferProps {
  userBalance: number;
  safeBalance: number;
  onTransfer: (type: 'to_safe' | 'from_safe', amount: number) => void;
}

export default function SafeTransfer({ 
  userBalance, 
  safeBalance, 
  onTransfer 
}: SafeTransferProps) {
  const [transferType, setTransferType] = useState<'to_safe' | 'from_safe'>('to_safe');
  const [amount, setAmount] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^\d.]/g, '');
    
    if (/^\d*\.?\d{0,2}$/.test(value)) {
      setAmount(value);
    }
  };
  
  const handleTransfer = () => {
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;
    
    const maxAmount = transferType === 'to_safe' ? userBalance : safeBalance;
    if (parsedAmount > maxAmount) return;
    
    setShowConfirmation(true);
  };
  
  const confirmTransfer = () => {
    const parsedAmount = parseFloat(amount);
    onTransfer(transferType, parsedAmount);
    setShowConfirmation(false);
    setAmount('');
  };
  
  const isValidAmount = () => {
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return false;
    
    const maxAmount = transferType === 'to_safe' ? userBalance : safeBalance;
    return parsedAmount <= maxAmount;
  };
  
  const getPresetAmounts = () => {
    const maxAmount = transferType === 'to_safe' ? userBalance : safeBalance;
    const amounts = [100, 500, 1000, 5000];
    return amounts.filter(amount => amount <= maxAmount);
  };
  
  if (showConfirmation) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="flex flex-col items-center py-4">
          <PaymentStatusIcon 
            type={transferType === 'to_safe' ? 'warning' : 'info'} 
            size="large" 
          />
          
          <h3 className="text-xl font-semibold mt-5 mb-2">
            {transferType === 'to_safe' 
              ? 'Подтвердите перевод в сейф' 
              : 'Подтвердите перевод на счет'}
          </h3>
          
          <p className="text-gray-400 text-center max-w-sm">
            {transferType === 'to_safe'
              ? `Вы собираетесь перевести ${formatCurrency(parseFloat(amount))} в защищенный сейф.`
              : `Вы собираетесь перевести ${formatCurrency(parseFloat(amount))} на торговый счет.`}
          </p>
        </div>
        
        <div className="bg-[#1A2023] rounded-xl border border-[#252F33] p-5">
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-400">Операция</span>
              <span className="font-medium">
                {transferType === 'to_safe' ? 'Перевод в сейф' : 'Перевод из сейфа'}
              </span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-400">Сумма</span>
              <span className="font-medium">{formatCurrency(parseFloat(amount))}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-400">Комиссия</span>
              <span>0.00 USD</span>
            </div>
            
            <div className="border-t border-[#252F33] pt-4 mt-2">
              <div className="flex justify-between font-medium">
                <span className="text-gray-400">Итого к переводу</span>
                <span className="text-[#36DE9A]">{formatCurrency(parseFloat(amount))}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-[#1A2023] rounded-xl border border-[#252F33] p-5 flex items-start">
          <Info className="w-5 h-5 text-[#FFD166] mr-3 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-medium">Важно</h4>
            <p className="text-sm text-gray-400 mt-1">
              {transferType === 'to_safe'
                ? 'Средства, переведенные в сейф, будут защищены от потерь при торговле. Они не будут доступны для торговли до перевода обратно на счет.'
                : 'После перевода средств из сейфа они будут доступны для торговли и могут быть подвержены риску потерь.'}
            </p>
          </div>
        </div>
        
        <div className="flex gap-3">
          <PaymentButton 
            onClick={() => setShowConfirmation(false)} 
            variant="outline"
          >
            Отмена
          </PaymentButton>
          
          <PaymentButton 
            onClick={confirmTransfer}
          >
            Подтвердить перевод
          </PaymentButton>
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div className="flex-1">
          <div className="flex gap-3">
            <button
              onClick={() => setTransferType('to_safe')}
              className={cn(
                "flex-1 py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors border",
                transferType === 'to_safe'
                  ? "bg-[#1A2023] border-[#36DE9A]"
                  : "border-[#252F33] hover:border-[#36DE9A]/30"
              )}
            >
              <ArrowUp className={cn(
                "w-4 h-4",
                transferType === 'to_safe' ? "text-[#36DE9A]" : "text-gray-400"
              )} />
              <span className={transferType === 'to_safe' ? "text-white" : "text-gray-400"}>
                В сейф
              </span>
            </button>
            
            <button
              onClick={() => setTransferType('from_safe')}
              className={cn(
                "flex-1 py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors border",
                transferType === 'from_safe'
                  ? "bg-[#1A2023] border-[#36DE9A]"
                  : "border-[#252F33] hover:border-[#36DE9A]/30"
              )}
            >
              <ArrowDown className={cn(
                "w-4 h-4",
                transferType === 'from_safe' ? "text-[#36DE9A]" : "text-gray-400"
              )} />
              <span className={transferType === 'from_safe' ? "text-white" : "text-gray-400"}>
                Из сейфа
              </span>
            </button>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#1A2023] rounded-xl border border-[#252F33] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Торговый счет</span>
          </div>
          <div className="text-xl font-semibold">{formatCurrency(userBalance)}</div>
        </div>
        
        <div className="bg-[#1A2023] rounded-xl border border-[#252F33] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Защищенный сейф</span>
            <Lock className="w-4 h-4 text-[#36DE9A]" />
          </div>
          <div className="text-xl font-semibold">{formatCurrency(safeBalance)}</div>
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="flex justify-between">
          <label className="text-sm text-gray-400">Сумма перевода</label>
          <span className="text-sm text-gray-400">
            Максимум: {formatCurrency(transferType === 'to_safe' ? userBalance : safeBalance)}
          </span>
        </div>
        
        <div className="relative">
          <input 
            type="text" 
            value={amount}
            onChange={handleAmountChange}
            placeholder="0.00"
            className={cn(
              "w-full bg-[#1A2023] border rounded-lg px-4 py-3 text-lg focus:outline-none focus:border-[#36DE9A]",
              amount && isValidAmount() ? "border-[#36DE9A]" : "border-[#252F33]"
            )}
          />
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400">USD</div>
        </div>
        
        <div className="flex gap-2">
          {getPresetAmounts().map((presetAmount) => (
            <button
              key={presetAmount}
              onClick={() => setAmount(presetAmount.toString())}
              className="flex-1 bg-[#1A2023] hover:bg-[#252F33] border border-[#252F33] rounded-lg py-2 text-sm"
            >
              ${presetAmount}
            </button>
          ))}
        </div>
      </div>
      
      <div className="pt-2">
        <PaymentButton 
          onClick={handleTransfer}
          disabled={!isValidAmount()}
        >
          {transferType === 'to_safe' ? 'Перевести в сейф' : 'Перевести на счет'}
        </PaymentButton>
      </div>
      
      <div className="bg-[#1A2023] rounded-xl border border-[#252F33] p-4 mt-4 flex items-start">
        <Shield className="w-5 h-5 text-[#36DE9A] mr-3 flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="font-medium">Защищенный сейф</h4>
          <p className="text-sm text-gray-400 mt-1">
            Сейф обеспечивает безопасное хранение средств, которые вы не используете для торговли. Средства в сейфе защищены от возможных потерь при торговле и доступны для вывода в любое время.
          </p>
        </div>
      </div>
    </div>
  );
}