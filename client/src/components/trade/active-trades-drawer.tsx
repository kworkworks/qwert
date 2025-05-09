import { useState, useEffect } from "react";
import { BarChart, ArrowUp, ArrowDown, Wallet, X } from "lucide-react";
import { useTradeStore } from "@/store/trade-store";
import ActiveTrades from "./active-trades";

interface ActiveTradesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isDemoMode?: boolean;
}

export default function ActiveTradesDrawer({ isOpen, onClose, isDemoMode = false }: ActiveTradesDrawerProps) {
  // Получаем правильный массив активных сделок в зависимости от режима
  const { 
    activeTrades, 
    demoActiveTrades, 
    tournamentActiveTrades,
    currentUser,
    updateActiveTrades 
  } = useTradeStore();
  
  // Определяем текущий тип счета и соответствующие активные сделки
  const accountType = currentUser?.currentAccountType || 'real';
  
  // Выбираем активные сделки в зависимости от режима
  const currentActiveTrades = isDemoMode ? demoActiveTrades : 
                              accountType === 'tournament' ? tournamentActiveTrades : 
                              activeTrades;
  
  useEffect(() => {
    if (isOpen) {
      // Обновляем активные сделки при открытии и периодически
      updateActiveTrades();
      
      // Увеличиваем интервал обновления до 8 секунд для лучшей производительности
      const intervalId = setInterval(() => {
        updateActiveTrades();
      }, 8000); // Увеличен интервал с 5000 до 8000 мс
      
      return () => clearInterval(intervalId);
    }
  }, [isOpen, updateActiveTrades]);

  return (
    <div className={`fixed inset-y-0 left-0 w-full md:w-80 z-50 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out`}>
      <div className="h-full bg-[#172124] border-r border-[#252F33] flex flex-col shadow-xl">
        <div className="py-3 px-4 border-b border-[#252F33] flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-lg bg-[#36DE9A] bg-opacity-20 flex items-center justify-center mr-3">
              <Wallet className="w-4 h-4 text-[#36DE9A]" />
            </div>
            <h2 className="text-base font-semibold">Активные сделки</h2>
          </div>
          <button 
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-[#252F33] hover:bg-[#384145] flex items-center justify-center text-[#6C7275] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        
        <div className="p-3 overflow-auto flex-grow history-scrollbar">
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="bg-[#080A0B] rounded-lg p-2.5">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-xs text-[#6C7275]">Активные</h3>
                <div className="w-5 h-5 rounded-md bg-[#36DE9A] bg-opacity-10 flex items-center justify-center">
                  <BarChart className="w-3 h-3 text-[#36DE9A]" />
                </div>
              </div>
              <div className="text-base font-bold">{currentActiveTrades.length}</div>
            </div>
            
            <div className="bg-[#080A0B] rounded-lg p-2.5">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-xs text-[#6C7275]">Покупки</h3>
                <div className="w-5 h-5 rounded-md bg-[#36DE9A] bg-opacity-10 flex items-center justify-center">
                  <ArrowUp className="w-3 h-3 text-[#36DE9A]" />
                </div>
              </div>
              <div className="text-base font-bold">
                {currentActiveTrades.filter(trade => trade.direction === "up").length}
              </div>
            </div>
            
            <div className="bg-[#080A0B] rounded-lg p-2.5">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-xs text-[#6C7275]">Продажи</h3>
                <div className="w-5 h-5 rounded-md bg-[#FF5C5C] bg-opacity-10 flex items-center justify-center">
                  <ArrowDown className="w-3 h-3 text-[#FF5C5C]" />
                </div>
              </div>
              <div className="text-base font-bold">
                {currentActiveTrades.filter(trade => trade.direction === "down").length}
              </div>
            </div>
          </div>

          <div className="bg-[#080A0B] rounded-lg p-2">
            <h3 className="text-xs font-medium mb-2 px-1 pt-1">Все активные сделки</h3>
            <ActiveTrades isDemoMode={isDemoMode} />
          </div>
        </div>
      </div>
      
      <div 
        className={`fixed inset-0 bg-black bg-opacity-50 md:bg-opacity-0 z-[-1] ${isOpen ? 'block' : 'hidden'} md:hidden`} 
        onClick={onClose}
      />
    </div>
  );
}