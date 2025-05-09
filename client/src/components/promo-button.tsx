import React from 'react';
import { Gift } from 'lucide-react';

interface PromoButtonProps {
  onClick?: () => void;
  standalone?: boolean;
  hasPromo?: boolean;
}

export default function PromoButton({
  onClick,
  standalone = false,
  hasPromo = false
}: PromoButtonProps) {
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
      title="Промокоды и бонусы"
    >
      <Gift size={standalone ? 18 : 16} className="text-white" />
      
      {hasPromo && (
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#36DE9A] rounded-full"></span>
      )}
    </button>
  );
}