import React from 'react';
import { Bell } from 'lucide-react';

interface NotificationBellProps {
  onClick?: () => void;
  standalone?: boolean;
  hasNotifications?: boolean;
}

export default function NotificationBell({
  onClick,
  standalone = false,
  hasNotifications = false
}: NotificationBellProps) {
  // Обработчик нажатия
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Если передана функция onClick, вызываем её
    if (onClick) {
      onClick();
    }
  };
  
  const buttonClass = standalone
    ? "p-2 rounded-full bg-[#172124] hover:bg-[#243238] transition-colors relative"
    : "w-7 h-7 flex items-center justify-center rounded-full hover:bg-[#243238] transition-colors relative";
  
  return (
    <button
      onClick={handleClick}
      className={buttonClass}
      title="Уведомления"
    >
      <Bell size={standalone ? 18 : 16} className="text-white" />
      
      {hasNotifications && (
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
      )}
    </button>
  );
}