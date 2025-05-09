import { BarChart3, Briefcase, User, ShieldCheck, Settings, History, Wallet, Clock, Link } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect, useRef } from "react";
import ActiveTradesDrawer from "@/components/trade/active-trades-drawer";
import PendingOrdersDrawer from "@/components/trade/pending-orders-drawer";
import TradeHistoryDrawer from "@/components/trade/trade-history-drawer";
import SettingsModal from "@/components/settings-modal";
import AccountSelectorModal from "@/components/account-selector-modal";
import logoImage from "../assets/pocket-option-logo.png";
import { useLanguage } from "@/hooks/use-language";
import { useTradeStore } from "@/store/trade-store";

function getSidebarTabs(t: any): SidebarTab[] {
  return [
    {
      name: t.sidebar.trading,
      icon: BarChart3,
      active: false,
      path: `/ru`,
    },
    {
      name: t.sidebar.active,
      icon: Wallet,
      active: false,
      type: "drawer",
      drawerType: "activeTrades"
    },
    {
      name: t.sidebar.pending,
      icon: Clock,
      active: false,
      type: "drawer",
      drawerType: "pendingOrders"
    },
    {
      name: t.sidebar.history,
      icon: History,
      active: false,
      type: "drawer",
      drawerType: "tradeHistory"
    },
    {
      name: t.sidebar.finances,
      icon: Briefcase,
      active: false,
      path: `/ru/finances`,
    },
    {
      name: t.sidebar.profile,
      icon: User,
      active: false,
      path: `/ru/cabinet`,
    },
    {
      name: t.sidebar.safe,
      icon: ShieldCheck,
      active: false,
      path: `/ru/safe`,
    },
    {
      name: t.affiliate.title,
      icon: Link,
      active: false,
      path: `/ru/affiliate`,
    }
  ];
}

function getBottomTabs(t: any): SidebarTab[] {
  return [
    {
      name: t.sidebar.settings,
      icon: Settings,
      active: false,
      path: `/ru/settings`
    }
  ];
}

interface SidebarTab {
  name: string;
  icon: any;
  active: boolean;
  path?: string;
  type?: string;
  drawerType?: string;
}

export default function Sidebar() {
  const [activeTradesOpen, setActiveTradesOpen] = useState(false);
  const [pendingOrdersOpen, setPendingOrdersOpen] = useState(false);
  const [tradeHistoryOpen, setTradeHistoryOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [accountSelectorOpen, setAccountSelectorOpen] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const { t } = useLanguage();
  const { activeTrades, updateActiveTrades, trades, tradeHistory } = useTradeStore();
  const settingsButtonRef = useRef<HTMLButtonElement>(null);
  const tradingButtonRef = useRef<HTMLAnchorElement>(null);
  
  const sidebarTabs = getSidebarTabs(t);
  const bottomTabs = getBottomTabs(t);
  
  useEffect(() => {
    // Обновляем активные сделки каждые 2 секунды
    const interval = setInterval(() => {
      updateActiveTrades();
    }, 2000);
    
    return () => clearInterval(interval);
  }, [updateActiveTrades]);

  
  useEffect(() => {
    
    if (activeTradesOpen || pendingOrdersOpen || tradeHistoryOpen) {
      setSidebarVisible(false);
    } else {
      setSidebarVisible(true);
    }
  }, [activeTradesOpen, pendingOrdersOpen, tradeHistoryOpen]);
  
  
  const toggleDrawer = (drawerType: string, e?: React.MouseEvent) => {
    
    if (e) e.preventDefault();

    if (drawerType === 'activeTrades') {
      
      if (pendingOrdersOpen) setPendingOrdersOpen(false);
      if (tradeHistoryOpen) setTradeHistoryOpen(false);
      
      setActiveTradesOpen(!activeTradesOpen);
    } else if (drawerType === 'pendingOrders') {
      
      if (activeTradesOpen) setActiveTradesOpen(false);
      if (tradeHistoryOpen) setTradeHistoryOpen(false);
      
      setPendingOrdersOpen(!pendingOrdersOpen);
    } else if (drawerType === 'tradeHistory') {
      
      if (activeTradesOpen) setActiveTradesOpen(false);
      if (pendingOrdersOpen) setPendingOrdersOpen(false);
      
      setTradeHistoryOpen(!tradeHistoryOpen);
    }
  };
  
  return (
    <>
      <aside className={`w-[88px] xxs:w-[58px] iphone6:w-[45px] flex-shrink-0 bg-[#080A0B] border-r border-[#172124] flex flex-col items-center py-1 xxs:py-0.5 iphone6:py-0 transition-all duration-300 ${sidebarVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-full'}`}>
        
        <div className="w-9 h-9 xxs:w-6 xxs:h-6 iphone6:w-4 iphone6:h-4 mb-2 xxs:mb-1.5 iphone6:mb-0.5 rounded-lg xxs:rounded-md iphone6:rounded overflow-hidden flex items-center justify-center shadow-lg">
          <img 
            src={logoImage} 
            alt="Logo" 
            className="w-full h-full object-cover"
          />
        </div>

        <div className="w-16 xxs:w-8 iphone6:w-6 h-[1px] bg-[#172124] rounded-full mb-2 xxs:mb-1 iphone6:mb-0.5"></div>

        
        <nav className="flex flex-col items-center gap-2 xxs:gap-1.5 iphone6:gap-1 w-full">
          {sidebarTabs.map((tab: SidebarTab) => {
            
            if (tab.type === "drawer" || tab.type === "modal") {
              let isActive = false;
              let activeColor = "";
              
              if (tab.type === "drawer") {
                isActive = tab.drawerType === 'activeTrades' 
                  ? activeTradesOpen 
                  : tab.drawerType === 'pendingOrders' 
                    ? pendingOrdersOpen 
                    : tab.drawerType === 'tradeHistory'
                      ? tradeHistoryOpen
                      : false;
                
                activeColor = tab.drawerType === 'activeTrades' 
                  ? "text-[#36DE9A]" 
                  : tab.drawerType === 'pendingOrders'
                    ? "text-[#FFD166]"
                    : "text-[#EF476F]";
              }
              
              const handleClick = (e: React.MouseEvent) => {
                if (e) e.preventDefault();
                
                if (tab.type === "drawer") {
                  toggleDrawer(tab.drawerType as string, e);
                }
              };
              
              return (
                <button 
                  key={tab.name}
                  onClick={handleClick}
                  className={cn("sidebar-tab relative", isActive && "active")}
                >
                  <tab.icon 
                    className={cn("sidebar-tab-icon w-4 h-4 xxs:w-3 xxs:h-3 iphone6:w-2.5 iphone6:h-2.5", isActive && activeColor)} 
                  />
                  <span className={cn("sidebar-tab-label", isActive && activeColor)}>{tab.name}</span>
                  
                  {tab.drawerType === 'activeTrades' && activeTrades.length > 0 && (
                    <div className="absolute -top-1.5 right-0 w-4 h-4 xxs:w-3.5 xxs:h-3.5 iphone6:w-3 iphone6:h-3 bg-[#36DE9A] rounded-full flex items-center justify-center shadow-md">
                      <span className="text-[10px] xxs:text-[8px] iphone6:text-[7px] text-black font-bold">{activeTrades.length}</span>
                    </div>
                  )}
                  
                  {tab.drawerType === 'pendingOrders' && trades.filter(trade => trade.isPending).length > 0 && (
                    <div className="absolute -top-1.5 right-0 w-4 h-4 xxs:w-3.5 xxs:h-3.5 iphone6:w-3 iphone6:h-3 bg-[#FFD166] rounded-full flex items-center justify-center shadow-md">
                      <span className="text-[10px] xxs:text-[8px] iphone6:text-[7px] text-black font-bold">{trades.filter(trade => trade.isPending).length}</span>
                    </div>
                  )}
                </button>
              );
            }
            
            // Специальная обработка для кнопки "Торговля"
            if (tab.name === t.sidebar.trading) {
              return (
                <a 
                  key={tab.name}
                  ref={tradingButtonRef}
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setAccountSelectorOpen(true);
                  }}
                  className={cn("sidebar-tab", tab.active && "active")}
                >
                  <tab.icon className={cn("sidebar-tab-icon w-4 h-4 xxs:w-3 xxs:h-3 iphone6:w-2.5 iphone6:h-2.5", tab.active && "text-[#36DE9A]")} />
                  <span className={cn("sidebar-tab-label", tab.active && "text-[#36DE9A]")}>{tab.name}</span>
                </a>
              );
            }
            
            // Другие пункты меню
            return (
              <a 
                key={tab.name}
                href={tab.path}
                className={cn("sidebar-tab", tab.active && "active")}
              >
                <tab.icon className={cn("sidebar-tab-icon w-4 h-4 xxs:w-3 xxs:h-3 iphone6:w-2.5 iphone6:h-2.5", tab.active && "text-[#36DE9A]")} />
                <span className={cn("sidebar-tab-label", tab.active && "text-[#36DE9A]")}>{tab.name}</span>
              </a>
            );
          })}
        </nav>

        <div className="mt-auto">
          {bottomTabs.map((tab: SidebarTab, i: number) => (
            <a 
              key={tab.name}
              href={tab.path}
              className={cn(
                "sidebar-tab", 
                tab.active && "active",
                i > 0 && "mt-2 xxs:mt-1.5 iphone6:mt-0.5"
              )}
            >
              <tab.icon className="sidebar-tab-icon w-4 h-4 xxs:w-3 xxs:h-3 iphone6:w-2.5 iphone6:h-2.5" />
              <span className="sidebar-tab-label">{tab.name}</span>
            </a>
          ))}
        </div>
      </aside>
      
      
      <ActiveTradesDrawer 
        isOpen={activeTradesOpen} 
        onClose={() => {
          setActiveTradesOpen(false);
          setSidebarVisible(true);
        }} 
      />
      
      <PendingOrdersDrawer 
        isOpen={pendingOrdersOpen} 
        onClose={() => {
          setPendingOrdersOpen(false);
          setSidebarVisible(true);
        }} 
      />
      
      <TradeHistoryDrawer 
        isOpen={tradeHistoryOpen} 
        onClose={() => {
          setTradeHistoryOpen(false);
          setSidebarVisible(true);
        }} 
      />

      <SettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        anchorRef={settingsButtonRef}
      />
      
      <AccountSelectorModal
        isOpen={accountSelectorOpen}
        onClose={() => setAccountSelectorOpen(false)}
        anchorRef={tradingButtonRef}
      />
    </>
  );
}