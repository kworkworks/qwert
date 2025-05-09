import { useState, useEffect } from "react";
import { Trade } from "@/lib/types";
import { useTradeStore } from "@/store/trade-store";
import { formatCurrency, formatDateTime, formatPrice } from "@/lib/utils";
import { ChevronLeft, ArrowUp, ArrowDown, Clock, Zap, X } from "lucide-react";

interface TradeHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

// Отдельный компонент для карточки истории торговли
function TradeHistoryCard({ trade }: { trade: Trade }) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const calculatePriceDifference = (trade: Trade): number => {
    if (!trade.closePrice || !trade.openPrice) return 0;
    const diff = Math.abs(trade.closePrice - trade.openPrice);
    return parseFloat((diff * 10000).toFixed(1));
  };
  
  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };
  
  return (
    <div 
      key={trade.id} 
      className={`bg-[#0C0F10] rounded-lg overflow-hidden border border-[#172124] ${isExpanded ? 'shadow-md border-[#252F33]' : 'hover:border-[#252F33]'} transition-all duration-200 cursor-pointer`}
      onClick={toggleExpand}
    >
      {/* Компактный вид карточки - всегда виден */}
      <div className="p-3 flex items-center justify-between bg-gradient-to-r from-[#0F1214] to-[#131819]">
        <div className="flex items-center">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-2 ${
            trade.status === 'win' ? 'bg-[#13352C]' : 'bg-[#34161A]'
          }`}>
            {trade.direction === 'up' ? (
              <ArrowUp className={`w-3 h-3 ${trade.status === 'win' ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}`} />
            ) : (
              <ArrowDown className={`w-3 h-3 ${trade.status === 'win' ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}`} />
            )}
          </div>
          <div>
            <div className="text-sm font-medium">{trade.assetName}</div>
            <div className="text-xs text-[#819FA7]">{formatDateTime(trade.createdAt)}</div>
          </div>
        </div>
        <div className={`text-right ${trade.status === 'win' ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}`}>
          <div className="text-sm font-medium">
            {trade.status === 'win' ? '+' : '-'}{formatCurrency(Math.abs(trade.profit || 0))}
          </div>
          <div className="text-xs">
            {trade.status === 'win' ? 'Выигрыш' : 'Проигрыш'}
          </div>
        </div>
      </div>
      
      {/* Развернутая информация - видна только при isExpanded=true */}
      {isExpanded && (
        <div className="p-3 bg-[#0B0E0F]">
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="bg-[#0F1214] p-2 rounded-md">
              <div className="text-xs text-[#819FA7] mb-1">Сумма</div>
              <div className="text-sm font-medium">{formatCurrency(trade.amount)}</div>
            </div>
            <div className="bg-[#0F1214] p-2 rounded-md">
              <div className="text-xs text-[#819FA7] mb-1">Экспирация</div>
              <div className="text-sm font-medium">{trade.timeFrame}</div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="bg-[#0F1214] p-2 rounded-md">
              <div className="text-xs text-[#819FA7] mb-1">Цена открытия</div>
              <div className="text-sm font-medium">{trade.openPrice ? formatPrice(trade.openPrice) : '-'}</div>
            </div>
            <div className="bg-[#0F1214] p-2 rounded-md">
              <div className="text-xs text-[#819FA7] mb-1">Цена закрытия</div>
              <div className={`text-sm font-medium ${trade.closePrice ? (trade.status === 'win' ? 'text-[#36DE9A]' : 'text-[#FF5C5C]') : ''}`}>
                {trade.closePrice ? formatPrice(trade.closePrice) : '-'}
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#172124]">
            <div className="flex items-center px-2 py-1 bg-[#131819] rounded-full">
              <Zap className="w-3 h-3 mr-1.5 text-[#FFD166]" />
              <span className="text-xs font-medium text-[#FFD166]">
                Разница: {calculatePriceDifference(trade)} пунктов
              </span>
            </div>
            <div className="text-xs bg-[#131819] rounded-full px-2 py-1 text-[#819FA7]">
              {formatDateTime(trade.expiryTime)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TradeHistoryDrawer({ isOpen, onClose }: TradeHistoryDrawerProps) {
  const { tradeHistory } = useTradeStore();
  const [isAnimating, setIsAnimating] = useState(false);
  const [timeToUpdate, setTimeToUpdate] = useState<string>("23:00:00");
  
  // Функция вычисления времени до обновления (каждые 24 часа начиная с 00:00)
  const calculateTimeToUpdate = () => {
    const now = new Date();
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0); // Устанавливаем на полночь следующего дня
    
    // Вычисляем разницу между текущим временем и полночью
    let diff = midnight.getTime() - now.getTime();
    
    // Преобразуем миллисекунды в формат "ЧЧ"
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    return `${hours}`;
  };
  
  // Обновляем время каждую секунду
  useEffect(() => {
    if (isOpen) {
      const timer = setInterval(() => {
        setTimeToUpdate(calculateTimeToUpdate());
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isOpen]);
  
  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      // Устанавливаем начальное время до обновления
      setTimeToUpdate(calculateTimeToUpdate());
    } else {
      const timer = setTimeout(() => {
        setIsAnimating(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);
  
  if (!isOpen && !isAnimating) return null;
  
  return (
    <div 
      className={`fixed top-0 left-0 w-full h-full bg-black/50 z-40 transition-opacity duration-300 ${
        isOpen ? "opacity-100" : "opacity-0"
      }`}
      onClick={onClose}
    >
      <div 
        className={`absolute top-0 left-0 h-full w-full sm:w-[340px] bg-[#080A0B] z-50 border-r border-[#172124] transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col h-full">
          
          <div className="border-b border-[#172124] p-3 flex items-center justify-between bg-[#0C0F10]">
            <div className="flex items-center">
              <button onClick={onClose} className="mr-2">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-semibold">История сделок</h2>
            </div>
            <button onClick={onClose}>
              <X className="w-5 h-5" />
            </button>
          </div>
          
          
          <div className="p-3 border-b border-[#172124] bg-[#0C0F10]/50">
            <div className="flex items-center justify-between mb-1">
              <div className="text-sm text-[#819FA7]">Всего сделок: {tradeHistory.length}</div>
              <div className="text-sm text-[#819FA7]">
                {tradeHistory.filter(t => t.status === 'win').length} выигрышей / {tradeHistory.filter(t => t.status === 'loss').length} проигрышей
              </div>
            </div>
            <div className="flex items-center justify-end text-[10px] text-[#5F7175] mt-1">
              <Clock className="w-2.5 h-2.5 mr-1 text-[#5F7175] opacity-70" /> 
              <span className="opacity-70">Обновление: {timeToUpdate} ч</span>
            </div>
          </div>
          
          
          <div className="flex-1 overflow-y-auto history-scrollbar">
            {tradeHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <Clock className="w-12 h-12 mb-4 text-[#172124]" />
                <p className="text-[#819FA7] mb-2">История сделок пуста</p>
                <p className="text-[#475257] text-sm">Ваши завершенные сделки будут отображаться здесь</p>
              </div>
            ) : (
              <div className="space-y-3 p-3">
                {tradeHistory.map((trade) => (
                  <TradeHistoryCard key={trade.id} trade={trade} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}