import React from 'react';
import { Languages } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';
import { Language } from '@/lib/i18n';

interface LanguageSwitcherProps {
  currentLanguage?: string;
  onClick?: () => void;
  standalone?: boolean;
}

export default function LanguageSwitcher({
  currentLanguage = 'ru',
  onClick,
  standalone = false
}: LanguageSwitcherProps) {
  const { language, changeLanguage } = useLanguage();
  
  // Используем переданный язык или язык из хука
  const activeLanguage = currentLanguage || language;
  
  // Обработчик нажатия
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Если передана функция onClick, вызываем её
    if (onClick) {
      onClick();
    } else {
      // Иначе меняем язык
      const newLanguage: Language = activeLanguage === 'ru' ? 'en' : 'ru';
      changeLanguage(newLanguage);
    }
  };
  
  const buttonClass = standalone
    ? "p-2 rounded-full bg-[#172124] hover:bg-[#243238] transition-colors"
    : "w-7 h-7 flex items-center justify-center rounded-full hover:bg-[#243238] transition-colors";
  
  return (
    <button
      onClick={handleClick}
      className={buttonClass}
      title="Сменить язык"
    >
      <Languages size={standalone ? 18 : 16} className="text-white" />
    </button>
  );
}