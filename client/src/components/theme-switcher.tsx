import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useSettingsStore } from '@/store/settings-store';
import { AppTheme } from '@/store/settings-store';

interface ThemeSwitcherProps {
  currentTheme?: AppTheme;
  onClick?: () => void;
  standalone?: boolean;
}

export default function ThemeSwitcher({ 
  currentTheme = 'dark', 
  onClick,
  standalone = false 
}: ThemeSwitcherProps) {
  const { theme, setTheme } = useSettingsStore();
  
  // Используем переданную тему или тему из стора
  const activeTheme = currentTheme || theme;
  
  // Получаем иконку в зависимости от текущей темы
  const ThemeIcon = activeTheme === 'dark' ? Moon : Sun;
  
  // Обработчик нажатия
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Если передана функция onClick, вызываем её
    if (onClick) {
      onClick();
    } else {
      // Иначе меняем тему
      const newTheme: AppTheme = activeTheme === 'dark' ? 'light' : 'dark';
      setTheme(newTheme);
    }
  };
  
  const buttonClass = standalone
    ? "p-2 rounded-full bg-[#172124] hover:bg-[#243238] transition-colors"
    : "w-7 h-7 flex items-center justify-center rounded-full hover:bg-[#243238] transition-colors";
  
  return (
    <button
      onClick={handleClick}
      className={buttonClass}
      title="Сменить тему"
    >
      <ThemeIcon size={standalone ? 18 : 16} className="text-white" />
    </button>
  );
}