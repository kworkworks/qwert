import React, { useState, useEffect } from 'react';
import { useTradeStore } from '@/store/trade-store';
import { useAuthStore } from '@/store/auth-store';
import { 
  ArrowLeft, 
  Settings as SettingsIcon, 
  User, 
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
  BarChart,
  LineChart,
  PieChart,
  Clock
} from 'lucide-react';
import { useLocation } from 'wouter';
import { formatCurrency } from '@/lib/utils';
import Sidebar from '@/components/sidebar';
import { useIsMobile } from '@/hooks/use-mobile';
import { motion } from 'framer-motion';
import { useLanguage } from '@/hooks/use-language';
import { cn } from '@/lib/utils';

// Типы настроек
type NotificationSetting = {
  id: string;
  name: string;
  enabled: boolean;
  description: string;
};

type ChartSetting = {
  id: string;
  name: string;
  value: string;
  options: { value: string; label: string }[];
};

type ColorTheme = 'dark' | 'light' | 'system';
type LanguageSetting = 'ru' | 'en';

export default function Settings() {
  const [_, setLocation] = useLocation();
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
  
  // Настройки графика
  const [chartSettings, setChartSettings] = useState<ChartSetting[]>([
    {
      id: 'chart_type',
      name: 'Тип графика',
      value: 'candles',
      options: [
        { value: 'candles', label: 'Свечи' },
        { value: 'line', label: 'Линия' },
        { value: 'area', label: 'Область' }
      ]
    },
    {
      id: 'chart_timeframe',
      name: 'Временной интервал по умолчанию',
      value: '5m',
      options: [
        { value: '1m', label: '1 минута' },
        { value: '5m', label: '5 минут' },
        { value: '15m', label: '15 минут' },
        { value: '1h', label: '1 час' },
        { value: '1d', label: '1 день' }
      ]
    },
    {
      id: 'price_precision',
      name: 'Точность цены',
      value: 'auto',
      options: [
        { value: 'auto', label: 'Автоматически' },
        { value: '1', label: '1 знак' },
        { value: '2', label: '2 знака' },
        { value: '3', label: '3 знака' },
        { value: '4', label: '4 знака' }
      ]
    }
  ]);
  
  // Настройки для торговли
  const [autoCloseEnabled, setAutoCloseEnabled] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [confirmTrades, setConfirmTrades] = useState<boolean>(true);
  const [showProfitPercent, setShowProfitPercent] = useState<boolean>(true);
  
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
  
  // Обработчик для настроек графика
  const handleChartSettingChange = (id: string, value: string) => {
    setChartSettings(prev => 
      prev.map(item => 
        item.id === id ? { ...item, value } : item
      )
    );
  };
  
  // Обработчик для удаления аккаунта
  const handleDeleteAccount = () => {
    if (window.confirm('Вы уверены, что хотите удалить свой аккаунт? Это действие необратимо.')) {
      // В реальном приложении здесь бы отправлялся запрос на удаление аккаунта
      alert('Эта функция отключена в демонстрационной версии');
    }
  };
  
  // Сохранение всех настроек
  const saveAllSettings = () => {
    // В реальном приложении здесь отправлялся бы запрос на сохранение всех настроек
    alert('Настройки успешно сохранены');
  };
  
  // Опции для вкладок
  const tabs = [
    { id: 'security', name: 'Безопасность', icon: Shield },
    { id: 'notifications', name: 'Уведомления', icon: Bell },
    { id: 'trading', name: 'Торговля', icon: BarChart },
    { id: 'optimization', name: 'Оптимизация', icon: Zap },
    { id: 'appearance', name: 'Внешний вид', icon: Eye }
  ];
  
  return (
    <div className="flex h-screen bg-[#0F1214] text-white">
      {/* Боковая панель */}
      {!isMobile && <Sidebar />}
      
      {/* Основной контент */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-4 md:p-6 pb-20">
          {/* Шапка */}
          <div className="flex items-center mb-6">
            <button 
              onClick={() => setLocation('/ru/trade')}
              className="text-gray-400 hover:text-white mr-4"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-xl font-semibold flex items-center">
              <SettingsIcon className="text-[#5D87FF] mr-2" /> 
              Настройки
            </h1>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-[250px_1fr] gap-6">
            {/* Вкладки */}
            <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-4 border border-[#252F33] h-min sticky top-6">
              <nav className="space-y-1.5">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    className={cn(
                      "w-full flex items-center py-3 px-4 rounded-lg text-left transition-colors",
                      activeTab === tab.id 
                        ? "bg-[#5D87FF]/10 text-[#5D87FF] font-medium border-l-2 border-[#5D87FF]" 
                        : "text-gray-300 hover:bg-[#252F33]/60"
                    )}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <tab.icon className="w-5 h-5 mr-3" />
                    <span>{tab.name}</span>
                  </button>
                ))}
              </nav>
              
              <div className="mt-6 pt-6 border-t border-[#252F33]">
                <button 
                  onClick={logout}
                  className="w-full flex items-center py-3 px-4 text-[#FF5C5C] hover:bg-[#FF5C5C]/10 rounded-lg text-left transition-colors"
                >
                  <X className="w-5 h-5 mr-3" />
                  <span>Выйти из аккаунта</span>
                </button>
              </div>
            </div>
            
            {/* Содержимое вкладок */}
            <div className="space-y-6">
              {/* Вкладка Оптимизация */}
              {activeTab === 'optimization' && (
                <div className="space-y-5">
                  <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-5 border border-[#252F33] relative overflow-hidden">
                    <div className="absolute -right-10 -top-10 w-40 h-40 bg-[#5D87FF]/5 rounded-full blur-3xl"></div>
                    
                    <h2 className="text-lg font-medium mb-5 text-white">Настройки часового пояса</h2>
                    
                    <div className="space-y-4 relative z-10">
                      <div>
                        <label className="block text-sm text-gray-400 mb-1.5">
                          Часовой пояс
                        </label>
                        <select
                          className="w-full bg-[#11151A] border border-[#252F33] rounded-lg py-3 px-4 text-white focus:outline-none focus:border-[#5D87FF] focus:ring-1 focus:ring-[#5D87FF] appearance-none cursor-pointer"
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
                      
                      <div className="bg-[#11151A]/80 p-4 rounded-lg mb-4 border border-[#252F33]">
                        <div className="flex items-center mb-2">
                          <Clock className="text-[#5D87FF] w-5 h-5 mr-2" />
                          <h3 className="text-white font-medium">Почему это важно?</h3>
                        </div>
                        <ul className="text-gray-300 text-sm space-y-2">
                          <li className="flex items-start">
                            <Check className="text-[#36DE9A] w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                            <span>Корректное отображение времени открытия и закрытия сделок</span>
                          </li>
                          <li className="flex items-start">
                            <Check className="text-[#36DE9A] w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                            <span>Правильный расчет статистики по дням и часам</span>
                          </li>
                          <li className="flex items-start">
                            <Check className="text-[#36DE9A] w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                            <span>Синхронизация с рыночными событиями в вашем локальном времени</span>
                          </li>
                        </ul>
                      </div>
                      
                      <div className="flex justify-end">
                        <button className="px-4 py-2 bg-[#5D87FF] text-white rounded-lg font-medium hover:bg-[#4A6CD9] transition-colors flex items-center">
                          <Save className="w-4 h-4 mr-2" />
                          Сохранить изменения
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-5 border border-[#252F33]">
                    <h2 className="text-lg font-medium mb-5 text-white">Удаление аккаунта</h2>
                    
                    <div className="bg-[#FF5C5C]/5 border border-[#FF5C5C]/20 rounded-lg p-4 mb-4">
                      <p className="text-gray-300 text-sm">
                        Удаление аккаунта приведет к безвозвратной потере всех данных, истории торговли и средств на счету. 
                        Эта операция не может быть отменена.
                      </p>
                    </div>
                    
                    <button 
                      onClick={handleDeleteAccount}
                      className="px-4 py-2 bg-[#FF5C5C]/10 text-[#FF5C5C] border border-[#FF5C5C]/20 rounded-lg hover:bg-[#FF5C5C]/20 transition-colors flex items-center"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Удалить аккаунт
                    </button>
                  </div>
                </div>
              )}
              
              {/* Вкладка Безопасность */}
              {activeTab === 'security' && (
                <div className="space-y-5">
                  <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-5 border border-[#252F33]">
                    <h2 className="text-lg font-medium mb-5 text-white">Изменение пароля</h2>
                    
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
                            className="w-full bg-[#11151A] border border-[#252F33] rounded-lg py-3 pl-4 pr-10 text-white focus:outline-none focus:border-[#5D87FF] focus:ring-1 focus:ring-[#5D87FF]"
                          />
                          <button 
                            type="button"
                            onClick={() => setShowOldPassword(!showOldPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                          >
                            {showOldPassword ? (
                              <EyeOff className="w-5 h-5" />
                            ) : (
                              <Eye className="w-5 h-5" />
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
                            className="w-full bg-[#11151A] border border-[#252F33] rounded-lg py-3 pl-4 pr-10 text-white focus:outline-none focus:border-[#5D87FF] focus:ring-1 focus:ring-[#5D87FF]"
                          />
                          <button 
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                          >
                            {showNewPassword ? (
                              <EyeOff className="w-5 h-5" />
                            ) : (
                              <Eye className="w-5 h-5" />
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
                            className="w-full bg-[#11151A] border border-[#252F33] rounded-lg py-3 pl-4 pr-10 text-white focus:outline-none focus:border-[#5D87FF] focus:ring-1 focus:ring-[#5D87FF]"
                          />
                          <button 
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="w-5 h-5" />
                            ) : (
                              <Eye className="w-5 h-5" />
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
                          className={`px-4 py-2 rounded-lg font-medium flex items-center ${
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
                              <Lock className="w-4 h-4 mr-2" />
                              Изменить пароль
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-5 border border-[#252F33]">
                    <h2 className="text-lg font-medium mb-4 text-white">Двухфакторная аутентификация</h2>
                    
                    <div className="flex items-center justify-between p-4 bg-[#11151A] rounded-lg mb-4">
                      <div className="flex items-center">
                        <div className="mr-4 p-2 bg-[#5D87FF]/10 text-[#5D87FF] rounded-lg">
                          <Shield className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-white font-medium">SMS аутентификация</h3>
                          <p className="text-gray-400 text-sm">Получайте коды подтверждения по SMS</p>
                        </div>
                      </div>
                      <div>
                        <button className="px-3 py-1.5 bg-[#36DE9A]/10 text-[#36DE9A] rounded-lg text-sm">
                          Включено
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-[#11151A] rounded-lg">
                      <div className="flex items-center">
                        <div className="mr-4 p-2 bg-[#5D87FF]/10 text-[#5D87FF] rounded-lg">
                          <Shield className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-white font-medium">Аутентификатор</h3>
                          <p className="text-gray-400 text-sm">Используйте приложение аутентификатор</p>
                        </div>
                      </div>
                      <div>
                        <button className="px-3 py-1.5 bg-[#252F33] text-white hover:bg-[#36363F] rounded-lg text-sm">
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
                  <h2 className="text-lg font-medium mb-5 text-white">Настройки уведомлений</h2>
                  
                  <div className="space-y-4">
                    {notificationSettings.map((setting) => (
                      <div 
                        key={setting.id}
                        className="flex items-center justify-between p-4 bg-[#11151A] rounded-lg hover:bg-[#11151A]/80 transition-colors"
                      >
                        <div>
                          <h3 className="text-white font-medium">{setting.name}</h3>
                          <p className="text-gray-400 text-sm">{setting.description}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={setting.enabled}
                            onChange={() => toggleNotification(setting.id)}
                          />
                          <div className="w-11 h-6 bg-[#252F33] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#5D87FF]"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex justify-end mt-6">
                    <button className="px-4 py-2 bg-[#5D87FF] text-white rounded-lg font-medium hover:bg-[#4A6CD9] transition-colors flex items-center">
                      <Save className="w-4 h-4 mr-2" />
                      Сохранить настройки
                    </button>
                  </div>
                </div>
              )}
              
              {/* Вкладка Торговля */}
              {activeTab === 'trading' && (
                <div className="space-y-5">
                  <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-5 border border-[#252F33]">
                    <h2 className="text-lg font-medium mb-5 text-white">Настройки графика</h2>
                    
                    <div className="space-y-4">
                      {chartSettings.map((setting) => (
                        <div key={setting.id} className="mb-4">
                          <label className="block text-sm text-gray-400 mb-1.5">
                            {setting.name}
                          </label>
                          <select
                            value={setting.value}
                            onChange={(e) => handleChartSettingChange(setting.id, e.target.value)}
                            className="w-full bg-[#11151A] border border-[#252F33] rounded-lg py-3 px-4 text-white focus:outline-none focus:border-[#5D87FF] focus:ring-1 focus:ring-[#5D87FF] appearance-none cursor-pointer"
                            style={{ 
                              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236B7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                              backgroundRepeat: 'no-repeat',
                              backgroundPosition: 'right 1rem center',
                              backgroundSize: '1.5em 1.5em'
                            }}
                          >
                            {setting.options.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-5 border border-[#252F33]">
                    <h2 className="text-lg font-medium mb-5 text-white">Настройки торговли</h2>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-[#11151A] rounded-lg">
                        <div>
                          <h3 className="text-white font-medium">Автоматическое закрытие позиций</h3>
                          <p className="text-gray-400 text-sm">Закрывать позиции, если выход из системы</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={autoCloseEnabled}
                            onChange={() => setAutoCloseEnabled(!autoCloseEnabled)}
                          />
                          <div className="w-11 h-6 bg-[#252F33] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#5D87FF]"></div>
                        </label>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 bg-[#11151A] rounded-lg">
                        <div>
                          <h3 className="text-white font-medium">Звуковые уведомления</h3>
                          <p className="text-gray-400 text-sm">Звук при открытии/закрытии сделок</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={soundEnabled}
                            onChange={() => setSoundEnabled(!soundEnabled)}
                          />
                          <div className="w-11 h-6 bg-[#252F33] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#5D87FF]"></div>
                        </label>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 bg-[#11151A] rounded-lg">
                        <div>
                          <h3 className="text-white font-medium">Подтверждение сделок</h3>
                          <p className="text-gray-400 text-sm">Запрашивать подтверждение перед открытием сделки</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={confirmTrades}
                            onChange={() => setConfirmTrades(!confirmTrades)}
                          />
                          <div className="w-11 h-6 bg-[#252F33] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#5D87FF]"></div>
                        </label>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 bg-[#11151A] rounded-lg">
                        <div>
                          <h3 className="text-white font-medium">Показывать прибыль в процентах</h3>
                          <p className="text-gray-400 text-sm">Отображать прибыль/убыток в %</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={showProfitPercent}
                            onChange={() => setShowProfitPercent(!showProfitPercent)}
                          />
                          <div className="w-11 h-6 bg-[#252F33] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#5D87FF]"></div>
                        </label>
                      </div>
                    </div>
                    
                    <div className="flex justify-end mt-6">
                      <button className="px-4 py-2 bg-[#5D87FF] text-white rounded-lg font-medium hover:bg-[#4A6CD9] transition-colors flex items-center">
                        <Save className="w-4 h-4 mr-2" />
                        Сохранить настройки
                      </button>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Вкладка Внешний вид */}
              {activeTab === 'appearance' && (
                <div className="space-y-5">
                  <div className="bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl p-5 border border-[#252F33]">
                    <h2 className="text-lg font-medium mb-5 text-white">Тема приложения</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div 
                        className={cn(
                          "bg-[#11151A] border rounded-xl p-4 cursor-pointer transition-all",
                          colorTheme === 'dark' 
                            ? "border-[#5D87FF] ring-1 ring-[#5D87FF]" 
                            : "border-[#252F33] hover:border-gray-500"
                        )}
                        onClick={() => handleThemeChange('dark')}
                      >
                        <div className="h-24 bg-gradient-to-b from-[#0F1214] to-[#161A1D] rounded-lg mb-3 relative overflow-hidden p-3">
                          <div className="w-full h-3 bg-[#252F33] rounded mb-2"></div>
                          <div className="flex gap-2">
                            <div className="w-1/3 h-16 bg-[#1A2025] rounded"></div>
                            <div className="w-2/3 space-y-2">
                              <div className="w-full h-3 bg-[#252F33] rounded"></div>
                              <div className="w-2/3 h-3 bg-[#252F33] rounded"></div>
                              <div className="w-1/2 h-3 bg-[#252F33] rounded"></div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-white font-medium">Темная</span>
                          {colorTheme === 'dark' && (
                            <Check className="text-[#5D87FF] w-5 h-5" />
                          )}
                        </div>
                      </div>
                      
                      <div 
                        className={cn(
                          "bg-[#FFFFFF] border rounded-xl p-4 cursor-pointer transition-all",
                          colorTheme === 'light' 
                            ? "border-[#5D87FF] ring-1 ring-[#5D87FF]" 
                            : "border-[#E5E7EB] hover:border-gray-400"
                        )}
                        onClick={() => handleThemeChange('light')}
                      >
                        <div className="h-24 bg-gradient-to-b from-[#F9FAFB] to-[#F3F4F6] rounded-lg mb-3 relative overflow-hidden p-3">
                          <div className="w-full h-3 bg-[#E5E7EB] rounded mb-2"></div>
                          <div className="flex gap-2">
                            <div className="w-1/3 h-16 bg-[#F3F4F6] rounded"></div>
                            <div className="w-2/3 space-y-2">
                              <div className="w-full h-3 bg-[#E5E7EB] rounded"></div>
                              <div className="w-2/3 h-3 bg-[#E5E7EB] rounded"></div>
                              <div className="w-1/2 h-3 bg-[#E5E7EB] rounded"></div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-black font-medium">Светлая</span>
                          {colorTheme === 'light' && (
                            <Check className="text-[#5D87FF] w-5 h-5" />
                          )}
                        </div>
                      </div>
                      
                      <div 
                        className={cn(
                          "bg-gradient-to-br from-[#11151A] to-[#FFFFFF] border rounded-xl p-4 cursor-pointer transition-all",
                          colorTheme === 'system' 
                            ? "border-[#5D87FF] ring-1 ring-[#5D87FF]" 
                            : "border-[#252F33] hover:border-gray-500"
                        )}
                        onClick={() => handleThemeChange('system')}
                      >
                        <div className="h-24 bg-gradient-to-r from-[#0F1214] to-[#F9FAFB] rounded-lg mb-3 relative overflow-hidden">
                          <div className="absolute inset-0 flex">
                            <div className="w-1/2 h-full p-3">
                              <div className="w-full h-3 bg-[#252F33] rounded mb-2"></div>
                              <div className="flex gap-2">
                                <div className="w-1/3 h-6 bg-[#1A2025] rounded"></div>
                                <div className="w-2/3 space-y-2">
                                  <div className="w-full h-2 bg-[#252F33] rounded"></div>
                                  <div className="w-2/3 h-2 bg-[#252F33] rounded"></div>
                                </div>
                              </div>
                            </div>
                            <div className="w-1/2 h-full bg-[#F9FAFB] p-3">
                              <div className="w-full h-3 bg-[#E5E7EB] rounded mb-2"></div>
                              <div className="flex gap-2">
                                <div className="w-1/3 h-6 bg-[#F3F4F6] rounded"></div>
                                <div className="w-2/3 space-y-2">
                                  <div className="w-full h-2 bg-[#E5E7EB] rounded"></div>
                                  <div className="w-2/3 h-2 bg-[#E5E7EB] rounded"></div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-white font-medium">Системная</span>
                          {colorTheme === 'system' && (
                            <Check className="text-[#5D87FF] w-5 h-5" />
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <h2 className="text-lg font-medium mb-4 text-white">Язык интерфейса</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div 
                        className={cn(
                          "bg-[#11151A] border rounded-xl p-4 cursor-pointer transition-all flex items-center",
                          languageSetting === 'ru' 
                            ? "border-[#5D87FF] ring-1 ring-[#5D87FF]" 
                            : "border-[#252F33] hover:border-gray-500"
                        )}
                        onClick={() => handleLanguageChange('ru')}
                      >
                        <div className="w-8 h-8 mr-3 rounded-full overflow-hidden">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
                            <g fillRule="evenodd" strokeWidth="1pt">
                              <path fill="#fff" d="M0 0h640v480H0z"/>
                              <path fill="#0039a6" d="M0 160h640v320H0z"/>
                              <path fill="#d52b1e" d="M0 320h640v160H0z"/>
                            </g>
                          </svg>
                        </div>
                        <span className="text-white font-medium">Русский</span>
                        {languageSetting === 'ru' && (
                          <Check className="text-[#5D87FF] w-5 h-5 ml-auto" />
                        )}
                      </div>
                      
                      <div 
                        className={cn(
                          "bg-[#11151A] border rounded-xl p-4 cursor-not-allowed transition-all flex items-center opacity-50",
                          "border-[#252F33]"
                        )}
                      >
                        <div className="w-8 h-8 mr-3 rounded-full overflow-hidden">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
                            <path fill="#012169" d="M0 0h640v480H0z"/>
                            <path fill="#FFF" d="M75 0l244 181L562 0h78v62L400 241l240 178v61h-80L320 301 81 480H0v-60l239-178L0 64V0h75z"/>
                            <path fill="#C8102E" d="M424 281l216 159v40L369 281h55zm-184 20l6 35L54 480H0l240-179zM640 0v3L391 191l2-44L590 0h50zM0 0l239 176h-60L0 42V0z"/>
                            <path fill="#FFF" d="M241 0v480h160V0H241zM0 160v160h640V160H0z"/>
                            <path fill="#C8102E" d="M0 193v96h640v-96H0zM273 0v480h96V0h-96z"/>
                          </svg>
                        </div>
                        <span className="text-white font-medium">English</span>
                        <span className="ml-auto text-gray-400 text-xs">Скоро</span>
                      </div>
                    </div>
                    
                    <div className="flex justify-end mt-6">
                      <button className="px-4 py-2 bg-[#5D87FF] text-white rounded-lg font-medium hover:bg-[#4A6CD9] transition-colors flex items-center">
                        <Save className="w-4 h-4 mr-2" />
                        Сохранить настройки
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}