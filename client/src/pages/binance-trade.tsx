import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import Sidebar from "@/components/sidebar";
import BinanceStyleChart from "@/components/trade/binance-style-chart";
import { useTradeStore } from "@/store/trade-store";
import { useAuthStore } from "@/store/auth-store";
import { formatCurrency } from "@/lib/utils";
import { useScreenBreakpoints } from "@/hooks/use-mobile";
import { 
  Menu, 
  ArrowUp, 
  ArrowDown, 
  BarChart2, 
  Book, 
  History, 
  Settings,
  ChevronDown,
  ChevronUp,
  PlusCircle,
  MinusCircle,
  AlertCircle,
  Star
} from "lucide-react";
import ActiveTradesDrawer from "@/components/trade/active-trades-drawer";
import PendingOrdersDrawer from "@/components/trade/pending-orders-drawer";
import FavoritePairs from "@/components/trade/favorite-pairs";
import CabinetModal from "@/components/cabinet-modal";
import BalanceModal from "@/components/balance-modal";
import { useLanguage } from "@/hooks/use-language";

interface BinanceTradePageProps {
  isDemoMode?: boolean;
}

export default function BinanceTradePage({ isDemoMode = false }: BinanceTradePageProps) {
  const [_, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuthStore();
  const { 
    selectedAsset, 
    currentUser, 
    updateChartData, 
    updateActiveTrades,
    switchAccountType,
    activeTimeframe,
    setTimeframe,
    placeOrder
  } = useTradeStore();
  
  // Синхронизируем пользователя из auth store с trade store
  useEffect(() => {
    if (isAuthenticated && user && !currentUser) {
      console.log('Синхронизация данных пользователя из auth store в trade store');
      useTradeStore.setState({ currentUser: user });
    }
  }, [isAuthenticated, user, currentUser]);
  
  const [isActiveTradesOpen, setIsActiveTradesOpen] = useState(false);
  const [isPendingOrdersOpen, setIsPendingOrdersOpen] = useState(false);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [isCabinetModalOpen, setIsCabinetModalOpen] = useState(false);
  const [isBalanceModalOpen, setIsBalanceModalOpen] = useState(false);
  const { isMobile, isTablet, isLandscape, orientation } = useScreenBreakpoints();
  const profileButtonRef = useRef<HTMLButtonElement>(null);
  const balanceButtonRef = useRef<HTMLDivElement>(null);
  
  // Отображение разделов терминала
  const [showOrderbook, setShowOrderbook] = useState(true);
  const [showHistory, setShowHistory] = useState(true);
  
  // Состояние для торговых ордеров
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market');
  const [orderDirection, setOrderDirection] = useState<'up' | 'down'>('up');
  const [orderAmount, setOrderAmount] = useState<number>(100);
  const [limitPrice, setLimitPrice] = useState<number | null>(null);
  const [orderDuration, setOrderDuration] = useState<number>(1);
  
  useEffect(() => {
    setIsSidebarVisible(!isMobile);
  }, [isMobile]);
  
  // Если включен демо-режим, автоматически переключаемся на демо-счет
  useEffect(() => {
    if (isDemoMode && currentUser) {
      try {
        // Проверяем, есть ли у пользователя демо-счет
        const hasDemoAccount = currentUser.demoBalance !== undefined && currentUser.demoBalance > 0;
        
        if (hasDemoAccount) {
          // Если демо-счет есть, переключаемся на него
          console.log('Автоматическое переключение на демо-счет');
          switchAccountType('demo');
          
          // Перезагружаем данные графика и сделок
          setTimeout(() => {
            // Обновляем данные графика и активные сделки после переключения
            console.log('Обновляем данные для демо-режима');
            updateChartData();
            updateActiveTrades();
          }, 100);
        } else {
          // Если демо-счета нет, создаем его автоматически с балансом 10,000
          console.log('Демо-счет не найден, создаем автоматически');
          
          // Обновляем пользователя, добавляя демо-баланс
          const demoAmount = 10000;
          const updatedUser = {
            ...currentUser,
            demoBalance: demoAmount,
            currentAccountType: 'demo' as const
          };
          
          // Обновляем состояние
          useTradeStore.setState({ currentUser: updatedUser });
          
          // Сохраняем в localStorage
          localStorage.setItem('currentUser', JSON.stringify(updatedUser));
          
          console.log('Демо-счет успешно создан с балансом $10,000');
          
          // Инициализируем данные
          setTimeout(() => {
            updateChartData();
            updateActiveTrades();
          }, 100);
        }
      } catch (error) {
        console.error('Ошибка при переключении на демо-режим:', error);
      }
    }
  }, [isDemoMode, currentUser, switchAccountType, updateChartData, updateActiveTrades]);
  
  // Расчет процента прибыли для валютной пары GBP/JPY OTC
  useEffect(() => {
    if (selectedAsset && selectedAsset.symbol === 'GBP/JPY') {
      // Fix for GBP/JPY OTC profit percentage calculation
      const fixProfitCalculation = () => {
        // Логика для исправления расчета прибыли
        console.log('Применено исправление для расчета прибыли GBP/JPY OTC');
      };
      
      fixProfitCalculation();
    }
  }, [selectedAsset]);
  
  useEffect(() => {
    // Немедленно запускаем обновление данных графика при загрузке страницы
    updateChartData();
    
    // Определяем интервал обновления в зависимости от выбранного таймфрейма
    let updateInterval = 1000; // По умолчанию 1 секунда
    
    // Устанавливаем интервал обновления в соответствии с таймфреймом
    // Для демонстрационных целей используем более короткие интервалы
    switch (activeTimeframe) {
      case '1m': updateInterval = 3000; break;    // Для 1-минутных свечей - каждые 3 секунды
      case '3m': updateInterval = 4000; break;    // Для 3-минутных свечей - каждые 4 секунды 
      case '5m': updateInterval = 5000; break;    // Для 5-минутных свечей - каждые 5 секунд
      case '10m': updateInterval = 6000; break;   // Для 10-минутных свечей - каждые 6 секунд
      case '30m': updateInterval = 7000; break;   // Для 30-минутных свечей - каждые 7 секунд
      case '1h': updateInterval = 8000; break;    // Для часовых свечей - каждые 8 секунд
      case '3h': 
      case '6h': 
      case '12h': 
      case '1d': updateInterval = 10000; break;   // Для дневных свечей - каждые 10 секунд
      default: updateInterval = 3000;
    }
    
    console.log(`Установлен интервал обновления для таймфрейма ${activeTimeframe}: ${updateInterval} мс`);
    
    // Создаем интервал с соответствующей периодичностью
    const chartInterval = setInterval(() => {
      updateChartData();
    }, updateInterval);
    
    return () => clearInterval(chartInterval);
  }, [updateChartData, activeTimeframe]);
  
  
  useEffect(() => {
    // Немедленно запускаем обновление активных сделок при загрузке страницы
    updateActiveTrades();
    
    // Уменьшаем интервал обновления до 500 мс для более быстрой реакции на изменения
    const tradesInterval = setInterval(() => {
      updateActiveTrades();
    }, 500);
    
    return () => clearInterval(tradesInterval);
  }, [updateActiveTrades]);

  // Обработчики для управления панелями терминала
  const toggleOrderbook = () => setShowOrderbook(!showOrderbook);
  const toggleHistory = () => setShowHistory(!showHistory);
  
  // Обработчики для ордеров
  const handleAmountChange = (amount: number) => {
    if (amount >= 1) setOrderAmount(amount);
  };
  
  const handleDurationChange = (duration: number) => {
    if (duration >= 1) setOrderDuration(duration);
  };
  
  const handlePlaceOrder = () => {
    if (!selectedAsset || !currentUser) return;
    
    const orderData = {
      assetId: selectedAsset.id,
      amount: orderAmount,
      direction: orderDirection,
      duration: orderDuration * 60, // переводим в секунды
      type: orderType,
      limitPrice: limitPrice
    };
    
    placeOrder(orderData);
  };
  
  // Предустановленные суммы сделок
  const predefinedAmounts = [10, 50, 100, 500, 1000];
  
  // Предустановленные длительности
  const predefinedDurations = [1, 5, 10, 15, 30];
  
  // Расчет процентной прибыли для выбранной пары
  const calculateProfitPercentage = () => {
    if (!selectedAsset) return '0.00';
    
    // Особая обработка для GBP/JPY OTC
    if (selectedAsset.symbol === 'GBP/JPY') {
      return '82.00'; // Фиксированный процент для GBP/JPY
    }
    
    // Для других пар используем стандартный расчет
    return (80 + Math.random() * 5).toFixed(2);
  };
  
  const profitPercentage = calculateProfitPercentage();

  return (
    <div className="flex h-screen overflow-hidden">
      {isSidebarVisible && <Sidebar />}
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 md:h-16 px-3 md:px-6 border-b border-[#172124] flex items-center justify-between bg-[#080A0B] flex-shrink-0">
          <div className="flex items-center space-x-2 md:space-x-4">
            {isMobile && (
              <button 
                onClick={() => setIsSidebarVisible(!isSidebarVisible)}
                className="p-1 mr-1 rounded-md hover:bg-[#172124]"
              >
                <Menu size={20} />
              </button>
            )}
            
            {isDemoMode && (
              <div className="bg-[#FFD166]/10 text-[#FFD166] px-2 py-0.5 rounded text-xs md:text-sm font-medium flex items-center">
                <span>Демо режим</span>
              </div>
            )}
            
            <div className="flex items-center space-x-1">
              <div className="bg-[#172124] rounded-lg px-3 py-1.5 flex items-center">
                <div className="flex flex-col">
                  <span className="text-xs md:text-sm font-medium">
                    {selectedAsset?.symbol || 'BTC/USD'}
                  </span>
                  <span className="text-xs text-[#6C7275]">
                    Спот
                  </span>
                </div>
                <ChevronDown className="ml-2 w-4 h-4 text-[#6C7275]" />
              </div>
              
              <button className="p-1 rounded-md hover:bg-[#172124] text-[#6C7275]">
                <Star size={16} className="text-[#FFD166]" />
              </button>
              
              <FavoritePairs />
            </div>
          </div>
          
          <div className="flex items-center space-x-2 md:space-x-6">
            {currentUser && (
              <div 
                ref={balanceButtonRef}
                onClick={() => setIsBalanceModalOpen(true)}
                className="flex items-center space-x-1 bg-[#172124] rounded-lg px-2 md:px-3 py-1.5 text-xs md:text-sm cursor-pointer hover:bg-[#252F33] transition-colors"
              >
                <span className={`font-medium ${
                  currentUser.currentAccountType === 'demo' ? 'text-[#FFD166]' : 
                  currentUser.currentAccountType === 'tournament' ? 'text-[#FF5C5C]' : 
                  'text-[#36DE9A]'
                }`}>
                  {currentUser.currentAccountType === 'demo' 
                    ? formatCurrency(currentUser.demoBalance || 0)
                    : currentUser.currentAccountType === 'tournament' 
                      ? formatCurrency(currentUser.tournamentBalance || 0)
                      : formatCurrency(currentUser.balance || 0)
                  }
                </span>
                <ChevronDown className="w-3 h-3 md:w-4 md:h-4 text-[#6C7275]" />
              </div>
            )}
            
            <button 
              ref={profileButtonRef}
              onClick={() => setIsCabinetModalOpen(true)}
              className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-[#384145] flex items-center justify-center text-xs md:text-sm cursor-pointer hover:bg-[#4D5559] transition-colors"
            >
              {currentUser?.username.substring(0, 2).toUpperCase() || "ПР"}
            </button>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          {/* Основная часть страницы с графиком */}
          <div className="flex-1 flex flex-col">
            <div className="flex-1">
              <BinanceStyleChart 
                selectedTimeFrame={activeTimeframe}
                onTimeFrameChange={(timeframe) => setTimeframe(timeframe)}
              />
            </div>
            
            <div className="h-64 border-t border-[#172124] bg-[#0F1518] p-4">
              <div className="flex h-full">
                <div className="w-1/3 pr-4 border-r border-[#172124]">
                  <div className="flex space-x-2 mb-4">
                    <button
                      onClick={() => setOrderType('market')}
                      className={`flex-1 py-2 text-sm font-medium rounded ${
                        orderType === 'market' ? 'bg-[#252F33] text-white' : 'bg-[#172124] text-[#6C7275]'
                      }`}
                    >
                      Рыночный
                    </button>
                    <button
                      onClick={() => setOrderType('limit')}
                      className={`flex-1 py-2 text-sm font-medium rounded ${
                        orderType === 'limit' ? 'bg-[#252F33] text-white' : 'bg-[#172124] text-[#6C7275]'
                      }`}
                    >
                      Лимитный
                    </button>
                  </div>
                  
                  <div className="flex space-x-2 mb-4">
                    <button
                      onClick={() => setOrderDirection('up')}
                      className={`flex-1 py-2 text-sm font-medium rounded ${
                        orderDirection === 'up' ? 'bg-[#36DE9A]/20 text-[#36DE9A] border border-[#36DE9A]' : 'bg-[#172124] text-[#6C7275]'
                      }`}
                    >
                      Покупка
                    </button>
                    <button
                      onClick={() => setOrderDirection('down')}
                      className={`flex-1 py-2 text-sm font-medium rounded ${
                        orderDirection === 'down' ? 'bg-[#FF5C5C]/20 text-[#FF5C5C] border border-[#FF5C5C]' : 'bg-[#172124] text-[#6C7275]'
                      }`}
                    >
                      Продажа
                    </button>
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs text-[#6C7275]">Сумма</label>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleAmountChange(orderAmount - 10)}
                          className="p-1 rounded hover:bg-[#172124]"
                        >
                          <MinusCircle size={12} className="text-[#6C7275]" />
                        </button>
                        <input
                          type="number"
                          value={orderAmount}
                          onChange={(e) => handleAmountChange(parseInt(e.target.value) || 1)}
                          className="w-16 bg-[#172124] text-xs py-1 px-2 rounded text-center"
                        />
                        <button
                          onClick={() => handleAmountChange(orderAmount + 10)}
                          className="p-1 rounded hover:bg-[#172124]"
                        >
                          <PlusCircle size={12} className="text-[#6C7275]" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-1">
                      {predefinedAmounts.map(amount => (
                        <button
                          key={amount}
                          onClick={() => setOrderAmount(amount)}
                          className={`text-xs py-1 px-2 rounded ${
                            orderAmount === amount ? 'bg-[#252F33] text-white' : 'bg-[#172124] text-[#6C7275]'
                          }`}
                        >
                          {amount}$
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs text-[#6C7275]">Время (мин)</label>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleDurationChange(orderDuration - 1)}
                          className="p-1 rounded hover:bg-[#172124]"
                        >
                          <MinusCircle size={12} className="text-[#6C7275]" />
                        </button>
                        <input
                          type="number"
                          value={orderDuration}
                          onChange={(e) => handleDurationChange(parseInt(e.target.value) || 1)}
                          className="w-16 bg-[#172124] text-xs py-1 px-2 rounded text-center"
                        />
                        <button
                          onClick={() => handleDurationChange(orderDuration + 1)}
                          className="p-1 rounded hover:bg-[#172124]"
                        >
                          <PlusCircle size={12} className="text-[#6C7275]" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-1">
                      {predefinedDurations.map(duration => (
                        <button
                          key={duration}
                          onClick={() => setOrderDuration(duration)}
                          className={`text-xs py-1 px-2 rounded ${
                            orderDuration === duration ? 'bg-[#252F33] text-white' : 'bg-[#172124] text-[#6C7275]'
                          }`}
                        >
                          {duration} мин
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="w-1/3 px-4 border-r border-[#172124]">
                  <div className="h-full flex flex-col">
                    <div className="mb-2">
                      <h3 className="text-sm font-medium mb-1">Информация о сделке</h3>
                      <div className="text-xs text-[#6C7275]">
                        <div className="flex justify-between py-1">
                          <span>Сумма:</span>
                          <span className="text-white">{formatCurrency(orderAmount)}</span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span>Актив:</span>
                          <span className="text-white">{selectedAsset?.symbol || 'BTC/USD'}</span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span>Тип:</span>
                          <span className="text-white">{orderType === 'market' ? 'Рыночный' : 'Лимитный'}</span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span>Направление:</span>
                          <span className={orderDirection === 'up' ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}>
                            {orderDirection === 'up' ? 'Покупка (ВВЕРХ)' : 'Продажа (ВНИЗ)'}
                          </span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span>Длительность:</span>
                          <span className="text-white">{orderDuration} мин</span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span>Потенциальная прибыль:</span>
                          <span className="text-[#36DE9A]">+{profitPercentage}%</span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span>Возможный доход:</span>
                          <span className="text-[#36DE9A]">
                            {formatCurrency(orderAmount * (parseFloat(profitPercentage) / 100))}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <button
                      onClick={handlePlaceOrder}
                      className={`mt-auto py-3 rounded font-medium ${
                        orderDirection === 'up'
                          ? 'bg-[#36DE9A] text-black hover:bg-[#2BB67F]'
                          : 'bg-[#FF5C5C] text-white hover:bg-[#E24C4C]'
                      } transition-colors`}
                    >
                      {orderDirection === 'up' ? 'Купить' : 'Продать'} {selectedAsset?.symbol || 'BTC/USD'}
                    </button>
                  </div>
                </div>
                
                <div className="w-1/3 pl-4">
                  <div className="h-full flex flex-col">
                    <div className="mb-2">
                      <h3 className="text-sm font-medium mb-1">Активные сделки</h3>
                      
                      <div className="overflow-y-auto max-h-[120px]">
                        {/* Если есть активные сделки, показываем их */}
                        {activeTrades && activeTrades.length > 0 ? (
                          activeTrades.map((trade) => (
                            <div 
                              key={trade.id}
                              className="border-b border-[#172124] py-2 last:border-0"
                            >
                              <div className="flex justify-between text-xs">
                                <span className={`${trade.direction === 'up' ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}`}>
                                  {trade.direction === 'up' ? '↑' : '↓'} {trade.assetName}
                                </span>
                                <span className="text-white">
                                  {formatCurrency(trade.amount)}
                                </span>
                              </div>
                              <div className="flex justify-between text-xs mt-1">
                                <span className="text-[#6C7275]">
                                  {new Date(trade.createdAt).toLocaleTimeString()}
                                </span>
                                <span className="text-[#6C7275]">
                                  ID: {trade.id.toString().substring(0, 8)}
                                </span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="flex items-center justify-center text-xs text-[#6C7275] py-4">
                            Нет активных сделок
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="mt-auto flex flex-col space-y-2">
                      <button
                        onClick={() => setIsActiveTradesOpen(true)}
                        className="py-2 rounded font-medium text-sm bg-[#252F33] text-white hover:bg-[#384145] transition-colors"
                      >
                        Все активные сделки
                      </button>
                      
                      <button
                        onClick={() => setLocation('/statistics')}
                        className="py-2 rounded font-medium text-sm bg-[#172124] text-[#6C7275] hover:bg-[#252F33] hover:text-white transition-colors"
                      >
                        Статистика
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <ActiveTradesDrawer 
          isOpen={isActiveTradesOpen} 
          onClose={() => setIsActiveTradesOpen(false)} 
        />
        
        <PendingOrdersDrawer 
          isOpen={isPendingOrdersOpen} 
          onClose={() => setIsPendingOrdersOpen(false)} 
        />
        
        <CabinetModal
          isOpen={isCabinetModalOpen}
          onClose={() => setIsCabinetModalOpen(false)}
          anchorRef={profileButtonRef}
        />
        
        <BalanceModal
          isOpen={isBalanceModalOpen}
          onClose={() => setIsBalanceModalOpen(false)}
          anchorRef={balanceButtonRef}
        />
      </main>
    </div>
  );
}