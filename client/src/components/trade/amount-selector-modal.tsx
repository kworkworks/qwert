import React, { useState } from 'react';
import { formatCurrency } from '@/lib/utils';

type AmountType = 'fixed' | 'percent';

interface AmountSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAmount: number;
  onAmountChange: (amount: number) => void;
  balance: number;
}

export default function AmountSelectorModal({
  isOpen,
  onClose,
  currentAmount,
  onAmountChange,
  balance
}: AmountSelectorModalProps) {
  const [amountType, setAmountType] = useState<AmountType>('fixed');
  const [customAmount, setCustomAmount] = useState<string>(currentAmount.toString());
  
  
  const fixedAmounts = [50, 100, 250, 500];
  
  const percentAmounts = [5, 10, 25, 50, 75, 100];
  
  if (!isOpen) return null;
  
  const handleFixedAmountClick = (amount: number) => {
    onAmountChange(amount);
    setCustomAmount(amount.toString());
  };
  
  const handlePercentAmountClick = (percent: number) => {
    const amount = Math.floor((percent / 100) * balance);
    onAmountChange(amount);
    setCustomAmount(amount.toString());
  };
  
  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*\.?\d*$/.test(value)) {
      setCustomAmount(value);
      const numericValue = parseFloat(value);
      if (!isNaN(numericValue)) {
        onAmountChange(numericValue);
      }
    }
  };
  
  const handleSubmit = () => {
    const numericValue = parseFloat(customAmount);
    if (!isNaN(numericValue)) {
      onAmountChange(numericValue);
    }
    onClose();
  };
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70" onClick={onClose}>
      <div 
        className="relative w-[358px] landscape:w-[320px] xxs:w-[280px] bg-[#171D1F] border border-[#1B2123] rounded-lg shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        
        <div className="flex p-2 landscape:p-1 xxs:p-1 bg-[#171D1F]">
          <button
            className={`flex-1 py-2 landscape:py-1 xxs:py-1 px-4 landscape:px-2 xxs:px-2 rounded-md font-medium transition-colors ${
              amountType === 'fixed' 
                ? 'bg-[#222B2D] text-white' 
                : 'bg-transparent text-[#728C94] hover:bg-[#1B2123]'
            }`}
            onClick={() => setAmountType('fixed')}
          >
            <div className="flex items-center">
              <span className="mr-2 xxs:mr-1">$</span>
              <span className="text-sm landscape:text-xs xxs:text-xs">Фиксированная сумма</span>
            </div>
          </button>
          <button
            className={`flex-1 py-2 landscape:py-1 xxs:py-1 px-4 landscape:px-2 xxs:px-2 rounded-md font-medium transition-colors ${
              amountType === 'percent' 
                ? 'bg-[#222B2D] text-white' 
                : 'bg-transparent text-[#728C94] hover:bg-[#1B2123]'
            }`}
            onClick={() => setAmountType('percent')}
          >
            <div className="flex items-center">
              <span className="mr-2 xxs:mr-1">%</span>
              <span className="text-sm landscape:text-xs xxs:text-xs">Процент от баланса</span>
            </div>
          </button>
        </div>
        
        
        <div className="p-2 landscape:p-1 xxs:p-1">
          <div className="flex h-[36px] landscape:h-[30px] xxs:h-[30px] mb-4 landscape:mb-2 xxs:mb-2">
            <div className="flex-1 bg-[#0C0F10] border border-[#1B2123] rounded-lg px-4 landscape:px-2 xxs:px-2 py-2 landscape:py-1 xxs:py-1">
              <input
                type="text"
                value={customAmount}
                onChange={handleCustomAmountChange}
                className="w-full bg-transparent text-white outline-none text-sm landscape:text-xs xxs:text-xs"
                placeholder={amountType === 'fixed' ? "Сумма в USD" : "Процент от баланса"}
              />
            </div>
            <div className="w-16 landscape:w-12 xxs:w-10 ml-2 flex items-center justify-center bg-[#0C0F10] border border-[#1B2123] rounded-lg">
              <span className="text-white text-sm landscape:text-xs xxs:text-xs">{amountType === 'fixed' ? '$' : '%'}</span>
            </div>
          </div>
        </div>
        
        
        <div className="bg-[#101315] border border-[#1F2628] rounded-xl p-2 landscape:p-1 xxs:p-1 mx-2 landscape:mx-1 xxs:mx-1 mb-4 landscape:mb-2 xxs:mb-2">
          <div className="h-[266px] landscape:h-[200px] xxs:h-[180px]">
            
            <div className="h-[2px] bg-[#222B2D] rounded my-4 landscape:my-2 xxs:my-2 mx-4 landscape:mx-2 xxs:mx-2"></div>
            
            
            <div className="grid grid-cols-2 gap-2 landscape:gap-1 xxs:gap-1 p-2 landscape:p-1 xxs:p-1">
              {amountType === 'fixed' ? (
                <>
                  {fixedAmounts.map((amount) => (
                    <button
                      key={amount}
                      onClick={() => handleFixedAmountClick(amount)}
                      className="bg-[#2A3437] hover:bg-[#384145] text-white text-sm landscape:text-xs xxs:text-xs rounded-md py-2 landscape:py-1 xxs:py-1"
                    >
                      ${amount}
                    </button>
                  ))}
                  <button
                    onClick={() => handleFixedAmountClick(1000)}
                    className="bg-[#2A3437] hover:bg-[#384145] text-white text-sm landscape:text-xs xxs:text-xs rounded-md py-2 landscape:py-1 xxs:py-1"
                  >
                    $1K
                  </button>
                  <button
                    onClick={() => handleFixedAmountClick(5000)}
                    className="bg-[#2A3437] hover:bg-[#384145] text-white text-sm landscape:text-xs xxs:text-xs rounded-md py-2 landscape:py-1 xxs:py-1"
                  >
                    $5K
                  </button>
                </>
              ) : (
                <>
                  {percentAmounts.map((percent) => (
                    <button
                      key={percent}
                      onClick={() => handlePercentAmountClick(percent)}
                      className="bg-[#2A3437] hover:bg-[#384145] text-white text-sm landscape:text-xs xxs:text-xs rounded-md py-2 landscape:py-1 xxs:py-1"
                    >
                      {percent}% ({formatCurrency(Math.floor((percent / 100) * balance))})
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
        
        
        <div className="flex justify-between p-4 landscape:p-2 xxs:p-2">
          <button 
            onClick={onClose}
            className="w-[48%] py-2 landscape:py-1 xxs:py-1 text-white text-sm landscape:text-xs xxs:text-xs bg-[#222B2D] hover:bg-[#2A3437] rounded-md"
          >
            Отмена
          </button>
          <button 
            onClick={handleSubmit}
            className="w-[48%] py-2 landscape:py-1 xxs:py-1 text-white text-sm landscape:text-xs xxs:text-xs bg-[#36DE9A]/20 hover:bg-[#36DE9A]/30 border border-[#36DE9A]/50 rounded-md"
          >
            Применить
          </button>
        </div>
      </div>
    </div>
  );
}