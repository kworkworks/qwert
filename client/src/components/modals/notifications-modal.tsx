import React, { useRef, useState, useEffect } from 'react';
import { X, Bell, CheckCircle, Info } from 'lucide-react';
import { useOnClickOutside } from '@/hooks/use-on-click-outside';
import { useLanguage } from '@/hooks/use-language';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationsModal({ isOpen, onClose }: NotificationsModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const { t, language } = useLanguage();
  
  // Создаем локальное состояние для анимации
  const [isVisible, setIsVisible] = useState(false);
  const [notificationSettings, setNotificationSettings] = useState({
    tradeUpdates: true,
    priceAlerts: true,
    accountAlerts: true,
    promotions: false,
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true
  });
  
  // Используем хук для закрытия при клике вне модального окна
  useOnClickOutside(modalRef, (e: MouseEvent | TouchEvent) => {
    e.stopPropagation();
    handleClose();
  });
  
  // Обработка нажатия клавиши Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);
  
  // Обработка изменения видимости
  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [isOpen]);
  
  // Функция для правильного закрытия с анимацией
  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      onClose();
    }, 300); // Время анимации
  };
  
  // Переключение настроек уведомлений
  const toggleSetting = (setting: keyof typeof notificationSettings) => {
    setNotificationSettings({
      ...notificationSettings,
      [setting]: !notificationSettings[setting]
    });
  };
  
  // Переводы для интерфейса
  const translations = {
    ru: {
      recentNotifications: "Последние уведомления",
      noNotifications: "У вас пока нет уведомлений",
      notificationSettings: "Настройки уведомлений",
      eventTypes: "Типы событий",
      tradeUpdates: "Обновления сделок",
      priceAlerts: "Оповещения о ценах",
      accountOperations: "Операции по счету",
      promotionsAndBonuses: "Акции и бонусы",
      deliveryChannels: "Каналы доставки",
      pushNotifications: "Push-уведомления",
      saveSettings: "Сохранить настройки",
      // Уведомления
      tradeClosed: "Ваша сделка закрыта",
      tournamentStarting: "Турнир начинается",
      tournamentMessage: "Еженедельный турнир начнется через 1 час",
      bonusActivated: "Бонус активирован!",
      welcomeBonusMessage: "Вы получили приветственный бонус 100%",
      minutesAgo: "15 минут назад",
      hoursAgo: "2 часа назад",
      minutesAgo45: "45 минут назад",
    },
    en: {
      recentNotifications: "Recent Notifications",
      noNotifications: "You don't have any notifications yet",
      notificationSettings: "Notification Settings",
      eventTypes: "Event Types",
      tradeUpdates: "Trade Updates",
      priceAlerts: "Price Alerts",
      accountOperations: "Account Operations",
      promotionsAndBonuses: "Promotions & Bonuses",
      deliveryChannels: "Delivery Channels",
      pushNotifications: "Push Notifications",
      saveSettings: "Save Settings",
      // Notifications
      tradeClosed: "Your trade is closed",
      tournamentStarting: "Tournament is starting",
      tournamentMessage: "Weekly tournament will start in 1 hour",
      bonusActivated: "Bonus activated!",
      welcomeBonusMessage: "You received a 100% welcome bonus",
      minutesAgo: "15 minutes ago",
      hoursAgo: "2 hours ago",
      minutesAgo45: "45 minutes ago",
    }
  };
  
  const txt = translations[language as 'ru' | 'en'];
  
  // Тестовые уведомления для демонстрации
  const sampleNotifications = [
    {
      id: 1,
      title: language === 'ru' ? txt.tradeClosed : txt.tradeClosed,
      message: 'EUR/USD +$125.50',
      time: language === 'ru' ? txt.minutesAgo : txt.minutesAgo,
      read: false,
      type: 'trade'
    },
    {
      id: 2,
      title: language === 'ru' ? txt.tournamentStarting : txt.tournamentStarting,
      message: language === 'ru' ? txt.tournamentMessage : txt.tournamentMessage,
      time: language === 'ru' ? txt.minutesAgo45 : txt.minutesAgo45,
      read: true,
      type: 'tournament'
    },
    {
      id: 3,
      title: language === 'ru' ? txt.bonusActivated : txt.bonusActivated,
      message: language === 'ru' ? txt.welcomeBonusMessage : txt.welcomeBonusMessage,
      time: language === 'ru' ? txt.hoursAgo : txt.hoursAgo,
      read: true,
      type: 'bonus'
    }
  ];
  
  if (!isOpen) return null;
  
  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={(e) => e.stopPropagation()}
    >
      <div 
        ref={modalRef}
        className={`bg-[#101518] border border-[#172124] rounded-lg shadow-xl w-96 max-h-[80vh] flex flex-col transition-all duration-300 transform ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#172124] p-4">
          <h2 className="text-lg font-semibold text-white flex items-center">
            <Bell size={18} className="mr-2" />
            {t.settings.notifications}
          </h2>
          <button 
            onClick={handleClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        
        <div className="overflow-y-auto flex-1">
          {/* Последние уведомления */}
          <div className="p-4 border-b border-[#172124]">
            <h3 className="text-sm font-medium text-gray-300 mb-3">{txt.recentNotifications}</h3>
            
            {sampleNotifications.length > 0 ? (
              <div className="space-y-3">
                {sampleNotifications.map(notification => (
                  <div 
                    key={notification.id} 
                    className={`p-3 rounded-md ${notification.read ? 'bg-[#172124]' : 'bg-[#1d2b30] border-l-2 border-[#36DE9A]'}`}
                  >
                    <div className="flex justify-between items-start">
                      <h4 className={`font-medium ${notification.read ? 'text-gray-300' : 'text-white'}`}>
                        {notification.title}
                      </h4>
                      <span className="text-xs text-gray-500">{notification.time}</span>
                    </div>
                    <p className="text-sm text-gray-400 mt-1">{notification.message}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-gray-500">
                <Info size={40} className="mx-auto mb-2 opacity-50" />
                <p>{txt.noNotifications}</p>
              </div>
            )}
          </div>
          
          {/* Настройки уведомлений */}
          <div className="p-4">
            <h3 className="text-sm font-medium text-gray-300 mb-3">{txt.notificationSettings}</h3>
            
            <div className="space-y-3">
              {/* Типы уведомлений */}
              <div className="space-y-2">
                <p className="text-sm text-gray-400 mb-1">{txt.eventTypes}</p>
                
                <div className="flex items-center justify-between p-2 hover:bg-[#172124] rounded-md">
                  <span className="text-sm text-white">{txt.tradeUpdates}</span>
                  <button
                    onClick={() => toggleSetting('tradeUpdates')}
                    className={`w-10 h-5 rounded-full flex items-center transition-colors duration-300 ${notificationSettings.tradeUpdates ? 'bg-[#36DE9A]' : 'bg-[#2D3639]'}`}
                  >
                    <span className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-300 ${notificationSettings.tradeUpdates ? 'translate-x-5' : 'translate-x-1'}`}></span>
                  </button>
                </div>
                
                <div className="flex items-center justify-between p-2 hover:bg-[#172124] rounded-md">
                  <span className="text-sm text-white">{txt.priceAlerts}</span>
                  <button
                    onClick={() => toggleSetting('priceAlerts')}
                    className={`w-10 h-5 rounded-full flex items-center transition-colors duration-300 ${notificationSettings.priceAlerts ? 'bg-[#36DE9A]' : 'bg-[#2D3639]'}`}
                  >
                    <span className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-300 ${notificationSettings.priceAlerts ? 'translate-x-5' : 'translate-x-1'}`}></span>
                  </button>
                </div>
                
                <div className="flex items-center justify-between p-2 hover:bg-[#172124] rounded-md">
                  <span className="text-sm text-white">{txt.accountOperations}</span>
                  <button
                    onClick={() => toggleSetting('accountAlerts')}
                    className={`w-10 h-5 rounded-full flex items-center transition-colors duration-300 ${notificationSettings.accountAlerts ? 'bg-[#36DE9A]' : 'bg-[#2D3639]'}`}
                  >
                    <span className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-300 ${notificationSettings.accountAlerts ? 'translate-x-5' : 'translate-x-1'}`}></span>
                  </button>
                </div>
                
                <div className="flex items-center justify-between p-2 hover:bg-[#172124] rounded-md">
                  <span className="text-sm text-white">{txt.promotionsAndBonuses}</span>
                  <button
                    onClick={() => toggleSetting('promotions')}
                    className={`w-10 h-5 rounded-full flex items-center transition-colors duration-300 ${notificationSettings.promotions ? 'bg-[#36DE9A]' : 'bg-[#2D3639]'}`}
                  >
                    <span className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-300 ${notificationSettings.promotions ? 'translate-x-5' : 'translate-x-1'}`}></span>
                  </button>
                </div>
              </div>
              
              {/* Каналы доставки */}
              <div className="pt-3 space-y-2">
                <p className="text-sm text-gray-400 mb-1">{txt.deliveryChannels}</p>
                
                <div className="flex items-center justify-between p-2 hover:bg-[#172124] rounded-md">
                  <span className="text-sm text-white">Email</span>
                  <button
                    onClick={() => toggleSetting('emailNotifications')}
                    className={`w-10 h-5 rounded-full flex items-center transition-colors duration-300 ${notificationSettings.emailNotifications ? 'bg-[#36DE9A]' : 'bg-[#2D3639]'}`}
                  >
                    <span className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-300 ${notificationSettings.emailNotifications ? 'translate-x-5' : 'translate-x-1'}`}></span>
                  </button>
                </div>
                
                <div className="flex items-center justify-between p-2 hover:bg-[#172124] rounded-md">
                  <span className="text-sm text-white">SMS</span>
                  <button
                    onClick={() => toggleSetting('smsNotifications')}
                    className={`w-10 h-5 rounded-full flex items-center transition-colors duration-300 ${notificationSettings.smsNotifications ? 'bg-[#36DE9A]' : 'bg-[#2D3639]'}`}
                  >
                    <span className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-300 ${notificationSettings.smsNotifications ? 'translate-x-5' : 'translate-x-1'}`}></span>
                  </button>
                </div>
                
                <div className="flex items-center justify-between p-2 hover:bg-[#172124] rounded-md">
                  <span className="text-sm text-white">{txt.pushNotifications}</span>
                  <button
                    onClick={() => toggleSetting('pushNotifications')}
                    className={`w-10 h-5 rounded-full flex items-center transition-colors duration-300 ${notificationSettings.pushNotifications ? 'bg-[#36DE9A]' : 'bg-[#2D3639]'}`}
                  >
                    <span className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-300 ${notificationSettings.pushNotifications ? 'translate-x-5' : 'translate-x-1'}`}></span>
                  </button>
                </div>
              </div>
            </div>
            
            <div className="mt-4 pt-3 border-t border-[#172124]">
              <button className="w-full py-2 bg-[#172124] hover:bg-[#21292C] text-white rounded-md transition-colors duration-200">
                {txt.saveSettings}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}