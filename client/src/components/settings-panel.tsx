import React, { useState } from 'react';
import { useLanguage } from '@/hooks/use-language';
import ThemeSwitcher from './theme-switcher';
import LanguageSwitcher from './language-switcher';
import TimezoneSwitcher from './timezone-selector';
import NotificationBell from './notification-bell';
import PromoButton from './promo-button';
import ThemeModal from './modals/theme-modal';
import LanguageModal from './modals/language-modal';
import TimezoneModal from './modals/timezone-modal';
import PromoModal from './modals/promo-modal';
import NotificationsModal from './modals/notifications-modal';
import { useSettingsStore } from '@/store/settings-store';

interface SettingsPanelProps {
  showThemeOnly?: boolean;
  showLanguageOnly?: boolean;
  showTimezoneOnly?: boolean;
  showNotificationsOnly?: boolean;
  showPromoOnly?: boolean;
  standalone?: boolean;
  // Проброс состояний модальных окон (для страницы настроек)
  themeModalOpen?: boolean;
  languageModalOpen?: boolean;
  timezoneModalOpen?: boolean;
  notificationsModalOpen?: boolean;
  promoModalOpen?: boolean;
  setThemeModalOpen?: (open: boolean) => void;
  setLanguageModalOpen?: (open: boolean) => void;
  setTimezoneModalOpen?: (open: boolean) => void;
  setNotificationsModalOpen?: (open: boolean) => void;
  setPromoModalOpen?: (open: boolean) => void;
}

export default function SettingsPanel({
  showThemeOnly = false,
  showLanguageOnly = false,
  showTimezoneOnly = false,
  showNotificationsOnly = false,
  showPromoOnly = false,
  standalone = false,
  // Проброс состояний модальных окон
  themeModalOpen: externalThemeModalOpen,
  languageModalOpen: externalLanguageModalOpen,
  timezoneModalOpen: externalTimezoneModalOpen,
  notificationsModalOpen: externalNotificationsModalOpen,
  promoModalOpen: externalPromoModalOpen,
  setThemeModalOpen: externalSetThemeModalOpen,
  setLanguageModalOpen: externalSetLanguageModalOpen,
  setTimezoneModalOpen: externalSetTimezoneModalOpen,
  setNotificationsModalOpen: externalSetNotificationsModalOpen,
  setPromoModalOpen: externalSetPromoModalOpen
}: SettingsPanelProps) {
  const { theme, language, timezone, setTheme, setTimezone } = useSettingsStore();
  const { changeLanguage } = useLanguage();
  
  // Локальные состояния (используются, если не переданы внешние)
  const [localThemeModalOpen, setLocalThemeModalOpen] = useState(false);
  const [localLanguageModalOpen, setLocalLanguageModalOpen] = useState(false);
  const [localTimezoneModalOpen, setLocalTimezoneModalOpen] = useState(false);
  const [localNotificationsModalOpen, setLocalNotificationsModalOpen] = useState(false);
  const [localPromoModalOpen, setLocalPromoModalOpen] = useState(false);
  
  // Используем внешние состояния, если они переданы, иначе локальные
  const isThemeModalOpen = externalThemeModalOpen !== undefined ? externalThemeModalOpen : localThemeModalOpen;
  const isLanguageModalOpen = externalLanguageModalOpen !== undefined ? externalLanguageModalOpen : localLanguageModalOpen;
  const isTimezoneModalOpen = externalTimezoneModalOpen !== undefined ? externalTimezoneModalOpen : localTimezoneModalOpen;
  const isNotificationsModalOpen = externalNotificationsModalOpen !== undefined ? externalNotificationsModalOpen : localNotificationsModalOpen;
  const isPromoModalOpen = externalPromoModalOpen !== undefined ? externalPromoModalOpen : localPromoModalOpen;
  
  // Используем переданные функции установки состояний, если они есть, иначе локальные
  const setThemeModalOpen = externalSetThemeModalOpen || setLocalThemeModalOpen;
  const setLanguageModalOpen = externalSetLanguageModalOpen || setLocalLanguageModalOpen;
  const setTimezoneModalOpen = externalSetTimezoneModalOpen || setLocalTimezoneModalOpen;
  const setNotificationsModalOpen = externalSetNotificationsModalOpen || setLocalNotificationsModalOpen;
  const setPromoModalOpen = externalSetPromoModalOpen || setLocalPromoModalOpen;
  
  // Проверка, нужно ли показывать все элементы или только выбранные
  const showAll = !showThemeOnly && !showLanguageOnly && !showTimezoneOnly && 
                 !showNotificationsOnly && !showPromoOnly;
  
  const containerClass = standalone 
    ? "flex items-center gap-4" 
    : "flex items-center gap-1 xxs:gap-0.5";
  
  return (
    <>
      <div className={containerClass}>
        {(showAll || showThemeOnly) && (
          <ThemeSwitcher 
            onClick={() => setThemeModalOpen(true)}
            currentTheme={theme}
            standalone={standalone}
          />
        )}
        
        {(showAll || showLanguageOnly) && (
          <LanguageSwitcher 
            onClick={() => setLanguageModalOpen(true)}
            currentLanguage={language}
            standalone={standalone}
          />
        )}
        
        {(showAll || showTimezoneOnly) && (
          <TimezoneSwitcher 
            onClick={() => setTimezoneModalOpen(true)}
            currentTimezone={timezone}
            standalone={standalone}
          />
        )}
        
        {(showAll || showNotificationsOnly) && (
          <NotificationBell 
            onClick={() => setNotificationsModalOpen(true)}
            standalone={standalone}
          />
        )}
        
        {(showAll || showPromoOnly) && (
          <PromoButton 
            onClick={() => setPromoModalOpen(true)}
            standalone={standalone}
          />
        )}
      </div>
      
      <ThemeModal 
        isOpen={isThemeModalOpen} 
        onClose={() => setThemeModalOpen(false)}
        currentTheme={theme}
        setTheme={setTheme}
      />
      
      <LanguageModal 
        isOpen={isLanguageModalOpen} 
        onClose={() => setLanguageModalOpen(false)}
        currentLanguage={language}
        changeLanguage={changeLanguage}
      />
      
      <TimezoneModal 
        isOpen={isTimezoneModalOpen} 
        onClose={() => setTimezoneModalOpen(false)}
        currentTimezone={timezone}
        setTimezone={setTimezone}
      />
      
      <NotificationsModal 
        isOpen={isNotificationsModalOpen} 
        onClose={() => setNotificationsModalOpen(false)}
      />
      
      <PromoModal 
        isOpen={isPromoModalOpen} 
        onClose={() => setPromoModalOpen(false)}
      />
    </>
  );
}