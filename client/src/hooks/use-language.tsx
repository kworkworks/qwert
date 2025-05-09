import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Language, TranslationKeys, languages, setUserLanguage, translations as i18nTranslations } from '@/lib/i18n';
import { useLocation, useRoute } from 'wouter';
import { useSettingsStore } from '@/store/settings-store';

type LanguageContextType = {
  language: Language;
  t: TranslationKeys;
  changeLanguage: (lang: Language) => void;
  availableLanguages: Record<Language, string>;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

// Функция для извлечения языка из URL
export function extractLanguageFromURL(path: string): Language {
  // Проверяем, начинается ли путь с кода языка
  const match = path.match(/^\/([a-z]{2})(\/|$)/);
  if (match && match[1]) {
    const langCode = match[1];
    // Проверяем, поддерживается ли этот язык
    if (langCode === 'ru' || langCode === 'en') {
      return langCode as Language;
    }
  }
  return 'ru'; // По умолчанию используем русский
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { language: settingsLanguage, setLanguage: setSettingsLanguage } = useSettingsStore();
  
  // Используем локальное состояние для синхронизации с хранилищем настроек
  const [language, setLanguage] = useState<Language>(settingsLanguage as Language || 'ru');
  const [translations, setTranslations] = useState<TranslationKeys>(
    i18nTranslations[language as keyof typeof i18nTranslations] || i18nTranslations.ru
  );
  
  const [location, navigate] = useLocation();
  
  // Синхронизация языка из URL
  useEffect(() => {
    const urlLanguage = extractLanguageFromURL(location);
    if (urlLanguage !== language) {
      setLanguage(urlLanguage);
      setSettingsLanguage(urlLanguage);
      setTranslations(i18nTranslations[urlLanguage as keyof typeof i18nTranslations] || i18nTranslations.ru);
      setUserLanguage(urlLanguage);
    }
  }, [location]);
  
  // Функция для изменения языка
  const changeLanguage = (lang: Language) => {
    if (lang !== language) {
      setLanguage(lang);
      setSettingsLanguage(lang);
      setTranslations(i18nTranslations[lang as keyof typeof i18nTranslations] || i18nTranslations.ru);
      setUserLanguage(lang);
      
      // Обновляем URL для отражения нового языка
      const newPath = location.replace(/^\/[a-z]{2}/, `/${lang}`);
      navigate(newPath !== location ? newPath : `/${lang}`);
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        t: translations,
        changeLanguage,
        availableLanguages: languages,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}