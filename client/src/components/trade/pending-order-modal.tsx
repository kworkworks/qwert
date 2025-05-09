import { useState, useEffect } from "react";
import { X, CalendarClock, DollarSign } from "lucide-react";
import { useTradeStore } from "@/store/trade-store";
import { formatCurrency } from "@/lib/utils";
import { TimeFrame, TradeDirection, PendingType } from "@/lib/types";

export default function PendingOrderModal() {
  const { 
    selectedAsset,
    toggleModal,
    createPendingOrder,
    createScheduledOrder
  } = useTradeStore();
  
  const [pendingType, setPendingType] = useState<PendingType>("price");
  const [direction, setDirection] = useState<TradeDirection | null>(null);
  const [amount, setAmount] = useState<number>(100);
  const [timeFrame, setTimeFrame] = useState<TimeFrame>("1m");
  const [targetPrice, setTargetPrice] = useState<string>(selectedAsset?.currentPrice.toFixed(4) || "0");
  const [scheduledTime, setScheduledTime] = useState<string>("");
  const [scheduledDate, setScheduledDate] = useState<string>("");
  
  useEffect(() => {
    
    if (selectedAsset) {
      setTargetPrice(selectedAsset.currentPrice.toFixed(4));
    }
    
    
    const now = new Date();
    const fiveMinutesLater = new Date(now.getTime() + 5 * 60000);
    setScheduledDate(fiveMinutesLater.toISOString().split('T')[0]);
    setScheduledTime(
      `${fiveMinutesLater.getHours().toString().padStart(2, '0')}:${fiveMinutesLater.getMinutes().toString().padStart(2, '0')}`
    );
  }, [selectedAsset]);
  
  const profitRate = 0.87; 
  const possibleProfit = amount * profitRate;
  
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    if (!isNaN(value) && value > 0) {
      setAmount(value);
    }
  };
  
  const handleTargetPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    
    if (/^\d*\.?\d*$/.test(value)) {
      setTargetPrice(value);
    }
  };
  
  const handleCreateOrder = () => {
    if (!direction || !selectedAsset) return;
    
    if (pendingType === "price") {
      const targetPriceNum = parseFloat(targetPrice);
      if (isNaN(targetPriceNum)) return;
      
      createPendingOrder(direction, amount, timeFrame, targetPriceNum);
    } else if (pendingType === "time") {
      if (!scheduledDate || !scheduledTime) return;
      
      
      const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
      
      
      if (scheduledDateTime <= new Date()) {
        alert("Пожалуйста, выберите время в будущем");
        return;
      }
      
      createScheduledOrder(direction, amount, timeFrame, scheduledDateTime);
    }
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-[#172124] rounded-xl w-full max-w-md p-6 shadow-xl relative">
        <button 
          className="absolute top-4 right-4 text-[#4D5559] hover:text-white"
          onClick={toggleModal}
        >
          <X className="w-5 h-5" />
        </button>
        
        <h2 className="text-lg font-semibold mb-4">Создать отложенный ордер</h2>
        
        <div className="space-y-4">
          <div className="flex space-x-3 mb-4">
            <button 
              className={`flex-1 py-2 rounded-lg font-medium ${
                pendingType === 'price' 
                  ? 'bg-[#36DE9A]/10 hover:bg-[#36DE9A]/20 text-[#36DE9A] border border-[#36DE9A]/30' 
                  : 'bg-[#252F33] hover:bg-[#384145] text-white'
              }`}
              onClick={() => setPendingType('price')}
            >
              <div className="flex items-center justify-center">
                <DollarSign className="w-4 h-4 mr-2" />
                По цене
              </div>
            </button>
            <button 
              className={`flex-1 py-2 rounded-lg font-medium ${
                pendingType === 'time' 
                  ? 'bg-[#36DE9A]/10 hover:bg-[#36DE9A]/20 text-[#36DE9A] border border-[#36DE9A]/30' 
                  : 'bg-[#252F33] hover:bg-[#384145] text-white'
              }`}
              onClick={() => setPendingType('time')}
            >
              <div className="flex items-center justify-center">
                <CalendarClock className="w-4 h-4 mr-2" />
                По времени
              </div>
            </button>
          </div>
        
          <div className="space-y-2">
            <label className="text-sm text-[#4D5559]">Торговый инструмент</label>
            <div className="relative">
              <select className="w-full appearance-none bg-[#252F33] border border-[#384145] rounded-lg py-2 px-3 focus:border-[#36DE9A] focus:outline-none">
                <option>{selectedAsset?.symbol}</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 9L12 16L5 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
          </div>
          
          <div className="flex space-x-3 mb-4">
            <button 
              className={`flex-1 py-2 rounded-lg font-medium ${
                direction === 'up' 
                  ? 'bg-[#36DE9A]/10 hover:bg-[#36DE9A]/20 text-[#36DE9A] border border-[#36DE9A]/30' 
                  : 'bg-[#252F33] hover:bg-[#384145] text-white'
              }`}
              onClick={() => setDirection('up')}
            >
              Вверх
            </button>
            <button 
              className={`flex-1 py-2 rounded-lg font-medium ${
                direction === 'down' 
                  ? 'bg-[#FF5C5C]/10 hover:bg-[#FF5C5C]/20 text-[#FF5C5C] border border-[#FF5C5C]/30' 
                  : 'bg-[#252F33] hover:bg-[#384145] text-white'
              }`}
              onClick={() => setDirection('down')}
            >
              Вниз
            </button>
          </div>
          
          {pendingType === "price" ? (
            <div className="space-y-2">
              <label className="text-sm text-[#4D5559]">Целевая котировка</label>
              <input 
                type="text" 
                value={targetPrice} 
                onChange={handleTargetPriceChange}
                className="w-full bg-[#252F33] border border-[#384145] rounded-lg py-2 px-3 focus:border-[#36DE9A] focus:outline-none"
              />
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-sm text-[#4D5559]">Запланированное время</label>
              <div className="grid grid-cols-2 gap-2">
                <input 
                  type="date" 
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="bg-[#252F33] border border-[#384145] rounded-lg py-2 px-3 focus:border-[#36DE9A] focus:outline-none"
                />
                <input 
                  type="time" 
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="bg-[#252F33] border border-[#384145] rounded-lg py-2 px-3 focus:border-[#36DE9A] focus:outline-none"
                />
              </div>
            </div>
          )}
          
          <div className="space-y-2">
            <label className="text-sm text-[#4D5559]">Сумма ($)</label>
            <input 
              type="text" 
              value={amount} 
              onChange={handleAmountChange}
              className="w-full bg-[#252F33] border border-[#384145] rounded-lg py-2 px-3 focus:border-[#36DE9A] focus:outline-none"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm text-[#4D5559]">Время экспирации</label>
            <div className="flex space-x-2">
              {(['30s', '1m', '5m', '15m', '1h'] as TimeFrame[]).map((tf) => (
                <button 
                  key={tf}
                  onClick={() => setTimeFrame(tf)}
                  className={`px-3 py-1.5 text-sm rounded-lg ${
                    timeFrame === tf ? 'bg-[#36DE9A] bg-opacity-20 text-[#36DE9A]' : 'bg-[#252F33] hover:bg-[#384145]'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>
          
          <div className="bg-[#252F33] rounded-lg p-3 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[#4D5559]">Прибыль</span>
              <span className="text-[#36DE9A]">{(profitRate * 100).toFixed(0)}%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#4D5559]">Возможный выигрыш</span>
              <span>{formatCurrency(amount + possibleProfit)}</span>
            </div>
          </div>
          
          <div className="flex space-x-3 pt-2">
            <button 
              className="flex-1 bg-[#252F33] hover:bg-[#384145] py-2 rounded-lg font-medium"
              onClick={toggleModal}
            >
              Отмена
            </button>
            <button 
              className={`flex-1 py-2 rounded-lg font-medium ${
                direction ? 'bg-[#36DE9A] hover:bg-[#36DE9A]/80' : 'bg-[#252F33] opacity-50 cursor-not-allowed'
              }`}
              onClick={handleCreateOrder}
              disabled={!direction}
            >
              Создать
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
