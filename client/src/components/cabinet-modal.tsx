import React, { useState, useRef, useEffect } from 'react';
import { 
  X, Check, User, BarChart4, Gift, CreditCard, Bell, Sun, 
  Moon, Laptop, Globe, Languages, Settings, LogOut, Shield, Lock, 
  Info, Star, AlertTriangle, ArrowRight, ChevronRight, Clock
} from 'lucide-react';
import { FaRegCopy } from 'react-icons/fa';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/store/auth-store';
import { useTradeStore } from '@/store/trade-store';
import { useSettingsStore, AppTheme } from '@/store/settings-store';
import { useLanguage } from '@/hooks/use-language';
import ThemeModal from './modals/theme-modal';
import LanguageModal from './modals/language-modal';
import TimezoneModal from './modals/timezone-modal';
import PromoModal from './modals/promo-modal';
import NotificationsModal from './modals/notifications-modal';

interface CabinetModalProps {
  isOpen: boolean;
  onClose: () => void;
  anchorRef?: React.RefObject<HTMLElement>;
}

export default function CabinetModal({ isOpen, onClose, anchorRef }: CabinetModalProps) {
  const { currentUser, tradeHistory } = useTradeStore();
  const { logout, user, refreshUserData } = useAuthStore();
  const { theme, setTheme, timezone, setTimezone } = useSettingsStore();
  const { language, changeLanguage } = useLanguage();
  
  // Запрашиваем обновление данных пользователя при открытии модальной
  React.useEffect(() => {
    if (isOpen) {
      console.log("Cabinet modal opened, refreshing user data");
      refreshUserData();
    }
  }, [isOpen, refreshUserData]);
  
  const { toast } = useToast();
  const modalRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'vip' | 'security'>('profile');
  const [progressPercent, setProgressPercent] = useState<number>(65);
  const [copySuccess, setCopySuccess] = useState<boolean>(false);
  
  // Для работы с модальными окнами настроек
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [isTimezoneModalOpen, setIsTimezoneModalOpen] = useState(false);
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [isNotificationsModalOpen, setIsNotificationsModalOpen] = useState(false);
  
  const getPosition = () => {
    if (anchorRef?.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      const modalWidth = 272; 
      
      const rightOffset = window.innerWidth - rect.right + rect.width/2 - modalWidth/2;
      
      return {
        top: `${rect.bottom + 8}px`,
        right: `${Math.max(16, rightOffset)}px`, 
      };
    }
    return {
      top: '60px',
      right: '16px'
    };
  };
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);
  
  const getLast24HoursStats = () => {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);
    
    const tradesPast24h = tradeHistory.filter(
      trade => new Date(trade.createdAt) >= twentyFourHoursAgo
    );
    
    const totalTrades = tradesPast24h.length;
    const totalVolume = tradesPast24h.reduce((sum, trade) => sum + trade.amount, 0);
    const totalProfit = tradesPast24h.reduce((sum, trade) => {
      return sum + (trade.profit || 0);
    }, 0);
    
    return { totalTrades, totalVolume, totalProfit };
  };
  
  const copyUserId = () => {
    const idToCopy = user?.publicId || user?.id;
    if (idToCopy) {
      navigator.clipboard.writeText(String(idToCopy));
      setCopySuccess(true);
      toast({
        title: "ID скопирован",
        description: "ID пользователя скопирован в буфер обмена",
        duration: 2000,
      });
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  if (!isOpen) return null;

  const stats = getLast24HoursStats();
  const position = getPosition();

  return (
    <div>
      <div 
        ref={modalRef}
        className="fixed z-50 overflow-hidden bg-[#171D1F] rounded-lg border border-[#1B2123] shadow-xl w-[272px]"
        style={{
          top: position.top || '60px',
          right: position.right || '16px',
          maxHeight: 'calc(100vh - 70px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex border-b border-[#222B2D] bg-[#13181A]">
          <button 
            className={`flex-1 py-2.5 text-xs font-medium ${activeTab === 'profile' ? 'text-white border-b-2 border-[#36DE9A]' : 'text-[#728C94] hover:text-white'}`}
            onClick={() => setActiveTab('profile')}
          >
            Профиль
          </button>
          <button 
            className={`flex-1 py-2.5 text-xs font-medium ${activeTab === 'vip' ? 'text-white border-b-2 border-[#36DE9A]' : 'text-[#728C94] hover:text-white'}`}
            onClick={() => setActiveTab('vip')}
          >
            VIP статус
          </button>
          <button 
            className={`flex-1 py-2.5 text-xs font-medium ${activeTab === 'security' ? 'text-white border-b-2 border-[#36DE9A]' : 'text-[#728C94] hover:text-white'}`}
            onClick={() => setActiveTab('security')}
          >
            Безопасность
          </button>
        </div>

        {activeTab === 'profile' && (
          <>
            <div className="border-b border-[#1F2628] bg-[#101315] p-4 relative">
              <button 
                onClick={onClose}
                className="absolute top-3 right-3 text-gray-400 hover:text-white"
              >
                <X size={16} />
              </button>

              <div className="flex items-center mb-3">
                <div className="relative">
                  <div className="h-[40px] w-[40px] rounded-full bg-[#154033] flex items-center justify-center text-white font-medium">
                    {user?.username ? user.username.substring(0, 2).toUpperCase() : "DP"}
                  </div>
                  <div className="absolute -bottom-1 -right-1 h-5 w-5 bg-[#36DE9A] rounded-full flex items-center justify-center text-black font-bold text-[10px]">
                    1
                  </div>
                </div>
                <div className="ml-3">
                  <div className="font-medium text-white text-sm">
                    {user?.username || "Пользователь"}
                  </div>
                  <div className="flex items-center text-[10px] text-gray-400">
                    <span>ID {user?.publicId || user?.id || '—'}</span>
                    <button 
                      onClick={copyUserId} 
                      className="ml-1 text-[#36DE9A] hover:text-[#2dc987] transition-colors"
                    >
                      {copySuccess ? <Check size={12} /> : <FaRegCopy size={10} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-2 p-2 bg-[#0F1214] rounded-md border border-[#1F2628]">
                <div className="flex justify-between items-center">
                  <div className="text-white text-xs">Аккаунт активен</div>
                  <div className="text-[#36DE9A] text-xs font-medium flex items-center">
                    <Check size={12} className="mr-1" /> Верифицирован
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 border-b border-[#1F2628]">
              <div className="text-xs text-white font-medium mb-2">Статистика за 24 часа</div>
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-[#0F1214] p-2 rounded-md border border-[#1F2628]">
                  <div className="text-[11px] text-gray-400 mb-1">Сделки</div>
                  <div className="text-white text-xs font-medium">{stats.totalTrades}</div>
                </div>
                <div className="bg-[#0F1214] p-2 rounded-md border border-[#1F2628]">
                  <div className="text-[11px] text-gray-400 mb-1">Оборот</div>
                  <div className="text-white text-xs font-medium">
                    {stats.totalVolume.toLocaleString('ru-RU')} $
                  </div>
                </div>
                <div className="bg-[#0F1214] p-2 rounded-md border border-[#1F2628]">
                  <div className="text-[11px] text-gray-400 mb-1">Прибыль</div>
                  <div className={`text-xs font-medium ${stats.totalProfit >= 0 ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}`}>
                    {stats.totalProfit.toLocaleString('ru-RU')} $
                  </div>
                </div>
              </div>
            </div>

            <div className="py-2 px-3 overflow-y-auto max-h-[240px] custom-scrollbar">
              <div 
                className="flex items-center py-2 hover:bg-[#1A2023] px-2 rounded-md cursor-pointer group transition-all"
                onClick={() => {
                  onClose();
                  window.location.href = '/ru/profile';
                }}
              >
                <User className="text-[#728C94] group-hover:text-white mr-2 transition-all" size={16} />
                <div className="text-white text-xs">Профиль</div>
                <ChevronRight className="ml-auto text-[#728C94] group-hover:text-white transition-all" size={14} />
              </div>
              
              <div 
                className="flex items-center py-2 hover:bg-[#1A2023] px-2 rounded-md cursor-pointer group transition-all"
                onClick={() => {
                  onClose();
                  window.location.href = '/ru/statistics';
                }}
              >
                <BarChart4 className="text-[#728C94] group-hover:text-white mr-2 transition-all" size={16} />
                <div className="text-white text-xs">Статистика</div>
                <ChevronRight className="ml-auto text-[#728C94] group-hover:text-white transition-all" size={14} />
              </div>
              
              <div 
                className="flex items-center py-2 hover:bg-[#1A2023] px-2 rounded-md cursor-pointer group transition-all"
                onClick={() => {
                  onClose();
                  window.location.href = '/ru/finances';
                }}
              >
                <CreditCard className="text-[#728C94] group-hover:text-white mr-2 transition-all" size={16} />
                <div className="text-white text-xs">Финансы</div>
                <ChevronRight className="ml-auto text-[#728C94] group-hover:text-white transition-all" size={14} />
              </div>
              
              <div 
                className="flex items-center py-2 hover:bg-[#1A2023] px-2 rounded-md cursor-pointer group transition-all"
                onClick={() => {
                  onClose();
                  window.location.href = '/ru/settings';
                }}
              >
                <Settings className="text-[#728C94] group-hover:text-white mr-2 transition-all" size={16} />
                <div className="text-white text-xs">Настройки</div>
                <ChevronRight className="ml-auto text-[#728C94] group-hover:text-white transition-all" size={14} />
              </div>
              
              <div className="border-t border-[#1F2628] mt-2 pt-2">
                <div 
                  className="flex items-center py-2 hover:bg-[#1A2023] px-2 rounded-md cursor-pointer group transition-all"
                  onClick={() => {
                    logout();
                    onClose();
                    toast({
                      title: "Выход выполнен",
                      description: "Вы успешно вышли из системы",
                    });
                  }}
                >
                  <LogOut className="text-[#728C94] group-hover:text-white mr-2 transition-all" size={16} />
                  <div className="text-white text-xs">Выйти</div>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'vip' && (
          <div className="p-4 overflow-y-auto max-h-[500px] custom-scrollbar">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white font-medium">VIP Статус</h3>
              <h3 className="text-[#36DE9A] font-medium">Level 1</h3>
            </div>
            
            <div className="bg-[#13181A] border border-[#1F2628] rounded-lg p-3 mb-4">
              <div className="flex justify-between text-xs mb-2">
                <span className="text-gray-400">Прогресс до Level 2:</span>
                <span className="text-white">{progressPercent}%</span>
              </div>
              
              <div className="h-1.5 bg-[#1F2628] rounded-full w-full mb-2">
                <div 
                  className="h-full bg-gradient-to-r from-[#36DE9A] to-[#5D87FF] rounded-full" 
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between text-[10px] text-gray-400">
                <span>0</span>
                <span>Нужно: $10,000</span>
              </div>
            </div>
            
            <div className="bg-[#13181A] border border-[#1F2628] rounded-lg p-3 mb-4">
              <h4 className="text-white text-sm font-medium mb-3">Ваши преимущества</h4>
              
              <div className="space-y-2">
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full bg-[#36DE9A]/10 flex items-center justify-center mr-2">
                    <Star size={12} className="text-[#36DE9A]" />
                  </div>
                  <p className="text-xs text-white">Повышенный кэшбэк 5%</p>
                </div>
                
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full bg-[#36DE9A]/10 flex items-center justify-center mr-2">
                    <Star size={12} className="text-[#36DE9A]" />
                  </div>
                  <p className="text-xs text-white">Личный менеджер</p>
                </div>
                
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full bg-[#36DE9A]/10 flex items-center justify-center mr-2">
                    <Star size={12} className="text-[#36DE9A]" />
                  </div>
                  <p className="text-xs text-white">Приоритетная поддержка</p>
                </div>
              </div>
            </div>
            
            <div className="bg-[#13181A] border border-[#1F2628] rounded-lg p-3 mb-4">
              <h4 className="text-white text-sm font-medium mb-3">Level 2 открывает</h4>
              
              <div className="space-y-2">
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full bg-[#FFD166]/10 flex items-center justify-center mr-2">
                    <Star size={12} className="text-[#FFD166]" />
                  </div>
                  <p className="text-xs text-gray-400">Повышенный кэшбэк 7%</p>
                </div>
                
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full bg-[#FFD166]/10 flex items-center justify-center mr-2">
                    <Star size={12} className="text-[#FFD166]" />
                  </div>
                  <p className="text-xs text-gray-400">Еженедельные бонусы</p>
                </div>
                
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full bg-[#FFD166]/10 flex items-center justify-center mr-2">
                    <Star size={12} className="text-[#FFD166]" />
                  </div>
                  <p className="text-xs text-gray-400">Особые турниры с призами</p>
                </div>
              </div>
            </div>
            
            <div className="bg-[#13181A] border border-[#1F2628] rounded-lg p-3">
              <div className="flex items-start mb-2">
                <Info size={16} className="text-[#36DE9A] mr-2 mt-0.5" />
                <p className="text-xs text-white">Как повысить уровень?</p>
              </div>
              
              <p className="text-xs text-gray-400 pl-6">
                Торгуйте активно и увеличивайте свой торговый оборот. Каждые $1000 оборота
                приближают вас к следующему уровню VIP программы.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="p-4 overflow-y-auto max-h-[500px] custom-scrollbar">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white font-medium">Безопасность</h3>
            </div>
            
            <div className="bg-[#13181A] border border-[#1F2628] rounded-lg p-3 mb-4">
              <div className="flex items-center mb-2">
                <Shield className="text-[#FF5C5C] mr-2" size={18} />
                <h4 className="text-white text-sm font-medium">Низкий уровень защиты</h4>
              </div>
              
              <div className="h-1.5 bg-[#1F2628] rounded-full w-full mb-2">
                <div 
                  className="h-full bg-[#FF5C5C] rounded-full" 
                  style={{ width: `30%` }}
                ></div>
              </div>
              
              <div className="flex items-start mt-3">
                <AlertTriangle size={14} className="text-[#FFD166] mr-2 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-gray-400">
                  Рекомендуется включить двухфакторную аутентификацию и создать торговый пароль
                  для повышения безопасности вашего аккаунта.
                </p>
              </div>
            </div>
            
            <div className="bg-[#13181A] border border-[#1F2628] rounded-lg p-3 mb-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <Lock className="text-[#728C94] mr-2" size={16} />
                  <p className="text-white text-xs">Двухфакторная аутентификация</p>
                </div>
                <div className="flex items-center">
                  <span className="text-[#FF5C5C] text-xs mr-2">Выкл</span>
                  <ArrowRight size={14} className="text-[#728C94]" />
                </div>
              </div>
            </div>
            
            <div className="bg-[#13181A] border border-[#1F2628] rounded-lg p-3 mb-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <Lock className="text-[#728C94] mr-2" size={16} />
                  <p className="text-white text-xs">Торговый пароль</p>
                </div>
                <div className="flex items-center">
                  <span className="text-[#FF5C5C] text-xs mr-2">Выкл</span>
                  <ArrowRight size={14} className="text-[#728C94]" />
                </div>
              </div>
            </div>
            
            <div className="bg-[#13181A] border border-[#1F2628] rounded-lg p-3 mb-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <Clock className="text-[#728C94] mr-2" size={16} />
                  <p className="text-white text-xs">История входов</p>
                </div>
                <ArrowRight size={14} className="text-[#728C94]" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Модальные окна, вынесенные в отдельные компоненты */}
      <ThemeModal 
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
        currentTheme={theme}
        setTheme={setTheme}
      />
      
      <LanguageModal 
        isOpen={isLanguageModalOpen}
        onClose={() => setIsLanguageModalOpen(false)}
        currentLanguage={language}
        changeLanguage={changeLanguage}
      />
      
      <TimezoneModal 
        isOpen={isTimezoneModalOpen}
        onClose={() => setIsTimezoneModalOpen(false)}
        currentTimezone={timezone}
        setTimezone={setTimezone}
      />
      
      <PromoModal
        isOpen={isPromoModalOpen}
        onClose={() => setIsPromoModalOpen(false)}
      />
      
      <NotificationsModal
        isOpen={isNotificationsModalOpen}
        onClose={() => setIsNotificationsModalOpen(false)}
      />
    </div>
  );
}