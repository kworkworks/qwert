import React, { useRef, useState, useEffect } from 'react';
import { X, CheckCircle, Sun, Moon, Laptop } from 'lucide-react';
import { useOnClickOutside } from '@/hooks/use-on-click-outside';
import { useLanguage } from '@/hooks/use-language';
import { AppTheme } from '@/store/settings-store';

interface ThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: AppTheme;
  setTheme: (theme: AppTheme) => void;
}

export default function ThemeModal({ isOpen, onClose, currentTheme, setTheme }: ThemeModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();
  
  // Создаем локальное состояние для анимации
  const [isVisible, setIsVisible] = useState(false);
  
  // Используем хук для закрытия при клике вне модального окна
  useOnClickOutside(modalRef, (e: MouseEvent | TouchEvent) => {
    e.stopPropagation();
    handleClose();
  });
  
  // Обработка нажатия клавиши Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);
  
  // Обработка изменения видимости
  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [isOpen]);
  
  // Функция для правильного закрытия с анимацией
  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      onClose();
    }, 300); // Время анимации
  };
  
  const themeOptions: {id: AppTheme, name: string, icon: React.ComponentType<any>}[] = [
    { id: 'light', name: t.settings.themes.light, icon: Sun },
    { id: 'dark', name: t.settings.themes.dark, icon: Moon },
    { id: 'system', name: t.settings.themes.system, icon: Laptop }
  ];
  
  if (!isOpen) return null;
  
  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={(e) => e.stopPropagation()}
    >
      <div 
        ref={modalRef}
        className={`bg-[#101518] border border-[#172124] rounded-lg shadow-xl w-80 transition-all duration-300 transform ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#172124] p-4">
          <h2 className="text-lg font-semibold text-white">{t.settings.theme}</h2>
          <button 
            onClick={handleClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        
        <div className="p-4">
          {themeOptions.map((option) => (
            <div
              key={option.id}
              className={`flex items-center justify-between p-3 rounded-md mb-2 cursor-pointer ${currentTheme === option.id ? 'bg-[#172124]' : 'hover:bg-[#172124]'}`}
              onClick={() => {
                setTheme(option.id);
                handleClose();
              }}
            >
              <div className="flex items-center">
                <option.icon size={18} className="mr-3 text-gray-400" />
                <span className="text-white">{option.name}</span>
              </div>
              {currentTheme === option.id && (
                <CheckCircle size={18} className="text-[#36DE9A]" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}