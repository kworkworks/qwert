import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AppLanguage = 'ru' | 'en' | string;

// Интерфейс настроек звука и уведомлений
export interface NotificationSettings {
  email: boolean;      // Email уведомления
  browser: boolean;    // Уведомления в браузере
  sms: boolean;        // SMS уведомления
  sound: boolean;      // Звуковые уведомления
  trades: boolean;     // Уведомления о сделках
  promos: boolean;     // Промо-уведомления
  [key: string]: boolean; // Поддержка индексированного доступа
}

// Интерфейс настроек интерфейса
export interface InterfaceSettings {
  advancedChart: boolean;    // Расширенный график
  highContrast: boolean;     // Высокий контраст
  compactMode: boolean;      // Компактный режим
  candlesticks: boolean;     // Свечные графики
  performanceMode: boolean;  // Режим повышенной производительности
  sidebar: boolean;          // Боковая панель
  fullscreen: boolean;       // Полноэкранный режим
  mobileOptimized: boolean;  // Мобильные оптимизации
  [key: string]: boolean;    // Поддержка индексированного доступа
}

interface SettingsState {
  language: AppLanguage;
  timezone: string;
  notifications: NotificationSettings;
  interface: InterfaceSettings;
  
  setLanguage: (language: AppLanguage) => void;
  setTimezone: (timezone: string) => void;
  setNotificationSetting: (key: keyof NotificationSettings, value: boolean) => void;
  setInterfaceSetting: (key: keyof InterfaceSettings, value: boolean) => void;
  updateNotifications: (updates: Partial<NotificationSettings>) => void;
  updateInterface: (updates: Partial<InterfaceSettings>) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: 'ru', // По умолчанию русский
      timezone: 'Europe/Moscow', // По умолчанию московское время (GMT+3)
      
      // Настройки уведомлений по умолчанию
      notifications: {
        email: true,
        browser: true,
        sms: false,
        sound: true,
        trades: true,
        promos: false
      },
      
      // Настройки интерфейса по умолчанию
      interface: {
        advancedChart: true,
        highContrast: false,
        compactMode: false,
        candlesticks: true,
        performanceMode: false,
        sidebar: true,
        fullscreen: false,
        mobileOptimized: true
      },
      
      setLanguage: (language) => set({ language }),
      setTimezone: (timezone) => set({ timezone }),
      
      // Функция для изменения настроек уведомлений
      setNotificationSetting: (key, value) => set((state) => ({
        notifications: {
          ...state.notifications,
          [key]: value
        }
      })),
      
      // Функция для изменения настроек интерфейса
      setInterfaceSetting: (key, value) => set((state) => ({
        interface: {
          ...state.interface,
          [key]: value
        }
      })),
      
      // Функция для пакетного обновления настроек уведомлений
      updateNotifications: (updates) => set((state) => ({
        notifications: {
          ...state.notifications,
          ...updates
        }
      })),
      
      // Функция для пакетного обновления настроек интерфейса
      updateInterface: (updates) => set((state) => ({
        interface: {
          ...state.interface,
          ...updates
        }
      })),
    }),
    {
      name: 'user-settings',
    }
  )
);

// Список поддерживаемых языков
export const supportedLanguages = [
  'ru',
  'en',
  'es',
  'fr',
  'it',
  'pl',
  'tr',
  'ja',
  'ko',
  'zh',
  'ar',
  'hi',
  'th',
  'vi',
  'id',
  'ms',
];

// Список поддерживаемых часовых поясов
export const supportedTimezones = [
  'UTC (GMT+00:00)',
  'Europe/London (GMT+00:00)',
  'Europe/Paris (GMT+01:00)',
  'Europe/Berlin (GMT+01:00)',
  'Europe/Athens (GMT+02:00)',
  'Europe/Moscow (GMT+03:00)',
  'Asia/Dubai (GMT+04:00)',
  'Asia/Kolkata (GMT+05:30)',
  'Asia/Bangkok (GMT+07:00)',
  'Asia/Shanghai (GMT+08:00)',
  'Asia/Tokyo (GMT+09:00)',
  'Australia/Sydney (GMT+10:00)',
  'Pacific/Auckland (GMT+12:00)',
  'America/New_York (GMT-05:00)',
  'America/Chicago (GMT-06:00)',
  'America/Denver (GMT-07:00)',
  'America/Los_Angeles (GMT-08:00)',
];

// Просто применяем темную тему, как было изначально
export function applyDarkTheme() {
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    
    // Удаляем все классы тем и устанавливаем только dark
    root.classList.remove('light');
    root.classList.add('dark');
    
    // Применяем стили для темной темы
    document.body.style.backgroundColor = "var(--neutral-0)";
    document.body.style.color = "white";
    
    // Устанавливаем data-атрибут
    document.documentElement.setAttribute('data-theme', 'dark');
    
    console.log(`Применена тёмная тема`);
  }
}