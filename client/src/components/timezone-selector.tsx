import React from 'react';
import { Globe } from 'lucide-react';
import { useSettingsStore } from '@/store/settings-store';

interface TimezoneSelectorProps {
  currentTimezone?: string;
  onClick?: () => void;
  standalone?: boolean;
}

export default function TimezoneSwitcher({
  currentTimezone = 'Europe/Moscow',
  onClick,
  standalone = false
}: TimezoneSelectorProps) {
  const { timezone, setTimezone } = useSettingsStore();
  
  // Используем переданный часовой пояс или часовой пояс из стора
  const activeTimezone = currentTimezone || timezone;
  
  // Обработчик нажатия
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Если передана функция onClick, вызываем её
    if (onClick) {
      onClick();
    }
    // В отличие от языка и темы, мы не можем просто переключать часовые пояса,
    // т.к. их слишком много. Поэтому просто открываем модальное окно
  };
  
  const buttonClass = standalone
    ? "p-2 rounded-full bg-[#172124] hover:bg-[#243238] transition-colors"
    : "w-7 h-7 flex items-center justify-center rounded-full hover:bg-[#243238] transition-colors";
  
  return (
    <button
      onClick={handleClick}
      className={buttonClass}
      title="Часовой пояс"
    >
      <Globe size={standalone ? 18 : 16} className="text-white" />
    </button>
  );
}