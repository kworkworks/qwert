import React, { useState } from 'react';
import { Gift, Check, AlertTriangle, X } from 'lucide-react';
import { formatCurrency, cn } from '@/lib/utils';
import { PaymentButton, PaymentStatusIcon } from './payment-modal';

interface PromoCodeProps {
  onActivate: (code: string) => Promise<{success: boolean, message: string, amount?: number}>;
}

export default function PromoCode({ onActivate }: PromoCodeProps) {
  const [code, setCode] = useState('');
  const [isActivating, setIsActivating] = useState(false);
  const [activationResult, setActivationResult] = useState<{
    success: boolean;
    message: string;
    amount?: number;
  } | null>(null);
  
  const handleActivation = async () => {
    if (!code.trim()) return;
    
    setIsActivating(true);
    
    try {
      const result = await onActivate(code);
      setActivationResult(result);
    } catch (error) {
      setActivationResult({
        success: false,
        message: 'Произошла ошибка при активации промокода. Попробуйте еще раз.'
      });
    } finally {
      setIsActivating(false);
    }
  };
  
  const resetForm = () => {
    setCode('');
    setActivationResult(null);
  };
  
  if (activationResult) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="flex flex-col items-center py-4">
          <PaymentStatusIcon 
            type={activationResult.success ? 'success' : 'error'} 
            size="large" 
          />
          
          <h3 className="text-xl font-semibold mt-5 mb-2">
            {activationResult.success 
              ? 'Промокод активирован!' 
              : 'Ошибка активации'}
          </h3>
          
          <p className="text-gray-400 text-center max-w-sm">
            {activationResult.message}
          </p>
        </div>
        
        {activationResult.success && activationResult.amount && (
          <div className="bg-[#1A2023] rounded-xl border border-[#36DE9A]/30 p-5 flex items-center">
            <div className="w-10 h-10 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mr-4 flex-shrink-0">
              <Gift className="w-5 h-5 text-[#36DE9A]" />
            </div>
            <div>
              <p className="text-white font-medium">Бонус зачислен на ваш счет</p>
              <p className="text-2xl font-semibold text-[#36DE9A] mt-1">
                +{formatCurrency(activationResult.amount)}
              </p>
            </div>
          </div>
        )}
        
        <PaymentButton onClick={resetForm}>
          {activationResult.success ? 'Активировать другой промокод' : 'Попробовать снова'}
        </PaymentButton>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="bg-[#1A2023] rounded-xl border border-[#252F33] p-5">
        <div className="flex items-start">
          <div className="w-10 h-10 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mr-4 flex-shrink-0">
            <Gift className="w-5 h-5 text-[#36DE9A]" />
          </div>
          <div>
            <h4 className="text-white font-medium">Активация промокода</h4>
            <p className="text-sm text-gray-400 mt-1">
              Введите промокод, чтобы получить бонус на свой торговый счет.
              Промокоды можно получить в нашем телеграм-канале или от партнеров.
            </p>
          </div>
        </div>
      </div>
      
      <div className="space-y-3">
        <label className="text-sm text-gray-400">Введите промокод</label>
        <div className="relative">
          <input 
            type="text" 
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="PROMO123"
            className={cn(
              "w-full bg-[#1A2023] border rounded-lg px-4 py-3 text-lg focus:outline-none uppercase",
              code ? "border-[#36DE9A]" : "border-[#252F33]"
            )}
            maxLength={20}
          />
          {code && (
            <button 
              onClick={() => setCode('')}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
      
      <PaymentButton 
        onClick={handleActivation}
        disabled={!code.trim() || isActivating}
      >
        {isActivating ? 'Активация...' : 'Активировать промокод'}
      </PaymentButton>
      
      <div className="grid grid-cols-1 gap-4">
        <div className="bg-[#1A2023] rounded-xl border border-[#252F33] p-4">
          <h4 className="font-medium mb-3">Активные бонусы</h4>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-[#252F33]">
              <div className="flex items-center">
                <Gift className="w-4 h-4 text-[#36DE9A] mr-2" />
                <span>Приветственный бонус</span>
              </div>
              <span className="text-[#36DE9A]">+$50.00</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-[#252F33]">
              <div className="flex items-center">
                <span className="w-4 h-4 text-[#FFD166] mr-2 flex items-center justify-center">%</span>
                <span>Бонус за первое пополнение</span>
              </div>
              <span className="text-[#FFD166]">+100%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}