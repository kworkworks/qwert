import { useTradeStore } from "@/store/trade-store";
import { formatCurrency, formatPrice, formatTimeLeft, formatDateTime } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Trade, PendingType } from "@/lib/types";
import { Clock, TrendingUp, TrendingDown } from "lucide-react";

function ActiveTradeCard({ trade }: { trade: Trade }) {
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const expiryDate = new Date(trade.expiryTime);
      const diff = Math.max(0, Math.floor((expiryDate.getTime() - now.getTime()) / 1000));
      setTimeLeft(diff);
    };
    
    calculateTimeLeft();
    
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [trade.expiryTime]);

  const currentPrice = useTradeStore(state => 
    state.assets.find(a => a.id === trade.assetId)?.currentPrice || 0
  );

  // Если openPrice равен null, сравнение не имеет смысла
  // Используем 0 как запасной вариант, хотя на самом деле для активных сделок openPrice не должен быть null
  const tradeOpenPrice = trade.openPrice || 0;
  
  const isWinning = 
    (trade.direction === 'up' && currentPrice > tradeOpenPrice) ||
    (trade.direction === 'down' && currentPrice < tradeOpenPrice);
    
  const potentialProfit = isWinning ? trade.amount * 0.87 : -trade.amount;
  
  // Рассчитываем разницу в пунктах (1 пункт = 0.0001)
  const priceDiff = Math.abs(currentPrice - tradeOpenPrice);
  const priceDiffPoints = Math.round(priceDiff * 10000); // Convert to points (4 decimal places)
  const priceDiffDirection = 
    (trade.direction === 'up' && currentPrice > tradeOpenPrice) || 
    (trade.direction === 'down' && currentPrice < tradeOpenPrice) 
      ? '+' : '-';
  
  // Форматируем дату открытия
  const openDate = trade.openTime ? new Date(trade.openTime) : new Date();
  const formattedDate = openDate.toLocaleDateString('ru-RU') + ', ' + 
                      openDate.toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'});

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div 
      className={`bg-[#252F33] rounded-lg p-2.5 relative overflow-hidden cursor-pointer transition-all ${isExpanded ? 'shadow-md' : ''}`}
      onClick={toggleExpand}
    >
      <div className={`absolute left-0 top-0 h-full w-1 ${isWinning ? 'bg-[#36DE9A]' : 'bg-[#FF5C5C]'}`}></div>
      
      {/* Компактный вид */}
      <div className="flex flex-col">
        <div className="flex justify-between items-start">
          <div>
            <div className="font-medium text-sm">{trade.assetName} {trade.assetName.includes('OTC') ? '' : 'OTC'}</div>
            <div className="text-xs text-[#6C7275]">{formattedDate}</div>
          </div>
          <div className={`text-right ${isWinning ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}`}>
            <div className="font-medium text-sm">{isWinning ? `+${formatCurrency(potentialProfit)}` : formatCurrency(potentialProfit)}</div>
            <div className="text-xs flex items-center justify-end">
              {priceDiffDirection}{priceDiffPoints}
            </div>
          </div>
        </div>
        
        {/* Дополнительная информация, показывается только при раскрытии */}
        {isExpanded && (
          <div className="mt-2 pt-2 border-t border-[#2A353A] text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col">
                <span className="text-[#6C7275]">Направление:</span>
                <span className={`font-medium ${trade.direction === 'up' ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}`}>
                  {trade.direction === 'up' ? '↑ Вверх' : '↓ Вниз'}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[#6C7275]">Таймфрейм:</span>
                <span className="font-medium">{trade.timeFrame}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[#6C7275]">Цена открытия:</span>
                <span className="font-medium">{formatPrice(tradeOpenPrice)}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[#6C7275]">Текущая цена:</span>
                <span className={`font-medium flex items-center ${isWinning ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}`}>
                  {formatPrice(currentPrice)}
                  <span className="ml-1 text-[10px]">
                    {priceDiffDirection}{priceDiffPoints}
                  </span>
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[#6C7275]">Сумма:</span>
                <span className="font-medium">{formatCurrency(trade.amount)}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[#6C7275]">Осталось времени:</span>
                <span className="font-medium text-[#FFD166]">{formatTimeLeft(timeLeft)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PendingOrderCard({ trade }: { trade: Trade }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const currentPrice = useTradeStore(state => 
    state.assets.find(a => a.id === trade.assetId)?.currentPrice || 0
  );
  
  const isPriceOrder = trade.pendingType === 'price';
  const isTimeOrder = trade.pendingType === 'time';
  
  const targetPercent = isPriceOrder && trade.targetPrice 
    ? Math.abs((currentPrice - trade.targetPrice) / trade.targetPrice * 100)
    : 0;
  
  const [timeToActivation, setTimeToActivation] = useState<number>(0);
  
  useEffect(() => {
    if (isTimeOrder && trade.scheduledTime) {
      const calculateTimeToActivation = () => {
        const now = new Date();
        const scheduledDate = new Date(trade.scheduledTime!);
        const diff = Math.max(0, Math.floor((scheduledDate.getTime() - now.getTime()) / 1000));
        setTimeToActivation(diff);
      };
  
      calculateTimeToActivation();
      
      const interval = setInterval(calculateTimeToActivation, 1000);
      return () => clearInterval(interval);
    }
  }, [isTimeOrder, trade.scheduledTime]);
  
  // Форматируем дату создания
  const createdDate = trade.createdAt ? new Date(trade.createdAt) : new Date();
  const formattedDate = createdDate.toLocaleDateString('ru-RU') + ', ' + 
                    createdDate.toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'});
  
  // Потенциальная прибыль
  const potentialProfit = trade.amount * 0.87;
  
  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };
  
  return (
    <div 
      className={`bg-[#252F33] rounded-lg p-2.5 relative overflow-hidden cursor-pointer transition-all ${isExpanded ? 'shadow-md' : ''}`}
      onClick={toggleExpand}
    >
      <div className="absolute left-0 top-0 h-full w-1 bg-[#FFD166]"></div>
      
      {/* Компактный вид */}
      <div className="flex flex-col">
        <div className="flex justify-between items-start">
          <div>
            <div className="font-medium text-sm flex items-center">
              {trade.assetName} {trade.assetName.includes('OTC') ? '' : 'OTC'}
              <span className="ml-1.5 bg-[#FFD166]/10 text-[#FFD166] text-xs px-1.5 py-0.5 rounded-sm">
                {isPriceOrder ? 'Цена' : 'Время'}
              </span>
            </div>
            <div className="text-xs text-[#6C7275]">{formattedDate}</div>
          </div>
          <div className="text-right text-[#FFD166]">
            <div className="font-medium text-sm">+{formatCurrency(potentialProfit)}</div>
            <div className="text-xs">Отложенный</div>
          </div>
        </div>
        
        {/* Дополнительная информация при раскрытии */}
        {isExpanded && (
          <div className="mt-2 pt-2 border-t border-[#2A353A] text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col">
                <span className="text-[#6C7275]">Направление:</span>
                <span className={`font-medium ${trade.direction === 'up' ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}`}>
                  {trade.direction === 'up' ? '↑ Вверх' : '↓ Вниз'}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[#6C7275]">Таймфрейм:</span>
                <span className="font-medium">{trade.timeFrame}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[#6C7275]">Сумма:</span>
                <span className="font-medium">{formatCurrency(trade.amount)}</span>
              </div>
              
              {isPriceOrder && trade.targetPrice ? (
                <>
                  <div className="flex flex-col">
                    <span className="text-[#6C7275]">Тип ордера:</span>
                    <span className="font-medium text-[#FFD166]">По достижению цены</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#6C7275]">Целевая цена:</span>
                    <span className="font-medium text-[#FFD166]">{formatPrice(trade.targetPrice)}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#6C7275]">Текущая цена:</span>
                    <span className="font-medium">{formatPrice(currentPrice)}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#6C7275]">До активации:</span>
                    <span className="font-medium text-[#FFD166]">{targetPercent.toFixed(2)}%</span>
                  </div>
                </>
              ) : isTimeOrder && trade.scheduledTime ? (
                <>
                  <div className="flex flex-col">
                    <span className="text-[#6C7275]">Тип ордера:</span>
                    <span className="font-medium text-[#FFD166]">По времени</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#6C7275]">Запланирован на:</span>
                    <span className="font-medium">{formatDateTime(trade.scheduledTime)}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#6C7275]">Осталось:</span>
                    <span className="font-medium text-[#FFD166]">{formatTimeLeft(timeToActivation)}</span>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface ActiveTradesProps {
  isDemoMode?: boolean;
}

export default function ActiveTrades({ isDemoMode = false }: ActiveTradesProps) {
  const { 
    // Получаем данные для всех типов счетов
    activeTrades, 
    trades,
    demoActiveTrades,
    demoTrades,
    tournamentActiveTrades,
    tournamentTrades,
    currentUser
  } = useTradeStore();
  
  // Определяем текущий тип счета
  const accountType = currentUser?.currentAccountType || 'real';
  
  // Выбираем активные сделки в зависимости от режима
  const currentActiveTrades = isDemoMode ? demoActiveTrades : 
                            accountType === 'tournament' ? tournamentActiveTrades : 
                            activeTrades;
  
  // Выбираем все сделки (включая отложенные) в зависимости от режима
  const currentTrades = isDemoMode ? demoTrades :
                      accountType === 'tournament' ? tournamentTrades :
                      trades;
  
  // Фильтруем отложенные ордера только для текущего режима
  const pendingOrders = currentTrades.filter(trade => trade.isPending && trade.status === 'pending');
  
  return (
    <div className="bg-[#172124] rounded-xl overflow-hidden">
      <div className="border-b border-[#252F33] p-3 flex justify-between items-center">
        <h2 className="font-medium text-sm">
          {isDemoMode ? 'Демо-сделки' : 'Активные сделки'}
        </h2>
        <div className="flex gap-2">
          {pendingOrders.length > 0 && (
            <span className="bg-[#FFD166]/10 text-[#FFD166] text-xs px-1.5 py-0.5 rounded-sm">
              {pendingOrders.length} отлож.
            </span>
          )}
          <span className="bg-[#36DE9A]/10 text-[#36DE9A] text-xs px-1.5 py-0.5 rounded-sm">
            {currentActiveTrades.length} актив.
          </span>
        </div>
      </div>
      
      {pendingOrders.length > 0 && (
        <div className="border-b border-[#252F33]">
          <div className="px-3 pt-2 pb-1 text-xs font-medium text-[#4D5559]">Отложенные ордера</div>
          <div className="px-3 pb-2 space-y-2">
            {pendingOrders.map(trade => (
              <PendingOrderCard key={trade.id} trade={trade} />
            ))}
          </div>
        </div>
      )}
      
      <div className="p-3 space-y-2">
        <div className="text-xs font-medium text-[#4D5559] mb-1">Текущие сделки</div>
        {currentActiveTrades.length === 0 ? (
          <div className="text-center py-4 text-[#4D5559] text-xs">
            Нет активных сделок
          </div>
        ) : (
          currentActiveTrades.map(trade => (
            <ActiveTradeCard key={trade.id} trade={trade} />
          ))
        )}
      </div>
    </div>
  );
}
