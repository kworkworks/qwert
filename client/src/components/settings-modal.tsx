import React, { useState, useEffect, useRef } from 'react';
import { useTradeStore } from '@/store/trade-store';
import { useAuthStore } from '@/store/auth-store';
import { 
  ArrowLeft, 
  Settings as SettingsIcon, 
  Shield, 
  Bell, 
  EyeOff,
  Eye,
  Lock, 
  Globe,
  Moon,
  Sun,
  Zap,
  Save,
  X,
  Check,
  Trash2,
  CreditCard,
  Clock
} from 'lucide-react';
import { useLocation } from 'wouter';
import { formatCurrency } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/hooks/use-language';
import { cn } from '@/lib/utils';

// Типы настроек
type NotificationSetting = {
  id: string;
  name: string;
  enabled: boolean;
  description: string;
};

type ColorTheme = 'dark' | 'light' | 'system';
type LanguageSetting = 'ru' | 'en';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  anchorRef?: React.RefObject<HTMLElement>;
}

export default function SettingsModal({ isOpen, onClose, anchorRef }: SettingsModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const { currentUser } = useTradeStore();
  const { logout } = useAuthStore();
  const { t, language } = useLanguage();
  
  // Состояния для различных настроек
  const [activeTab, setActiveTab] = useState<string>('security');
  const [colorTheme, setColorTheme] = useState<ColorTheme>('dark');
  const [languageSetting, setLanguageSetting] = useState<LanguageSetting>('ru');
  const [oldPassword, setOldPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showOldPassword, setShowOldPassword] = useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [passwordError, setPasswordError] = useState<string>('');
  const [passwordSuccess, setPasswordSuccess] = useState<string>('');
  const [isPasswordChanging, setIsPasswordChanging] = useState<boolean>(false);
  
  // Настройки уведомлений
  const [notificationSettings, setNotificationSettings] = useState<NotificationSetting[]>([
    {
      id: 'trade_exec',
      name: 'Исполнение сделки',
      enabled: true,
      description: 'Уведомления об открытии и закрытии сделок'
    },
    {
      id: 'price_alert',
      name: 'Оповещения о ценах',
      enabled: false,
      description: 'Уведомления о достижении заданной цены активом'
    },
    {
      id: 'account',
      name: 'Счет и безопасность',
      enabled: true,
      description: 'Уведомления о входе в аккаунт и изменениях безопасности'
    },
    {
      id: 'promo',
      name: 'Акции и предложения',
      enabled: true,
      description: 'Уведомления о новых бонусах и акциях платформы'
    },
    {
      id: 'tournaments',
      name: 'Турниры',
      enabled: true,
      description: 'Уведомления о турнирах и ваших результатах'
    }
  ]);
  
  // Обработчики для основных настроек
  const handleThemeChange = (theme: ColorTheme) => {
    setColorTheme(theme);
    // В реальном приложении здесь также менялась бы тема в DOM/localStorage
  };
  
  const handleLanguageChange = (lang: LanguageSetting) => {
    setLanguageSetting(lang);
    // В реальном приложении здесь также менялся бы язык через i18n
  };
  
  // Обработчик изменения пароля
  const handlePasswordChange = async () => {
    // Очищаем предыдущие сообщения
    setPasswordError('');
    setPasswordSuccess('');
    
    // Валидация
    if (!oldPassword) {
      setPasswordError('Введите текущий пароль');
      return;
    }
    
    if (!newPassword) {
      setPasswordError('Введите новый пароль');
      return;
    }
    
    if (newPassword.length < 8) {
      setPasswordError('Новый пароль должен содержать минимум 8 символов');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      setPasswordError('Пароли не совпадают');
      return;
    }
    
    // Имитация запроса к API
    setIsPasswordChanging(true);
    
    try {
      // Эмуляция задержки сети
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // В реальном приложении здесь был бы запрос к API
      setPasswordSuccess('Пароль успешно изменен');
      
      // Очищаем поля
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      
    } catch (error) {
      console.error('Ошибка при изменении пароля:', error);
      setPasswordError('Произошла ошибка при изменении пароля');
    } finally {
      setIsPasswordChanging(false);
    }
  };
  
  // Обработчик для настроек уведомлений
  const toggleNotification = (id: string) => {
    setNotificationSettings(prev => 
      prev.map(item => 
        item.id === id ? { ...item, enabled: !item.enabled } : item
      )
    );
  };
  
  // Сохранение всех настроек
  const saveAllSettings = () => {
    // В реальном приложении здесь отправлялся бы запрос на сохранение всех настроек
    alert('Настройки успешно сохранены');
    onClose();
  };
  
  // Обработчики для закрытия модального окна
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    function handleEscapeKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscapeKey);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isOpen, onClose]);

  // Опции для вкладок
  const tabs = [
    { id: 'security', name: 'Безопасность', icon: Shield },
    { id: 'notifications', name: 'Уведомления', icon: Bell },
    { id: 'optimization', name: 'Оптимизация', icon: Zap },
    { id: 'appearance', name: 'Внешний вид', icon: Eye }
  ];
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm overflow-y-auto">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="w-[95%] max-w-4xl bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl border border-[#252F33] shadow-lg"
            ref={modalRef}
          >
            <div className="p-6 max-h-[80vh] overflow-y-auto scrollbar-thin scrollbar-thumb-[#252F33] scrollbar-track-transparent">
              {/* Шапка */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold flex items-center text-white">
                  <SettingsIcon className="text-[#5D87FF] mr-2" /> 
                  Настройки
                </h2>
                <button 
                  onClick={onClose}
                  className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-[#252F33]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-5">
                {/* Вкладки */}
                <div className="bg-[#11151A]/60 rounded-xl p-3 border border-[#252F33] h-min">
                  <nav className="space-y-1">
                    {tabs.map((tab) => (
                      <button
                        key={tab.id}
                        className={cn(
                          "w-full flex items-center py-2.5 px-3 rounded-lg text-left transition-colors",
                          activeTab === tab.id 
                            ? "bg-[#5D87FF]/10 text-[#5D87FF] font-medium border-l-2 border-[#5D87FF]" 
                            : "text-gray-300 hover:bg-[#252F33]/60"
                        )}
                        onClick={() => setActiveTab(tab.id)}
                      >
                        <tab.icon className="w-4 h-4 mr-2.5" />
                        <span>{tab.name}</span>
                      </button>
                    ))}
                  </nav>
                  
                  <div className="mt-4 pt-4 border-t border-[#252F33]">
                    <button 
                      onClick={onClose}
                      className="w-full flex items-center py-2.5 px-3 text-white/70 hover:bg-[#252F33]/60 hover:text-white rounded-lg text-left transition-colors"
                    >
                      <X className="w-4 h-4 mr-2.5" />
                      <span>Закрыть</span>
                    </button>
                  </div>
                </div>
                
                {/* Содержимое вкладок */}
                <div className="space-y-5">
                  {/* Вкладка Оптимизация */}
                  {activeTab === 'optimization' && (
                    <div>
                      <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-5 border border-[#252F33] relative overflow-hidden">
                        <div className="absolute -right-10 -top-10 w-40 h-40 bg-[#5D87FF]/5 rounded-full blur-3xl"></div>
                        
                        <h2 className="text-md font-medium mb-4 text-white">Настройки часового пояса</h2>
                        
                        <div className="space-y-4 relative z-10">
                          <div>
                            <label className="block text-sm text-gray-400 mb-1.5">
                              Часовой пояс
                            </label>
                            <select
                              className="w-full bg-[#11151A] border border-[#252F33] rounded-lg py-2.5 px-3.5 text-white focus:outline-none focus:border-[#5D87FF] focus:ring-1 focus:ring-[#5D87FF] appearance-none cursor-pointer"
                              style={{ 
                                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236B7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'right 1rem center',
                                backgroundSize: '1.5em 1.5em'
                              }}
                            >
                              <option value="UTC+2">(UTC+02:00) Калининград</option>
                              <option value="UTC+3" selected>(UTC+03:00) Москва, Санкт-Петербург</option>
                              <option value="UTC+4">(UTC+04:00) Самара, Ижевск</option>
                              <option value="UTC+5">(UTC+05:00) Екатеринбург</option>
                              <option value="UTC+6">(UTC+06:00) Омск</option>
                              <option value="UTC+7">(UTC+07:00) Красноярск</option>
                              <option value="UTC+8">(UTC+08:00) Иркутск</option>
                              <option value="UTC+9">(UTC+09:00) Якутск</option>
                              <option value="UTC+10">(UTC+10:00) Владивосток</option>
                              <option value="UTC+11">(UTC+11:00) Магадан</option>
                              <option value="UTC+12">(UTC+12:00) Камчатка</option>
                            </select>
                            <p className="text-xs text-gray-400 mt-1">Выберите ваш часовой пояс для правильного отображения времени сделок и событий</p>
                          </div>
                          
                          <div className="bg-[#11151A]/80 p-3.5 rounded-lg mb-3 border border-[#252F33]">
                            <div className="flex items-center mb-2">
                              <Clock className="text-[#5D87FF] w-4 h-4 mr-2" />
                              <h3 className="text-white font-medium text-sm">Почему это важно?</h3>
                            </div>
                            <ul className="text-gray-300 text-xs space-y-1.5">
                              <li className="flex items-start">
                                <Check className="text-[#36DE9A] w-3.5 h-3.5 mr-1.5 mt-0.5 flex-shrink-0" />
                                <span>Корректное отображение времени открытия и закрытия сделок</span>
                              </li>
                              <li className="flex items-start">
                                <Check className="text-[#36DE9A] w-3.5 h-3.5 mr-1.5 mt-0.5 flex-shrink-0" />
                                <span>Правильный расчет статистики по дням и часам</span>
                              </li>
                              <li className="flex items-start">
                                <Check className="text-[#36DE9A] w-3.5 h-3.5 mr-1.5 mt-0.5 flex-shrink-0" />
                                <span>Синхронизация с рыночными событиями в вашем локальном времени</span>
                              </li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Вкладка Безопасность */}
                  {activeTab === 'security' && (
                    <div className="space-y-4">
                      <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-5 border border-[#252F33]">
                        <h2 className="text-md font-medium mb-4 text-white">Изменение пароля</h2>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm text-gray-400 mb-1.5">
                              Текущий пароль
                            </label>
                            <div className="relative">
                              <input
                                type={showOldPassword ? "text" : "password"}
                                value={oldPassword}
                                onChange={(e) => setOldPassword(e.target.value)}
                                className="w-full bg-[#11151A] border border-[#252F33] rounded-lg py-2 pl-3 pr-9 text-white focus:outline-none focus:border-[#5D87FF] focus:ring-1 focus:ring-[#5D87FF] text-sm"
                              />
                              <button 
                                type="button"
                                onClick={() => setShowOldPassword(!showOldPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                              >
                                {showOldPassword ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                          
                          <div>
                            <label className="block text-sm text-gray-400 mb-1.5">
                              Новый пароль
                            </label>
                            <div className="relative">
                              <input
                                type={showNewPassword ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full bg-[#11151A] border border-[#252F33] rounded-lg py-2 pl-3 pr-9 text-white focus:outline-none focus:border-[#5D87FF] focus:ring-1 focus:ring-[#5D87FF] text-sm"
                              />
                              <button 
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                              >
                                {showNewPassword ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                            <p className="text-xs text-gray-400 mt-1">Минимум 8 символов, рекомендуется использовать буквы, цифры и специальные символы</p>
                          </div>
                          
                          <div>
                            <label className="block text-sm text-gray-400 mb-1.5">
                              Подтверждение нового пароля
                            </label>
                            <div className="relative">
                              <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full bg-[#11151A] border border-[#252F33] rounded-lg py-2 pl-3 pr-9 text-white focus:outline-none focus:border-[#5D87FF] focus:ring-1 focus:ring-[#5D87FF] text-sm"
                              />
                              <button 
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                              >
                                {showConfirmPassword ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                          
                          {passwordError && (
                            <div className="mt-2 text-[#FF5C5C] text-sm flex items-center">
                              <X className="w-4 h-4 mr-1" />
                              {passwordError}
                            </div>
                          )}
                          
                          {passwordSuccess && (
                            <div className="mt-2 text-[#36DE9A] text-sm flex items-center">
                              <Check className="w-4 h-4 mr-1" />
                              {passwordSuccess}
                            </div>
                          )}
                          
                          <div className="flex justify-end">
                            <button 
                              onClick={handlePasswordChange}
                              disabled={isPasswordChanging}
                              className={`px-3.5 py-1.5 rounded-lg font-medium text-sm flex items-center ${
                                isPasswordChanging 
                                  ? 'bg-gray-600 cursor-not-allowed' 
                                  : 'bg-[#5D87FF] hover:bg-[#4A6CD9]'
                              } transition-colors`}
                            >
                              {isPasswordChanging ? (
                                <>
                                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                  </svg>
                                  Обновление...
                                </>
                              ) : (
                                <>
                                  <Lock className="w-3.5 h-3.5 mr-1.5" />
                                  Изменить пароль
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-5 border border-[#252F33]">
                        <h2 className="text-md font-medium mb-4 text-white">Двухфакторная аутентификация</h2>
                        
                        <div className="flex items-center justify-between p-3 bg-[#11151A] rounded-lg mb-3">
                          <div className="flex items-center">
                            <div className="mr-3 p-1.5 bg-[#5D87FF]/10 text-[#5D87FF] rounded-lg">
                              <Shield className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="text-white font-medium text-sm">SMS аутентификация</h3>
                              <p className="text-gray-400 text-xs">Получайте коды подтверждения по SMS</p>
                            </div>
                          </div>
                          <div>
                            <button className="px-2.5 py-1 bg-[#36DE9A]/10 text-[#36DE9A] rounded-lg text-xs">
                              Включено
                            </button>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between p-3 bg-[#11151A] rounded-lg">
                          <div className="flex items-center">
                            <div className="mr-3 p-1.5 bg-[#5D87FF]/10 text-[#5D87FF] rounded-lg">
                              <Shield className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="text-white font-medium text-sm">Аутентификатор</h3>
                              <p className="text-gray-400 text-xs">Используйте приложение аутентификатор</p>
                            </div>
                          </div>
                          <div>
                            <button className="px-2.5 py-1 bg-[#252F33] text-white hover:bg-[#36363F] rounded-lg text-xs">
                              Настроить
                            </button>
                          </div>
                        </div>
                      </div>


                    </div>
                  )}
                  
                  {/* Вкладка Уведомления */}
                  {activeTab === 'notifications' && (
                    <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-5 border border-[#252F33]">
                      <h2 className="text-md font-medium mb-4 text-white">Настройки уведомлений</h2>
                      
                      <div className="space-y-3">
                        {notificationSettings.map((setting) => (
                          <div 
                            key={setting.id}
                            className="flex items-center justify-between p-3 bg-[#11151A] rounded-lg hover:bg-[#11151A]/80 transition-colors"
                          >
                            <div>
                              <h3 className="text-white font-medium text-sm">{setting.name}</h3>
                              <p className="text-gray-400 text-xs">{setting.description}</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input 
                                type="checkbox" 
                                className="sr-only peer" 
                                checked={setting.enabled}
                                onChange={() => toggleNotification(setting.id)}
                              />
                              <div className="w-9 h-5 bg-[#252F33] peer-focus:outline-none peer-focus:ring-0 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-300 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#5D87FF]"></div>
                            </label>
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-[#252F33] flex justify-end">
                        <button className="px-3.5 py-1.5 bg-[#5D87FF] text-white rounded-lg text-sm font-medium hover:bg-[#4A6CD9] transition-colors flex items-center">
                          <Save className="w-3.5 h-3.5 mr-1.5" />
                          Сохранить изменения
                        </button>
                      </div>
                    </div>
                  )}
                  
                  {/* Вкладка Внешний вид */}
                  {activeTab === 'appearance' && (
                    <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-5 border border-[#252F33]">
                      <h2 className="text-md font-medium mb-4 text-white">Настройки интерфейса</h2>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm text-gray-400 mb-3">
                            Тема оформления
                          </label>
                          <div className="grid grid-cols-3 gap-3">
                            <button 
                              onClick={() => handleThemeChange('dark')}
                              className={cn(
                                "flex flex-col items-center justify-center p-3 rounded-lg border transition-colors",
                                colorTheme === 'dark' 
                                  ? "border-[#5D87FF] bg-[#5D87FF]/5" 
                                  : "border-[#252F33] bg-[#11151A] hover:bg-[#252F33]/30"
                              )}
                            >
                              <Moon className={cn(
                                "w-6 h-6 mb-2", 
                                colorTheme === 'dark' ? "text-[#5D87FF]" : "text-gray-400"
                              )} />
                              <span className={cn(
                                "text-sm font-medium",
                                colorTheme === 'dark' ? "text-white" : "text-gray-400"
                              )}>Темная</span>
                            </button>
                            
                            <button 
                              onClick={() => handleThemeChange('light')}
                              className={cn(
                                "flex flex-col items-center justify-center p-3 rounded-lg border transition-colors",
                                colorTheme === 'light' 
                                  ? "border-[#5D87FF] bg-[#5D87FF]/5" 
                                  : "border-[#252F33] bg-[#11151A] hover:bg-[#252F33]/30"
                              )}
                            >
                              <Sun className={cn(
                                "w-6 h-6 mb-2", 
                                colorTheme === 'light' ? "text-[#5D87FF]" : "text-gray-400"
                              )} />
                              <span className={cn(
                                "text-sm font-medium",
                                colorTheme === 'light' ? "text-white" : "text-gray-400"
                              )}>Светлая</span>
                            </button>
                            
                            <button 
                              onClick={() => handleThemeChange('system')}
                              className={cn(
                                "flex flex-col items-center justify-center p-3 rounded-lg border transition-colors",
                                colorTheme === 'system' 
                                  ? "border-[#5D87FF] bg-[#5D87FF]/5" 
                                  : "border-[#252F33] bg-[#11151A] hover:bg-[#252F33]/30"
                              )}
                            >
                              <Globe className={cn(
                                "w-6 h-6 mb-2", 
                                colorTheme === 'system' ? "text-[#5D87FF]" : "text-gray-400"
                              )} />
                              <span className={cn(
                                "text-sm font-medium",
                                colorTheme === 'system' ? "text-white" : "text-gray-400"
                              )}>Системная</span>
                            </button>
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-sm text-gray-400 mb-3">
                            Язык интерфейса
                          </label>
                          <div className="grid grid-cols-2 gap-3">
                            <button 
                              onClick={() => handleLanguageChange('ru')}
                              className={cn(
                                "flex items-center justify-center py-2 px-4 rounded-lg border transition-colors",
                                languageSetting === 'ru' 
                                  ? "border-[#5D87FF] bg-[#5D87FF]/5" 
                                  : "border-[#252F33] bg-[#11151A] hover:bg-[#252F33]/30"
                              )}
                            >
                              <span className={cn(
                                "text-sm font-medium",
                                languageSetting === 'ru' ? "text-white" : "text-gray-400"
                              )}>Русский</span>
                            </button>
                            
                            <button 
                              onClick={() => handleLanguageChange('en')}
                              className={cn(
                                "flex items-center justify-center py-2 px-4 rounded-lg border transition-colors",
                                languageSetting === 'en' 
                                  ? "border-[#5D87FF] bg-[#5D87FF]/5" 
                                  : "border-[#252F33] bg-[#11151A] hover:bg-[#252F33]/30"
                              )}
                            >
                              <span className={cn(
                                "text-sm font-medium",
                                languageSetting === 'en' ? "text-white" : "text-gray-400"
                              )}>English</span>
                            </button>
                          </div>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-[#252F33] flex justify-end">
                          <button 
                            onClick={saveAllSettings}
                            className="px-3.5 py-1.5 bg-[#5D87FF] text-white rounded-lg text-sm font-medium hover:bg-[#4A6CD9] transition-colors flex items-center"
                          >
                            <Save className="w-3.5 h-3.5 mr-1.5" />
                            Применить изменения
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}