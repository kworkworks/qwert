import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import Sidebar from "@/components/sidebar";
import ChartContainer from "@/components/trade/chart-container";
import TradingOptions from "@/components/trade/trading-options";
import { useTradeStore } from "@/store/trade-store";
import { useAuthStore } from "@/store/auth-store";
import { useAdminStore } from "@/store/admin-store";
import { formatCurrency } from "@/lib/utils";
import { useScreenBreakpoints } from "@/hooks/use-mobile";
import { Menu, ArrowUp, ArrowDown } from "lucide-react";
import ActiveTradesDrawer from "@/components/trade/active-trades-drawer";
import PendingOrdersDrawer from "@/components/trade/pending-orders-drawer";
import FavoritePairs from "@/components/trade/favorite-pairs";
import CabinetModal from "@/components/cabinet-modal";
import BalanceModal from "@/components/balance-modal";
import { useLanguage } from "@/hooks/use-language";

// Удалены режимы счетов, теперь используется только реальный счет

export default function TradePage() {
  const [_, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuthStore();
  const { 
    selectedAsset, 
    currentUser, 
    updateChartData, 
    updateActiveTrades,
    switchAccountType,
    activeTimeframe,
    setTimeframe
  } = useTradeStore();
  
  // Синхронизируем пользователя из auth store с trade store
  useEffect(() => {
    if (isAuthenticated && user && !currentUser) {
      console.log('Синхронизация данных пользователя из auth store в trade store');
      // Вместо прямого вызова setCurrentUser, который не доступен, 
      // используем useTradeStore.setState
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

  
  useEffect(() => {
    setIsSidebarVisible(!isMobile);
  }, [isMobile]);
  
  // Демо-режим и связанная с ним логика удалены
  
  // Заголовок страницы
  const pageTitle = 'Трейдинг';
  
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

  const openActiveTradesDrawer = () => {
    setIsActiveTradesOpen(true);
    if (isMobile) setIsSidebarVisible(false);
  };

  const closeActiveTradesDrawer = () => {
    setIsActiveTradesOpen(false);
  };

  const openPendingOrdersDrawer = () => {
    setIsPendingOrdersOpen(true);
    if (isMobile) setIsSidebarVisible(false);
  };

  const closePendingOrdersDrawer = () => {
    setIsPendingOrdersOpen(false);
  };

  const toggleSidebar = () => {
    setIsSidebarVisible(!isSidebarVisible);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {isSidebarVisible && <Sidebar />}
      
      <main className="flex-1 flex flex-col overflow-hidden">
        
        <header className="h-14 landscape:h-10 md:h-16 px-3 md:px-6 border-b border-[#172124] flex items-center justify-between bg-[#080A0B] flex-shrink-0">
          <div className="flex items-center space-x-2 md:space-x-4">
            {isMobile && (
              <button 
                onClick={toggleSidebar}
                className="p-1 mr-1 rounded-md hover:bg-[#172124]"
              >
                <Menu size={20} />
              </button>
            )}
            
            {/* Удалено отображение демо-режима */}
            
            <div className="flex items-center space-x-2 overflow-x-auto hide-scrollbar">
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
                <span className="font-medium text-[#36DE9A]">
                  {formatCurrency(currentUser.balance || 0)}
                  {/* Удалены все упоминания демо-счета и турнирного счета */}
                </span>
                <svg className="w-3 h-3 md:w-4 md:h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 9L12 16L5 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            )}
            <div className="flex items-center gap-2">
              {useAuthStore.getState().isAdmin() && (
                <a
                  href="/admin"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-[#384145] flex items-center justify-center text-xs md:text-sm cursor-pointer hover:bg-[#4D5559] transition-colors text-[#FFD166]"
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 13.3333H12V14.6666H4V13.3333ZM7.99998 1.33331L12.6666 4.66665V7.33331C12.6666 10.0733 10.74 12.4133 8.00002 12.6666C5.25998 12.4133 3.33329 10.0733 3.33329 7.33331V4.66665L7.99998 1.33331ZM7.99998 11.3333C9.84665 11.3333 11.3333 9.84665 11.3333 7.99998V5.73331L7.99998 3.33331L4.66665 5.73331V7.99998C4.66665 9.84665 6.15332 11.3333 7.99998 11.3333ZM7.99998 9.99998C6.89331 9.99998 5.99998 9.10665 5.99998 7.99998C5.99998 6.89331 6.89331 5.99998 7.99998 5.99998C9.10665 5.99998 9.99998 6.89331 9.99998 7.99998C9.99998 9.10665 9.10665 9.99998 7.99998 9.99998Z" fill="#FFD166"/>
                  </svg>
                </a>
              )}
              <button 
                ref={profileButtonRef}
                onClick={() => setIsCabinetModalOpen(true)}
                className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-[#384145] flex items-center justify-center text-xs md:text-sm cursor-pointer hover:bg-[#4D5559] transition-colors"
              >
                {currentUser?.username.substring(0, 2).toUpperCase() || "DP"}
              </button>
            </div>
          </div>
        </header>

        
        <div className="grid grid-cols-12 gap-2 md:gap-4 p-2 md:p-4 flex-1 overflow-hidden relative">
          <div className="col-span-12 h-full">
            <ChartContainer 
              selectedTimeFrame={activeTimeframe}
              onTimeFrameChange={(timeframe) => setTimeframe(timeframe)}
            />
          </div>
        </div>
        
        
        <ActiveTradesDrawer 
          isOpen={isActiveTradesOpen} 
          onClose={closeActiveTradesDrawer} 
        />
        <PendingOrdersDrawer 
          isOpen={isPendingOrdersOpen} 
          onClose={closePendingOrdersDrawer} 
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
