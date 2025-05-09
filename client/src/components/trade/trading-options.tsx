import { useState } from 'react';
import { useTradeStore } from '@/store/trade-store';
import { formatCurrency } from '@/lib/utils';
import { TimeFrame, TradeDirection } from '@/lib/types';
import ExpirationSelectorModal from './expiration-selector-modal';
import AmountSelectorModal from './amount-selector-modal';
import { useScreenBreakpoints } from '@/hooks/use-mobile';
import { ArrowUp, ArrowDown, Timer, DollarSign } from 'lucide-react';

interface TradingOptionsProps {
  isFixedBottomPosition?: boolean; // Новый параметр для фиксированной позиции на экране
}

export default function TradingOptions({ isFixedBottomPosition = false }: TradingOptionsProps) {
  const { 
    selectedAsset,
    createTrade,
    currentUser
  } = useTradeStore();
  
  const { isSmallPhone, isMobile, orientation } = useScreenBreakpoints();
  
  const [amount, setAmount] = useState<number>(100);
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('1m');
  const [isAmountModalOpen, setIsAmountModalOpen] = useState<boolean>(false);
  const [isTimeModalOpen, setIsTimeModalOpen] = useState<boolean>(false);
  
  const profitRate = 0.87; 
  const possibleProfit = amount * profitRate;
  
  const handleOpenAmountModal = () => {
    setIsAmountModalOpen(true);
  };
  
  const handleCloseAmountModal = () => {
    setIsAmountModalOpen(false);
  };
  
  const handleSetAmount = (newAmount: number) => {
    setAmount(newAmount);
  };
  
  const handleOpenTimeModal = () => {
    setIsTimeModalOpen(true);
  };
  
  const handleCloseTimeModal = () => {
    setIsTimeModalOpen(false);
  };
  
  const handleSetTimeFrame = (newTimeFrame: TimeFrame) => {
    setTimeFrame(newTimeFrame);
  };
  
  const executeTradeWithDirection = (dir: TradeDirection) => {
    if (!selectedAsset) return;
    
    // Логируем информацию о создаваемой сделке для отладки
    console.log(`Создаём сделку ${dir.toUpperCase()} для ${selectedAsset.symbol} - цена актива на момент клика: ${selectedAsset.currentPrice}`);
    
    // При вызове createTrade учитывается текущий тип счета из currentUser.currentAccountType
    // Демо-режим в этом компоненте нужен только для отображения корректного баланса в селекторе суммы
    createTrade(dir, amount, timeFrame);
  };
  
  const formatTimeDisplay = (timeFrame: TimeFrame): string => {
    // Для мобильных устройств используем более краткую форму времени
    if (isSmallPhone || (orientation === 'landscape' && isMobile)) {
      switch (timeFrame) {
        case '30s': return '30с';
        case '1m': return '1м';
        case '5m': return '5м';
        case '15m': return '15м';
        case '1h': return '1ч';
        case '1d': return '1д';
        default: return '0';
      }
    }
    
    // Для десктопов и планшетов используем полный формат времени
    switch (timeFrame) {
      case '30s': return '00:00:30';
      case '1m': return '00:01:00';
      case '5m': return '00:05:00';
      case '15m': return '00:15:00';
      case '1h': return '01:00:00';
      case '1d': return '24:00:00';
      default: return '00:00:00';
    }
  };
  
  // Определяем классы для контейнера в зависимости от позиции
  const containerClasses = isFixedBottomPosition 
    ? "fixed bottom-3 left-1/2 transform -translate-x-1/2 z-50 w-auto" 
    : "flex flex-col w-full";
  
  // Определяем размеры и стили для кнопок в зависимости от размера экрана и ориентации
  const getButtonSizes = () => {
    if (isSmallPhone) {
      return {
        height: 'h-8',
        padding: 'px-2',
        textSize: 'text-[10px]',
        iconSize: 'w-3 h-3',
        space: 'space-x-2'
      };
    } else if (orientation === 'landscape' && isMobile) {
      return {
        height: 'h-8',
        padding: 'px-2.5',
        textSize: 'text-xs',
        iconSize: 'w-3.5 h-3.5',
        space: 'space-x-2'
      };
    } else if (isMobile) {
      return {
        height: 'h-9',
        padding: 'px-3',
        textSize: 'text-xs',
        iconSize: 'w-4 h-4',
        space: 'space-x-3'
      };
    } else {
      return {
        height: 'h-10',
        padding: 'px-4',
        textSize: 'text-sm',
        iconSize: 'w-5 h-5',
        space: 'space-x-4'
      };
    }
  };
  
  const sizes = getButtonSizes();
  
  return (
    <div className={containerClasses}>
      <div className={`p-2 ${isMobile ? 'bg-[#080A0B]/90' : 'p-3 bg-[#080A0B]/70'} border border-[#1B2123]/30 rounded-xl shadow-xl backdrop-blur-md`}>
        <div className={`flex flex-row items-center ${sizes.space}`}>
          
          {/* Кнопка выбора времени экспирации */}
          <div 
            className={`${sizes.height} ${sizes.padding} bg-[#0C0F10] border border-[#1B2123] rounded-md flex items-center cursor-pointer hover:bg-[#121619] transition-colors`}
            onClick={handleOpenTimeModal}
          >
            <span className={`flex-1 text-[#819FA7] ${sizes.textSize}`}>{formatTimeDisplay(timeFrame)}</span>
            <div className="flex items-center ml-1">
              <Timer className={`text-[#4C5E63] ${sizes.iconSize}`} />
            </div>
          </div>
          
          {/* Кнопка выбора суммы */}
          <div 
            className={`${sizes.height} ${sizes.padding} bg-[#0C0F10] border border-[#1B2123] rounded-md flex items-center cursor-pointer hover:bg-[#121619] transition-colors`}
            onClick={handleOpenAmountModal}
          >
            <span className={`flex-1 text-[#819FA7] ${sizes.textSize}`}>{formatCurrency(amount)}</span>
            <div className="flex items-center ml-1">
              <DollarSign className={`text-[#4C5E63] ${sizes.iconSize}`} />
            </div>
          </div>
          
          {/* Кнопка UP */}
          <button
            className={`${sizes.height} ${sizes.padding} bg-[#13352C] border border-[#207555] rounded-md flex items-center justify-between hover:bg-[#154033] transition-colors shadow-[0_0_8px_rgba(104,230,179,0.3)]`}
            onClick={() => executeTradeWithDirection('up')}
          >
            <div className="flex items-center">
              <ArrowUp className={`text-[#68E6B3] ${sizes.iconSize}`} />
            </div>
            <div className="flex flex-col items-end ml-1">
              <span className={`text-[#68E6B3] font-bold ${sizes.textSize}`}>+{(profitRate * 100).toFixed(0)}%</span>
              {!isSmallPhone && (
                <span className={`text-[#CDF7E6] ${sizes.textSize}`}>+{formatCurrency(possibleProfit)}</span>
              )}
            </div>
          </button>
          
          {/* Кнопка DOWN */}
          <button
            className={`${sizes.height} ${sizes.padding} bg-[#34161A] border border-[#72272A] rounded-md flex items-center justify-between hover:bg-[#3E191D] transition-colors shadow-[0_0_8px_rgba(227,114,114,0.3)]`}
            onClick={() => executeTradeWithDirection('down')}
          >
            <div className="flex items-center">
              <ArrowDown className={`text-[#E37272] ${sizes.iconSize}`} />
            </div>
            <div className="flex flex-col items-end ml-1">
              <span className={`text-[#E37272] font-bold ${sizes.textSize}`}>+{(profitRate * 100).toFixed(0)}%</span>
              {!isSmallPhone && (
                <span className={`text-[#EDA1A1] ${sizes.textSize}`}>+{formatCurrency(possibleProfit)}</span>
              )}
            </div>
          </button>
        </div>
      </div>
      
      {isAmountModalOpen && (
        <AmountSelectorModal
          isOpen={isAmountModalOpen}
          onClose={handleCloseAmountModal}
          currentAmount={amount}
          onAmountChange={handleSetAmount}
          balance={currentUser?.real_balance || currentUser?.balance || 0}
        />
      )}
      
      {isTimeModalOpen && (
        <ExpirationSelectorModal
          isOpen={isTimeModalOpen}
          onClose={handleCloseTimeModal}
          currentTimeFrame={timeFrame}
          onTimeFrameChange={handleSetTimeFrame}
        />
      )}
    </div>
  );
}