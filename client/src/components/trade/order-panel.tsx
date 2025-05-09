import { useState } from "react";
import { useTradeStore } from "@/store/trade-store";
import { TimeFrame, TradeDirection } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import AmountSelectorModal from "./amount-selector-modal";
import ExpirationSelectorModal from "./expiration-selector-modal";

export default function OrderPanel() {
  const { 
    selectedAsset,
    createTrade,
    currentUser
  } = useTradeStore();
  
  const [direction, setDirection] = useState<TradeDirection | null>(null);
  const [amount, setAmount] = useState<number>(100);
  const [timeFrame, setTimeFrame] = useState<TimeFrame>("1m");
  const [isAmountModalOpen, setIsAmountModalOpen] = useState<boolean>(false);
  const [isTimeModalOpen, setIsTimeModalOpen] = useState<boolean>(false);
  
  const profitRate = 0.87; 
  const possibleProfit = direction ? amount * profitRate : 0;
  
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    if (!isNaN(value) && value > 0) {
      setAmount(value);
    }
  };
  
  const handleAmountIncrease = (increment: number) => {
    setAmount(amount + increment);
  };
  
  const handleOpenAmountModal = () => {
    setIsAmountModalOpen(true);
  };
  
  const handleCloseAmountModal = () => {
    setIsAmountModalOpen(false);
  };
  
  const handleSetAmount = (newAmount: number) => {
    setAmount(newAmount);
  };
  
  const executeTradeWithDirection = (dir: TradeDirection) => {
    if (!selectedAsset) return;
    
    
    createTrade(dir, amount, timeFrame);
    
    
    setDirection(null);
  };
  
  return (
    <div className="bg-[#172124] rounded-xl overflow-hidden">
      <div className="border-b border-[#252F33] p-4">
        <h2 className="font-medium">Настройка сделки</h2>
      </div>
      <div className="p-4">
        
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-sm text-[#4D5559]">Сумма ($)</label>
            <div className="relative">
              <div 
                className="w-full bg-[#252F33] border border-[#384145] rounded-lg py-2 px-3 flex items-center cursor-pointer"
                onClick={handleOpenAmountModal}
              >
                <span className="text-white flex-1">{formatCurrency(amount)}</span>
                <div className="flex items-center">
                  <button
                    className="ml-2 bg-[#384145] hover:bg-[#4D5559] text-white rounded-md px-2 py-1 flex items-center text-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenAmountModal();
                    }}
                  >
                    <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 6V18M12 6L7 11M12 6L17 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Сумма
                  </button>
                </div>
              </div>
            </div>
            
            {isAmountModalOpen && (
              <AmountSelectorModal
                isOpen={isAmountModalOpen}
                onClose={handleCloseAmountModal}
                currentAmount={amount}
                onAmountChange={handleSetAmount}
                balance={currentUser?.balance || 10000}
              />
            )}
          </div>
          
          <div className="space-y-1">
            <label className="text-sm text-[#4D5559]">Время экспирации</label>
            <div 
              className="w-full bg-[#252F33] border border-[#384145] rounded-lg py-2 px-3 flex items-center cursor-pointer"
              onClick={() => setIsTimeModalOpen(true)}
            >
              <span className="text-white flex-1">
                {timeFrame === '30s' ? '30 секунд' : 
                  timeFrame === '1m' ? '1 минута' : 
                  timeFrame === '5m' ? '5 минут' : 
                  timeFrame === '15m' ? '15 минут' : 
                  timeFrame === '1h' ? '1 час' : 
                  timeFrame
                }
              </span>
              <div className="flex items-center">
                <button
                  className="ml-2 bg-[#384145] hover:bg-[#4D5559] text-white rounded-md px-2 py-1 flex items-center text-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsTimeModalOpen(true);
                  }}
                >
                  <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Время
                </button>
              </div>
            </div>
            
            {isTimeModalOpen && (
              <ExpirationSelectorModal
                isOpen={isTimeModalOpen}
                onClose={() => setIsTimeModalOpen(false)}
                currentTimeFrame={timeFrame}
                onTimeFrameChange={setTimeFrame}
              />
            )}
          </div>
          
          <div className="bg-[#252F33] rounded-lg p-3 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[#4D5559]">Прибыль</span>
              <span className="text-[#36DE9A]">{(profitRate * 100).toFixed(0)}%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#4D5559]">Чистая прибыль</span>
              <span>{formatCurrency(possibleProfit)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#4D5559]">Итого к выплате</span>
              <span>{formatCurrency(amount + possibleProfit)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
