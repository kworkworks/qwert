import { useState, useEffect } from "react";
import { Clock, ArrowUp, ArrowDown, X, TrendingUp, TrendingDown, Calendar, DollarSign } from "lucide-react";
import { useTradeStore } from "@/store/trade-store";
import { Trade, TradeDirection, TimeFrame, Asset } from "@/lib/types";
import { formatCurrency, formatPrice } from "@/lib/utils";

interface PendingOrdersDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isDemoMode?: boolean;
}

export default function PendingOrdersDrawer({ isOpen, onClose, isDemoMode = false }: PendingOrdersDrawerProps) {
  const { 
    trades, 
    demoTrades,
    tournamentTrades,
    currentUser,
    updateActiveTrades 
  } = useTradeStore();
  
  // Определяем текущий тип счета
  const accountType = currentUser?.currentAccountType || 'real';
  
  // Выбираем сделки для текущего режима
  const currentTrades = isDemoMode ? demoTrades :
                      accountType === 'tournament' ? tournamentTrades :
                      trades;
  
  // Фильтруем отложенные ордера
  const pendingOrders = currentTrades.filter(trade => trade.isPending && trade.status === 'pending');
  const priceOrders = pendingOrders.filter(trade => trade.pendingType === 'price');
  const timeOrders = pendingOrders.filter(trade => trade.pendingType === 'time');
  
  useEffect(() => {
    if (isOpen) {
      
      updateActiveTrades();
      
      
      const intervalId = setInterval(() => {
        updateActiveTrades();
      }, 5000);
      
      return () => clearInterval(intervalId);
    }
  }, [isOpen, updateActiveTrades]);

  return (
    <div className={`fixed inset-y-0 left-0 w-full md:w-80 z-50 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out`}>
      <div className="h-full bg-[#172124] border-r border-[#252F33] flex flex-col shadow-xl">
        <div className="py-3 px-4 border-b border-[#252F33] flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-lg bg-[#FFD166] bg-opacity-20 flex items-center justify-center mr-3">
              <Clock className="w-4 h-4 text-[#FFD166]" />
            </div>
            <h2 className="text-base font-semibold">Отложенные ордера</h2>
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
                <h3 className="text-xs text-[#6C7275]">Всего</h3>
                <div className="w-5 h-5 rounded-md bg-[#FFD166] bg-opacity-10 flex items-center justify-center">
                  <Clock className="w-3 h-3 text-[#FFD166]" />
                </div>
              </div>
              <div className="text-base font-bold">{pendingOrders.length}</div>
            </div>
            
            <div className="bg-[#080A0B] rounded-lg p-2.5">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-xs text-[#6C7275]">По цене</h3>
                <div className="w-5 h-5 rounded-md bg-[#36DE9A] bg-opacity-10 flex items-center justify-center">
                  <ArrowUp className="w-3 h-3 text-[#36DE9A]" />
                </div>
              </div>
              <div className="text-base font-bold">
                {priceOrders.length}
              </div>
            </div>
            
            <div className="bg-[#080A0B] rounded-lg p-2.5">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-xs text-[#6C7275]">По времени</h3>
                <div className="w-5 h-5 rounded-md bg-[#FF5C5C] bg-opacity-10 flex items-center justify-center">
                  <ArrowDown className="w-3 h-3 text-[#FF5C5C]" />
                </div>
              </div>
              <div className="text-base font-bold">
                {timeOrders.length}
              </div>
            </div>
          </div>

          <div className="bg-[#080A0B] rounded-lg p-3 mb-3">
            <h3 className="text-xs font-medium mb-3">Создать отложенный ордер</h3>
            <PendingOrderCreationPanel />
          </div>
          
          <div className="bg-[#080A0B] rounded-lg p-3">
            <h3 className="text-xs font-medium mb-2">Все отложенные ордера</h3>
            
            {pendingOrders.length === 0 ? (
              <div className="text-center py-4 text-[#4D5559] text-xs">
                Нет отложенных ордеров
              </div>
            ) : (
              <div className="space-y-2">
                {pendingOrders.map(order => (
                  <PendingOrderCard key={order.id} order={order} />
                ))}
              </div>
            )}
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

function PendingOrderCreationPanel() {
  const {
    assets, 
    selectedAsset,
    selectAsset,
    pendingOrderDirection,
    pendingOrderAmount,
    pendingOrderTimeframe,
    pendingOrderTargetPrice,
    setPendingOrderDirection,
    setPendingOrderAmount,
    setPendingOrderTimeframe,
    setPendingOrderTargetPrice,
    createPendingOrder,
    createScheduledOrder
  } = useTradeStore();

  const [activeTab, setActiveTab] = useState<'price' | 'time'>('price');
  const [scheduledTime, setScheduledTime] = useState<Date>(new Date(Date.now() + 60 * 60 * 1000)); 
  
  
  const handleCreatePendingOrder = () => {
    if (!selectedAsset || !pendingOrderDirection || pendingOrderAmount <= 0) return;
    
    if (activeTab === 'price' && pendingOrderTargetPrice) {
      createPendingOrder(
        pendingOrderDirection, 
        pendingOrderAmount, 
        pendingOrderTimeframe,
        pendingOrderTargetPrice
      );
    } else if (activeTab === 'time' && scheduledTime) {
      createScheduledOrder(
        pendingOrderDirection, 
        pendingOrderAmount, 
        pendingOrderTimeframe,
        scheduledTime
      );
    }
    
    
    setPendingOrderDirection(null);
    setPendingOrderAmount(100);
    setPendingOrderTargetPrice(null);
  };
  
  
  const handleDirectionSelect = (direction: TradeDirection) => {
    setPendingOrderDirection(direction);
  };
  
  
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value) && value > 0) {
      setPendingOrderAmount(value);
    }
  };
  
  
  const handleAssetSelect = (asset: Asset) => {
    selectAsset(asset);
  };
  
  
  const handleTargetPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value) && value > 0) {
      setPendingOrderTargetPrice(value);
    }
  };
  
  
  const handleTimeframeSelect = (timeframe: TimeFrame) => {
    setPendingOrderTimeframe(timeframe);
  };
  
  
  const handleScheduledTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedDateTime = new Date(e.target.value);
    setScheduledTime(selectedDateTime);
  };
  
  return (
    <div className="space-y-3">
      
      <div className="flex bg-[#172124] rounded-lg p-1">
        <button 
          className={`flex-1 py-1.5 rounded-md font-medium text-xs ${activeTab === 'price' ? 'bg-[#252F33] text-white' : 'text-[#6C7275]'}`}
          onClick={() => setActiveTab('price')}
        >
          По цене
        </button>
        <button 
          className={`flex-1 py-1.5 rounded-md font-medium text-xs ${activeTab === 'time' ? 'bg-[#252F33] text-white' : 'text-[#6C7275]'}`}
          onClick={() => setActiveTab('time')}
        >
          По времени
        </button>
      </div>
      
      <div>
        <label className="block text-xs text-[#6C7275] mb-1">Актив</label>
        <select 
          className="w-full bg-[#172124] border border-[#252F33] rounded-lg p-1.5 text-xs"
          value={selectedAsset?.id || ''}
          onChange={(e) => {
            const asset = assets.find(a => a.id === e.target.value);
            if (asset) handleAssetSelect(asset);
          }}
        >
          {assets.map(asset => (
            <option key={asset.id} value={asset.id}>{asset.name} ({asset.symbol})</option>
          ))}
        </select>
      </div>
      
      <div>
        <label className="block text-xs text-[#6C7275] mb-1">Направление</label>
        <div className="grid grid-cols-2 gap-2">
          <button 
            className={`py-1.5 px-2 rounded-lg flex items-center justify-center text-xs font-medium border ${
              pendingOrderDirection === 'up' 
                ? 'bg-[#36DE9A]/10 border-[#36DE9A] text-[#36DE9A]' 
                : 'border-[#252F33] text-[#6C7275]'
            }`}
            onClick={() => handleDirectionSelect('up')}
          >
            <TrendingUp className="w-3 h-3 mr-1" />
            Вверх
          </button>
          <button 
            className={`py-1.5 px-2 rounded-lg flex items-center justify-center text-xs font-medium border ${
              pendingOrderDirection === 'down' 
                ? 'bg-[#FF5C5C]/10 border-[#FF5C5C] text-[#FF5C5C]' 
                : 'border-[#252F33] text-[#6C7275]'
            }`}
            onClick={() => handleDirectionSelect('down')}
          >
            <TrendingDown className="w-3 h-3 mr-1" />
            Вниз
          </button>
        </div>
      </div>
      
      <div>
        <label className="block text-xs text-[#6C7275] mb-1">Сумма</label>
        <div className="relative">
          <input 
            type="number" 
            className="w-full bg-[#172124] border border-[#252F33] rounded-lg p-1.5 text-xs pl-7"
            value={pendingOrderAmount}
            onChange={handleAmountChange}
            min="10"
            step="10"
          />
          <DollarSign className="absolute left-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-[#6C7275]" />
        </div>
      </div>
      
      <div>
        <label className="block text-xs text-[#6C7275] mb-1">Время экспирации</label>
        <div className="grid grid-cols-4 gap-1">
          {['1m', '5m', '15m', '1h'].map((tf) => (
            <button 
              key={tf}
              className={`py-1 px-1 rounded-lg text-xs font-medium ${
                pendingOrderTimeframe === tf 
                  ? 'bg-[#252F33] text-white' 
                  : 'bg-[#172124] text-[#6C7275]'
              }`}
              onClick={() => handleTimeframeSelect(tf as TimeFrame)}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>
      
      {activeTab === 'price' && (
        <div>
          <label className="block text-xs text-[#6C7275] mb-1">Целевая цена</label>
          <div className="relative">
            <input 
              type="number" 
              className="w-full bg-[#172124] border border-[#252F33] rounded-lg p-1.5 text-xs"
              value={pendingOrderTargetPrice || selectedAsset?.currentPrice.toFixed(5) || ''}
              onChange={handleTargetPriceChange}
              step="0.00001"
            />
          </div>
          <div className="mt-1 text-xs text-[#6C7275] flex justify-between text-[10px]">
            <span>Текущая: {selectedAsset ? formatPrice(selectedAsset.currentPrice) : '0.00000'}</span>
            {pendingOrderTargetPrice && selectedAsset && (
              <span className={pendingOrderTargetPrice > selectedAsset.currentPrice ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}>
                {pendingOrderTargetPrice > selectedAsset.currentPrice ? '+' : ''}
                {((pendingOrderTargetPrice - selectedAsset.currentPrice) / selectedAsset.currentPrice * 100).toFixed(2)}%
              </span>
            )}
          </div>
        </div>
      )}
      
      {activeTab === 'time' && (
        <div>
          <label className="block text-xs text-[#6C7275] mb-1">Запланированное время</label>
          <div className="relative">
            <input 
              type="datetime-local" 
              className="w-full bg-[#172124] border border-[#252F33] rounded-lg p-1.5 text-xs"
              min={new Date().toISOString().slice(0, 16)}
              value={scheduledTime.toISOString().slice(0, 16)}
              onChange={handleScheduledTimeChange}
            />
            <Calendar className="absolute right-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-[#6C7275]" />
          </div>
        </div>
      )}
      
      <button 
        className="w-full py-2 bg-[#FFD166] hover:bg-[#FFDC85] text-black font-medium rounded-lg transition-colors text-xs"
        onClick={handleCreatePendingOrder}
      >
        Создать отложенный ордер
      </button>
    </div>
  );
}

function PendingOrderCard({ order }: { order: Trade }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isPriceOrder = order.pendingType === 'price';
  const isTimeOrder = order.pendingType === 'time';
  const [timeLeft, setTimeLeft] = useState<number>(0);

  const currentPrice = useTradeStore(state => 
    state.assets.find(a => a.id === order.assetId)?.currentPrice || 0
  );
  
  useEffect(() => {
    if (isTimeOrder && order.scheduledTime) {
      const calculateTimeLeft = () => {
        const now = new Date();
        const scheduledDate = new Date(order.scheduledTime!);
        const diff = Math.max(0, Math.floor((scheduledDate.getTime() - now.getTime()) / 1000));
        setTimeLeft(diff);
      };
      
      calculateTimeLeft();
      const interval = setInterval(calculateTimeLeft, 1000);
      return () => clearInterval(interval);
    }
  }, [isTimeOrder, order.scheduledTime]);
  
  const pricePercentage = isPriceOrder && order.targetPrice 
    ? Math.abs((currentPrice - order.targetPrice) / order.targetPrice * 100)
    : 0;
    
  // Форматируем дату создания
  const createdDate = order.createdAt ? new Date(order.createdAt) : new Date();
  const formattedDate = createdDate.toLocaleDateString('ru-RU') + ', ' + 
                    createdDate.toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'});
  
  // Потенциальная прибыль
  const potentialProfit = order.amount * 0.87;
  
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
              {order.assetName} {order.assetName.includes('OTC') ? '' : 'OTC'}
              <span className="ml-1.5 bg-[#FFD166]/10 text-[#FFD166] text-xs px-1.5 py-0.5 rounded-sm">
                {isPriceOrder ? 'Цена' : 'Время'}
              </span>
            </div>
            <div className="text-xs text-[#6C7275]">{formattedDate}</div>
          </div>
          <div className="text-right">
            <div className="font-medium text-sm">{formatCurrency(order.amount)}</div>
            <div className="text-xs text-[#FFD166]">+{formatCurrency(potentialProfit)}</div>
          </div>
        </div>
        
        {/* Дополнительная информация при раскрытии */}
        {isExpanded && (
          <div className="mt-2 pt-2 border-t border-[#2A353A] text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col">
                <span className="text-[#6C7275]">Направление:</span>
                <span className={`font-medium ${order.direction === 'up' ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}`}>
                  {order.direction === 'up' ? '↑ Вверх' : '↓ Вниз'}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[#6C7275]">Таймфрейм:</span>
                <span className="font-medium">{order.timeFrame}</span>
              </div>
              
              {isPriceOrder && order.targetPrice ? (
                <>
                  <div className="flex flex-col">
                    <span className="text-[#6C7275]">Тип ордера:</span>
                    <span className="font-medium text-[#FFD166]">По цене</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#6C7275]">Текущая цена:</span>
                    <span className="font-medium">{formatPrice(currentPrice)}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#6C7275]">Целевая цена:</span>
                    <span className="font-medium text-[#FFD166]">{formatPrice(order.targetPrice)}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#6C7275]">Разница:</span>
                    <span className="font-medium text-[#FFD166]">{pricePercentage.toFixed(2)}%</span>
                  </div>
                </>
              ) : isTimeOrder && order.scheduledTime ? (
                <>
                  <div className="flex flex-col">
                    <span className="text-[#6C7275]">Тип ордера:</span>
                    <span className="font-medium text-[#FFD166]">По времени</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#6C7275]">Дата активации:</span>
                    <span className="font-medium">{new Date(order.scheduledTime).toLocaleDateString('ru-RU')}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#6C7275]">Время активации:</span>
                    <span className="font-medium">
                      {new Date(order.scheduledTime).toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'})}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#6C7275]">Осталось:</span>
                    <span className="font-medium text-[#FFD166]">
                      {Math.floor(timeLeft / 3600).toString().padStart(2, '0')}:
                      {Math.floor((timeLeft % 3600) / 60).toString().padStart(2, '0')}:
                      {Math.floor(timeLeft % 60).toString().padStart(2, '0')}
                    </span>
                  </div>
                </>
              ) : null}
              
              <div className="flex flex-col">
                <span className="text-[#6C7275]">Сумма сделки:</span>
                <span className="font-medium">{formatCurrency(order.amount)}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[#6C7275]">Прибыль (87%):</span>
                <span className="font-medium text-[#FFD166]">+{formatCurrency(potentialProfit)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}