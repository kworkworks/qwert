import React, { useState, useRef, useEffect } from 'react';
import { X, Check } from 'lucide-react';

interface CopySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (settings: CopySettings) => void;
  traderName: string;
}

export interface CopySettings {
  proportionPercent: number;
  stopBalance: number;
  minTradeAmount: number;
  maxTradeAmount: number | null; // null означает "Неограничено"
}

export default function CopySettingsModal({ 
  isOpen, 
  onClose, 
  onConfirm,
  traderName 
}: CopySettingsModalProps) {
  const [settings, setSettings] = useState<CopySettings>({
    proportionPercent: 100,
    stopBalance: 1,
    minTradeAmount: 1,
    maxTradeAmount: null // "Неограничено"
  });
  
  // Добавляем состояние для отображения успешного подключения
  const [isSuccess, setIsSuccess] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  
  // Обработчик нажатия клавиши Escape
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isProcessing && !isSuccess) {
        handleClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscapeKey);
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isOpen, isProcessing, isSuccess]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, field: keyof CopySettings) => {
    const value = e.target.value;
    
    if (field === 'maxTradeAmount' && value === '') {
      setSettings(prev => ({ ...prev, [field]: null }));
      return;
    }
    
    let numValue = parseFloat(value);
    if (isNaN(numValue)) return;
    
    // Округляем числа до 2 знаков после запятой
    numValue = Math.round(numValue * 100) / 100;
    
    // Дополнительные ограничения
    if (field === 'proportionPercent') {
      numValue = Math.max(1, Math.min(numValue, 100));
    } else {
      numValue = Math.max(0.1, numValue);
    }
    
    setSettings(prev => ({ ...prev, [field]: numValue }));
  };
  
  const handleConfirm = () => {
    setIsProcessing(true);
    
    // Имитация задержки запроса
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      
      // После успешного подключения через 1.5 секунды закрываем модальное окно
      setTimeout(() => {
        onConfirm(settings);
      }, 1500);
    }, 800);
  };
  
  const handleClose = () => {
    if (isProcessing) return; // Не закрываем во время обработки
    
    // Добавляем анимацию fadeOut при закрытии
    const modalElement = modalRef.current;
    if (modalElement) {
      modalElement.classList.add('animate-fadeOut');
      
      // Нужен небольшой таймаут, чтобы анимация успела отработать
      setTimeout(() => {
        onClose();
        // Сбрасываем состояние
        setIsSuccess(false);
        setIsProcessing(false);
      }, 300);
    } else {
      onClose();
      // Сбрасываем состояние
      setIsSuccess(false);
      setIsProcessing(false);
    }
  };
  
  // Обработчик клика по фону - только он будет закрывать модальное окно
  const handleBackdropClick = (e: React.MouseEvent) => {
    // Убедимся, что клик был именно по фону, а не на модальном окне
    if (e.target === backdropRef.current && !isProcessing && !isSuccess) {
      handleClose();
    }
  };

  const formatMaxAmount = () => {
    return settings.maxTradeAmount === null ? 'Неограничено' : `$${settings.maxTradeAmount}`;
  };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 w-full h-full z-50 flex items-center justify-center">
      {/* Фон с обработчиком клика для закрытия */}
      <div 
        ref={backdropRef}
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={handleBackdropClick}
      ></div>
      
      {/* Модальное окно */}
      <div 
        ref={modalRef}
        className="relative z-10 rounded-xl bg-[#172124] border border-[#252F33] shadow-lg max-h-[calc(100vh-40px)] w-full max-w-md flex flex-col overflow-hidden"
      >
        <div className="p-4 border-b border-[#252F33] flex items-center justify-between sticky top-0 bg-[#172124] z-10">
          <h3 className="text-lg font-semibold">Настройки копирования</h3>
          <button 
            onClick={handleClose}
            className="w-8 h-8 rounded-lg bg-[#252F33] hover:bg-[#384145] flex items-center justify-center text-[#6C7275] hover:text-white transition-colors"
            disabled={isProcessing || isSuccess}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        
        <div className="p-5 overflow-y-auto flex-grow">
          {isSuccess ? (
            <div className="flex flex-col items-center justify-center py-10">
              <div className="w-20 h-20 rounded-full bg-[#36DE9A]/20 flex items-center justify-center mb-6">
                <Check className="w-10 h-10 text-[#36DE9A]" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-center">Копирование подключено!</h3>
              <p className="text-center text-[#6C7275]">
                Вы успешно подключили копирование сделок трейдера <span className="text-white font-medium">{traderName}</span>
              </p>
            </div>
          ) : (
            <>
              <div className="mb-4">
                <p className="text-sm text-[#6C7275] mb-2">Вы собираетесь копировать сделки трейдера <span className="text-white font-medium">{traderName}</span></p>
              </div>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-sm mb-2">Копировать пропорционально:</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      className="w-full bg-[#0F1518] border border-[#252F33] rounded-lg py-2 px-3 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-[#5B8FF9]/30 focus:border-[#5B8FF9]"
                      value={settings.proportionPercent}
                      onChange={(e) => handleInputChange(e, 'proportionPercent')}
                      min={1}
                      max={100}
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#6C7275]">%</span>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm mb-2">Стоп-баланс:</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      className="w-full bg-[#0F1518] border border-[#252F33] rounded-lg py-2 px-3 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-[#5B8FF9]/30 focus:border-[#5B8FF9]"
                      value={settings.stopBalance}
                      onChange={(e) => handleInputChange(e, 'stopBalance')}
                      min={0.1}
                      step={0.1}
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#6C7275]">$</span>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm mb-2">Мин. сумма копируемой сделки:</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      className="w-full bg-[#0F1518] border border-[#252F33] rounded-lg py-2 px-3 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-[#5B8FF9]/30 focus:border-[#5B8FF9]"
                      value={settings.minTradeAmount}
                      onChange={(e) => handleInputChange(e, 'minTradeAmount')}
                      min={0.1}
                      step={0.1}
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#6C7275]">$</span>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm mb-2">Макс. сумма копируемой сделки:</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      className="w-full bg-[#0F1518] border border-[#252F33] rounded-lg py-2 px-3 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-[#5B8FF9]/30 focus:border-[#5B8FF9]"
                      value={settings.maxTradeAmount === null ? '' : settings.maxTradeAmount}
                      onChange={(e) => handleInputChange(e, 'maxTradeAmount')}
                      placeholder="Неограничено"
                      min={0}
                      step={1}
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#6C7275]">$</span>
                  </div>
                </div>
                
                <div className="bg-[#0F1518] p-4 rounded-lg">
                  <h4 className="font-medium mb-3">Обзор настроек</h4>
                  <div className="space-y-2 text-sm">
                    <p>Вы копируете <span className="text-white">{settings.proportionPercent}%</span> от суммы сделки провайдера.</p>
                    <p>Копирование остановится при балансе ниже <span className="text-white">${settings.stopBalance}</span></p>
                    <p>Мин. сумма копируемой сделки <span className="text-white">${settings.minTradeAmount}</span></p>
                    <p>Макс. сумма копируемой сделки <span className="text-white">{formatMaxAmount()}</span></p>
                    
                    <div className="pt-2 text-xs text-[#6C7275]">
                      <p>Сделка провайдера менее ${settings.minTradeAmount} не будет скопирована.</p>
                      {settings.maxTradeAmount === null ? (
                        <p>Нет ограничений по максимальной сумме сделки.</p>
                      ) : (
                        <p>Сделка провайдера будет скопирована с лимитом в ${settings.maxTradeAmount}.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
        
        <div className="p-4 border-t border-[#252F33] flex justify-between">
          <button 
            onClick={handleClose}
            className="px-4 py-2 bg-[#252F33] text-white rounded-lg text-sm hover:bg-[#384145] transition-colors"
            disabled={isProcessing || isSuccess}
          >
            Отмена
          </button>
          {isSuccess ? (
            <div className="px-4 py-2 bg-[#36DE9A]/20 text-[#36DE9A] border border-[#36DE9A]/20 rounded-lg text-sm flex items-center">
              <Check className="w-4 h-4 mr-1.5" />
              Подключено
            </div>
          ) : (
            <button 
              onClick={handleConfirm}
              className={`px-4 py-2 rounded-lg text-sm flex items-center ${
                isProcessing 
                  ? 'bg-[#5B8FF9]/20 text-[#5B8FF9] border border-[#5B8FF9]/20' 
                  : 'bg-[#36DE9A]/20 text-[#36DE9A] border border-[#36DE9A]/20 hover:bg-[#36DE9A]/30'
              }`}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-[#5B8FF9]/30 border-t-[#5B8FF9] rounded-full animate-spin mr-1.5"></div>
                  Обработка...
                </>
              ) : (
                'Подтвердить'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}