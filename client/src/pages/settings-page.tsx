import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useLanguage } from '@/hooks/use-language';
import LanguageSwitcher from '@/components/language-switcher';
import TimezoneSwitcher from '@/components/timezone-selector';
import NotificationBell from '@/components/notification-bell';
import PromoButton from '@/components/promo-button';
import { useSettingsStore } from '@/store/settings-store';
import { 
  ArrowLeft, ChevronRight, Languages, Clock, Bell, Gift, Settings, 
  Layout, Monitor, Save, Check, Award, Info, Sparkles, Zap, Trophy,
  Target
} from 'lucide-react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import NotificationsSettings from '@/components/settings/notifications-settings';
import InterfaceSettings from '@/components/settings/interface-settings';
import AchievementsPanel from '@/components/settings/achievements-panel';
import LanguageModal from '@/components/modals/language-modal';
import TimezoneModal from '@/components/modals/timezone-modal';
import AchievementsModal from '@/components/achievements-modal';
import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const { t, language, changeLanguage } = useLanguage();
  const { timezone, setTimezone, notifications, interface: interfaceSettings } = useSettingsStore();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  // Состояния для модальных окон
  const [languageModalOpen, setLanguageModalOpen] = useState(false);
  const [timezoneModalOpen, setTimezoneModalOpen] = useState(false);
  const [achievementsModalOpen, setAchievementsModalOpen] = useState(false);
  
  // Состояния для отображения разделов настроек
  const [activeTab, setActiveTab] = useState<'general' | 'notifications' | 'interface'>('general');
  
  // Состояние для показа индикатора сохранения
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Функция для имитации сохранения настроек
  const handleSaveSettings = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaveSuccess(true);
      
      toast({
        title: "Настройки сохранены",
        description: "Ваши настройки успешно сохранены",
        variant: "success",
      });
      
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);
    }, 800);
  };

  // Анимация для появления элементов
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { 
        type: "spring", 
        stiffness: 100,
        damping: 12
      }
    }
  };

  // Функция возврата к торговле
  const handleBackToTrading = () => {
    navigate(`/${language}/trade`);
  };

  // Отображение текста на нужном языке
  const getNotificationText = () => {
    return language === 'ru' ? 'Управление уведомлениями' : 'Notification Management';
  };

  const getPromoText = () => {
    return language === 'ru' ? 'Промокоды и бонусы' : 'Promo Codes & Bonuses';
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#080A0B] overflow-y-auto">
      <Helmet>
        <title>ProTradeOption - {t.sidebar.settings}</title>
      </Helmet>
      
      {/* Заголовок с кнопкой возврата к торговле */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="bg-[#101518] border-b border-[#172124] p-4 flex items-center justify-between"
      >
        <div className="flex items-center">
          <button 
            onClick={handleBackToTrading}
            className="mr-4 p-2 rounded-full bg-[#172124] hover:bg-[#243238] transition-all duration-300 transform hover:scale-105"
            title={language === 'ru' ? 'Вернуться к торговле' : 'Back to Trading'}
          >
            <ArrowLeft size={20} className="text-white" />
          </button>
          <h1 className="text-2xl font-bold text-white">{t.sidebar.settings}</h1>
        </div>
        <div className="hidden sm:flex items-center space-x-2 text-[#4a7bff]">
          <span>{language === 'ru' ? 'Торговля' : 'Trading'}</span>
          <ChevronRight size={16} />
          <span className="text-white">{t.sidebar.settings}</span>
        </div>
      </motion.div>
      
      {/* Основное содержимое страницы с вкладками */}
      <div className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        {/* Вкладки навигации */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between mb-8 bg-[#101518] rounded-lg border border-[#172124] p-1"
        >
          <button 
            onClick={() => setActiveTab('general')} 
            className={`flex-1 py-3 px-4 rounded-md font-medium text-sm flex items-center justify-center gap-2 transition-all duration-300 ${activeTab === 'general' ? 'bg-[#172124] text-[#36DE9A]' : 'text-gray-400 hover:text-white'}`}
          >
            <Settings size={16} />
            <span>Основные</span>
          </button>
          <button 
            onClick={() => setActiveTab('notifications')} 
            className={`flex-1 py-3 px-4 rounded-md font-medium text-sm flex items-center justify-center gap-2 transition-all duration-300 ${activeTab === 'notifications' ? 'bg-[#172124] text-[#36DE9A]' : 'text-gray-400 hover:text-white'}`}
          >
            <Bell size={16} />
            <span>Уведомления</span>
          </button>
          <button 
            onClick={() => setActiveTab('interface')} 
            className={`flex-1 py-3 px-4 rounded-md font-medium text-sm flex items-center justify-center gap-2 transition-all duration-300 ${activeTab === 'interface' ? 'bg-[#172124] text-[#36DE9A]' : 'text-gray-400 hover:text-white'}`}
          >
            <Layout size={16} />
            <span>Интерфейс</span>
          </button>
        </motion.div>
        
        {/* Основные настройки */}
        {activeTab === 'general' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-[#101518] border border-[#172124] rounded-lg p-6 shadow-xl"
          >
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
              <Settings className="text-[#36DE9A] mr-3" size={24} />
              Основные настройки
            </h2>
            
            <div className="space-y-6">
              {/* Настройка языка */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-[#172124] p-4 rounded-lg border border-[#1D292D] hover:border-[#36DE9A]/30 transition-colors duration-300"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="p-3 bg-[#1A2428] rounded-md mr-4">
                      <Languages className="text-[#36DE9A]" size={22} />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">Язык интерфейса</h3>
                      <p className="text-gray-400 text-sm mt-1">Текущий язык: <span className="text-[#36DE9A]">Русский</span></p>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => setLanguageModalOpen(true)}
                    className="py-2 px-4 bg-[#243238] hover:bg-[#36DE9A]/20 text-[#36DE9A] text-sm font-medium rounded-md transition-colors duration-300"
                  >
                    Изменить
                  </button>
                </div>
              </motion.div>
              
              {/* Настройка часового пояса */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-[#172124] p-4 rounded-lg border border-[#1D292D] hover:border-[#36DE9A]/30 transition-colors duration-300"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="p-3 bg-[#1A2428] rounded-md mr-4">
                      <Clock className="text-[#36DE9A]" size={22} />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">Часовой пояс</h3>
                      <p className="text-gray-400 text-sm mt-1">Текущий пояс: <span className="text-[#36DE9A]">{timezone}</span></p>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => setTimezoneModalOpen(true)}
                    className="py-2 px-4 bg-[#243238] hover:bg-[#36DE9A]/20 text-[#36DE9A] text-sm font-medium rounded-md transition-colors duration-300"
                  >
                    Изменить
                  </button>
                </div>
              </motion.div>
              
              {/* Тёмная тема (неактивно) */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-[#172124] p-4 rounded-lg border border-[#1D292D]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="p-3 bg-[#1A2428] rounded-md mr-4">
                      <Monitor className="text-[#36DE9A]" size={22} />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">Тема интерфейса</h3>
                      <p className="text-gray-400 text-sm mt-1">Тёмная тема платформы</p>
                    </div>
                  </div>
                  
                  <div className="text-sm text-[#36DE9A] bg-[#36DE9A]/10 py-1 px-3 rounded-full">
                    Активно
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
        
        {/* Настройки уведомлений */}
        {activeTab === 'notifications' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-[#101518] border border-[#172124] rounded-lg p-6 shadow-xl"
          >
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
              <Bell className="text-[#36DE9A] mr-3" size={24} />
              Настройки уведомлений
            </h2>
            
            <NotificationsSettings />
          </motion.div>
        )}
        
        {/* Настройки интерфейса */}
        {activeTab === 'interface' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-[#101518] border border-[#172124] rounded-lg p-6 shadow-xl"
          >
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
              <Layout className="text-[#36DE9A] mr-3" size={24} />
              Настройки интерфейса
            </h2>
            
            <InterfaceSettings />
          </motion.div>
        )}
        

        
        {/* Карточки статистики */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8"
        >
          {/* Статистика настроек уведомлений */}
          <motion.div 
            whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(54, 222, 154, 0.1)" }}
            className="bg-[#101518] border border-[#172124] rounded-lg p-4"
          >
            <div className="flex items-center mb-3">
              <div className="p-2 rounded-md bg-[#172124] mr-3">
                <Bell className="text-[#36DE9A]" size={18} />
              </div>
              <h3 className="text-lg font-medium text-white">Уведомления</h3>
            </div>
            <div className="flex justify-between items-center">
              <p className="text-gray-400 text-sm">Активных уведомлений:</p>
              <span className="text-[#36DE9A] font-medium">
                {Object.values(notifications).filter(Boolean).length} из {Object.values(notifications).length}
              </span>
            </div>
            <div className="mt-3 h-2 bg-[#172124] rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(Object.values(notifications).filter(Boolean).length / Object.values(notifications).length) * 100}%` }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
                className="h-full bg-[#36DE9A]"
              />
            </div>
          </motion.div>
          
          {/* Статистика настроек интерфейса */}
          <motion.div 
            whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(54, 222, 154, 0.1)" }}
            className="bg-[#101518] border border-[#172124] rounded-lg p-4"
          >
            <div className="flex items-center mb-3">
              <div className="p-2 rounded-md bg-[#172124] mr-3">
                <Layout className="text-[#36DE9A]" size={18} />
              </div>
              <h3 className="text-lg font-medium text-white">Интерфейс</h3>
            </div>
            <div className="flex justify-between items-center">
              <p className="text-gray-400 text-sm">Включены опции:</p>
              <span className="text-[#36DE9A] font-medium">
                {Object.values(interfaceSettings).filter(Boolean).length} из {Object.values(interfaceSettings).length}
              </span>
            </div>
            <div className="mt-3 h-2 bg-[#172124] rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(Object.values(interfaceSettings).filter(Boolean).length / Object.values(interfaceSettings).length) * 100}%` }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
                className="h-full bg-[#36DE9A]"
              />
            </div>
          </motion.div>
          
          {/* Кнопка сохранения настроек */}
          <motion.div 
            whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(54, 222, 154, 0.1)" }}
            className="bg-[#101518] border border-[#172124] rounded-lg p-4 flex flex-col"
          >
            <div className="flex items-center mb-3">
              <div className="p-2 rounded-md bg-[#172124] mr-3">
                <Save className="text-[#36DE9A]" size={18} />
              </div>
              <h3 className="text-lg font-medium text-white">Настройки</h3>
            </div>
            <p className="text-gray-400 text-sm mb-3">Сохраните ваши настройки, чтобы применить изменения</p>
            
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleSaveSettings}
              className="mt-auto py-2 rounded-md bg-[#36DE9A] hover:bg-[#2DC987] text-black font-medium flex items-center justify-center transition-colors"
              disabled={saving || saveSuccess}
            >
              {saving ? (
                <motion.div 
                  animate={{ rotate: 360 }} 
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  className="mr-2"
                >
                  <Sparkles size={16} className="text-black" />
                </motion.div>
              ) : saveSuccess ? (
                <Check size={16} className="mr-2 text-black" />
              ) : (
                <Save size={16} className="mr-2 text-black" />
              )}
              {saving ? "Сохранение..." : saveSuccess ? "Сохранено!" : "Сохранить настройки"}
            </motion.button>
          </motion.div>
        </motion.div>
        
        {/* Блок с дополнительной информацией */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6 bg-gradient-to-r from-[#172124] to-[#101518] rounded-lg p-5 border border-[#243238] flex items-center"
        >
          <div className="p-3 bg-[#1A2428]/70 rounded-md mr-4 flex-shrink-0">
            <Info className="text-[#36DE9A]" size={24} />
          </div>
          <div>
            <h3 className="text-white font-medium mb-1">Персонализация платформы</h3>
            <p className="text-gray-400 text-sm">Настройте платформу под свои нужды для комфортной торговли. Персональные настройки сохраняются автоматически в вашем профиле.</p>
          </div>
        </motion.div>
        
        {/* Секция достижений показывается только на основной вкладке */}
        {activeTab === 'general' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="mt-8 bg-[#101518] border border-[#172124] rounded-lg p-6 shadow-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-white flex items-center">
                <Award className="text-[#36DE9A] mr-3" size={24} />
                Ваши достижения
              </h2>
              
              <div className="bg-[#172124] px-3 py-1 rounded-full flex items-center text-sm">
                <span className="text-[#36DE9A] font-medium mr-1">2</span>
                <span className="text-gray-400">из</span>
                <span className="text-gray-400 ml-1">6</span>
                <Trophy className="ml-2 text-[#36DE9A]" size={14} />
              </div>
            </div>
            
            <div className="flex justify-between items-center mb-4">
              <p className="text-gray-400 text-sm">Ваш текущий прогресс в выполнении достижений</p>
              <button 
                onClick={() => setAchievementsModalOpen(true)}
                className="py-2 px-4 bg-[#243238] hover:bg-[#36DE9A]/20 text-[#36DE9A] text-sm font-medium rounded-md transition-colors duration-300 flex items-center"
              >
                <span>Все достижения</span>
                <ChevronRight size={16} className="ml-1" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Показываем только два достижения на главной странице */}
              <motion.div
                className="bg-[#172A24] border-[#36DE9A]/30 p-4 rounded-lg border"
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { 
                    opacity: 1, 
                    y: 0,
                    transition: { type: "spring", stiffness: 100 }
                  }
                }}
              >
                <div className="flex mb-3">
                  <div className="bg-[#36DE9A]/20 p-3 rounded-md mr-4">
                    <Target className="w-6 h-6 text-[#36DE9A]" />
                  </div>
                  <div>
                    <h3 className="text-white font-medium">Первая сделка</h3>
                    <p className="text-gray-400 text-sm mt-1">Совершите вашу первую сделку</p>
                  </div>
                </div>
                
                <div className="mt-3">
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-gray-400">Прогресс</span>
                    <span className="text-xs text-gray-300">100%</span>
                  </div>
                  <div className="w-full bg-[#1A2428] rounded-full h-2">
                    <div className="bg-[#36DE9A] h-2 rounded-full w-full"></div>
                  </div>
                </div>
                
                <div className="mt-3 flex items-center justify-between">
                  <div className="text-xs text-gray-400">
                    Награда: <span className="text-[#36DE9A]">+1% к валютным парам</span>
                  </div>
                  <div className="text-xs text-white bg-[#36DE9A] px-2 py-1 rounded-full">
                    Выполнено
                  </div>
                </div>
              </motion.div>
              
              <motion.div
                className="bg-[#172A24] border-[#36DE9A]/30 p-4 rounded-lg border"
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { 
                    opacity: 1, 
                    y: 0,
                    transition: { type: "spring", stiffness: 100 }
                  }
                }}
              >
                <div className="flex mb-3">
                  <div className="bg-[#36DE9A]/20 p-3 rounded-md mr-4">
                    <Zap className="w-6 h-6 text-[#36DE9A]" />
                  </div>
                  <div>
                    <h3 className="text-white font-medium">Быстрая реакция</h3>
                    <p className="text-gray-400 text-sm mt-1">Заключите сделку менее чем за 5 секунд</p>
                  </div>
                </div>
                
                <div className="mt-3">
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-gray-400">Прогресс</span>
                    <span className="text-xs text-gray-300">100%</span>
                  </div>
                  <div className="w-full bg-[#1A2428] rounded-full h-2">
                    <div className="bg-[#36DE9A] h-2 rounded-full w-full"></div>
                  </div>
                </div>
                
                <div className="mt-3 flex items-center justify-between">
                  <div className="text-xs text-gray-400">
                    Награда: <span className="text-[#36DE9A]">+1.5% к валютным парам</span>
                  </div>
                  <div className="text-xs text-white bg-[#36DE9A] px-2 py-1 rounded-full">
                    Выполнено
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
        
        {/* Кнопка возврата к торговле (для мобильной версии) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 md:hidden"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleBackToTrading}
            className="w-full py-3 rounded-lg bg-[#36DE9A] hover:bg-[#2DC987] transition-colors flex items-center justify-center"
          >
            <ArrowLeft size={18} className="mr-2 text-black" />
            <span className="text-black font-semibold">
              Вернуться к торговле
            </span>
          </motion.button>
        </motion.div>
      </div>
      
      {/* Модальные окна */}
      <LanguageModal 
        isOpen={languageModalOpen} 
        onClose={() => setLanguageModalOpen(false)}
        currentLanguage={language}
        changeLanguage={changeLanguage}
      />
      
      <TimezoneModal 
        isOpen={timezoneModalOpen} 
        onClose={() => setTimezoneModalOpen(false)}
        currentTimezone={timezone}
        setTimezone={setTimezone}
      />
      
      <AchievementsModal
        isOpen={achievementsModalOpen}
        onClose={() => setAchievementsModalOpen(false)}
      />
    </div>
  );
}