import React, { useState } from 'react';
import { TimeFrame } from '@/lib/types';

interface ExpirationSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTimeFrame: TimeFrame;
  onTimeFrameChange: (timeFrame: TimeFrame) => void;
}

export default function ExpirationSelectorModal({
  isOpen,
  onClose,
  currentTimeFrame,
  onTimeFrameChange
}: ExpirationSelectorModalProps) {
  const [selectedTab, setSelectedTab] = useState<'preset' | 'custom'>('preset');
  const [customHours, setCustomHours] = useState('00');
  const [customMinutes, setCustomMinutes] = useState('00');
  const [customSeconds, setCustomSeconds] = useState('00');
  
  if (!isOpen) return null;
  
  // Вернули 15m и добавили секундные таймфреймы
  const presetTimeframes: TimeFrame[] = ['5s', '15s', '30s', '1m', '5m', '15m', '1h', '1d'];
  
  const handleTabChange = (tab: 'preset' | 'custom') => {
    setSelectedTab(tab);
  };
  
  const handlePresetSelect = (timeFrame: TimeFrame) => {
    onTimeFrameChange(timeFrame);
    onClose();
  };
  
  const handleHoursChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*$/.test(value) && parseInt(value) >= 0 && parseInt(value) <= 23) {
      setCustomHours(value.padStart(2, '0'));
    }
  };
  
  const handleMinutesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*$/.test(value) && parseInt(value) >= 0 && parseInt(value) <= 59) {
      setCustomMinutes(value.padStart(2, '0'));
    }
  };
  
  const handleSecondsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*$/.test(value) && parseInt(value) >= 0 && parseInt(value) <= 59) {
      setCustomSeconds(value.padStart(2, '0'));
    }
  };
  
  const handleCustomSubmit = () => {
    let timeFrame: TimeFrame = '30s'; 
    
    const hours = parseInt(customHours);
    const minutes = parseInt(customMinutes);
    const seconds = parseInt(customSeconds);
    
    if (hours === 1 && minutes === 0 && seconds === 0) {
      timeFrame = '1h';
    } else if (minutes === 1 && seconds === 0) {
      timeFrame = '1m';
    } else if (minutes === 5 && seconds === 0) {
      timeFrame = '5m';
    } else if (minutes === 15 && seconds === 0) {
      timeFrame = '15m';
    } else if (seconds === 30) {
      timeFrame = '30s';
    } else if (seconds === 15) {
      timeFrame = '15s';
    } else if (seconds === 5) {
      timeFrame = '5s';
    } else {
      
      if (hours >= 1) {
        timeFrame = '1h';
      } else if (minutes >= 15) {
        timeFrame = '15m';
      } else if (minutes >= 5) {
        timeFrame = '5m';
      } else if (minutes >= 1) {
        timeFrame = '1m';
      } else if (seconds >= 30) {
        timeFrame = '30s';
      } else if (seconds >= 15) {
        timeFrame = '15s';
      } else {
        timeFrame = '5s';
      }
    }
    
    onTimeFrameChange(timeFrame);
    onClose();
  };
  
  const formatTimeFrameLabel = (timeFrame: TimeFrame) => {
    switch (timeFrame) {
      case '5s': return '5 секунд';
      case '15s': return '15 секунд';
      case '30s': return '30 секунд';
      case '1m': return '1 минута';
      case '5m': return '5 минут';
      case '15m': return '15 минут';
      case '1h': return '1 час';
      case '1d': return '1 день';
      default: return timeFrame;
    }
  };
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70" onClick={onClose}>
      <div 
        className="relative w-[358px] landscape:w-[320px] xxs:w-[280px] bg-[#171D1F] border border-[#1B2123] rounded-lg shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 landscape:p-2 xxs:p-2 border-b border-[#222B2D]">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 landscape:w-4 landscape:h-4 xxs:w-4 xxs:h-4 text-[#728C94]" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <h2 className="text-white text-lg landscape:text-base xxs:text-base font-medium">Время экспирации</h2>
          </div>
        </div>
        
        
        <div className="flex p-2 landscape:p-1 xxs:p-1 bg-[#171D1F]">
          <button
            className={`flex-1 py-2 landscape:py-1 xxs:py-1 px-4 landscape:px-2 xxs:px-2 rounded-md font-medium transition-colors ${
              selectedTab === 'preset' 
                ? 'bg-[#222B2D] text-white' 
                : 'bg-transparent text-[#728C94] hover:bg-[#1B2123]'
            }`}
            onClick={() => handleTabChange('preset')}
          >
            <div className="flex items-center justify-center">
              <span className="text-sm landscape:text-xs xxs:text-xs">Предустановленные</span>
            </div>
          </button>
          <button
            className={`flex-1 py-2 landscape:py-1 xxs:py-1 px-4 landscape:px-2 xxs:px-2 rounded-md font-medium transition-colors ${
              selectedTab === 'custom' 
                ? 'bg-[#222B2D] text-white' 
                : 'bg-transparent text-[#728C94] hover:bg-[#1B2123]'
            }`}
            onClick={() => handleTabChange('custom')}
          >
            <div className="flex items-center justify-center">
              <span className="text-sm landscape:text-xs xxs:text-xs">Точное время</span>
            </div>
          </button>
        </div>
        
        
        <div className="bg-[#101315] border border-[#1F2628] rounded-xl p-4 landscape:p-2 xxs:p-2 mx-2 landscape:mx-1 xxs:mx-1 my-4 landscape:my-2 xxs:my-2">
          {selectedTab === 'preset' ? (
            <div className="grid grid-cols-3 gap-4 landscape:gap-2 xxs:gap-2">
              {presetTimeframes.map((timeFrame) => (
                <button
                  key={timeFrame}
                  className={`p-3 landscape:p-2 xxs:p-1.5 rounded-lg font-medium text-center text-sm landscape:text-xs xxs:text-xs ${
                    timeFrame === currentTimeFrame 
                      ? 'bg-[#36DE9A] bg-opacity-20 text-[#36DE9A] border border-[#36DE9A] border-opacity-30' 
                      : 'bg-[#2A3437] text-white hover:bg-[#384145]'
                  }`}
                  onClick={() => handlePresetSelect(timeFrame)}
                >
                  {formatTimeFrameLabel(timeFrame)}
                </button>
              ))}
            </div>
          ) : (
            <div className="p-4 landscape:p-2 xxs:p-2">
              <div className="flex justify-between items-center space-x-2 landscape:space-x-1 xxs:space-x-1 mb-6 landscape:mb-3 xxs:mb-3">
                <div className="flex flex-col items-center">
                  <input
                    type="text"
                    className="w-16 landscape:w-12 xxs:w-12 p-2 landscape:p-1 xxs:p-1 bg-[#0C0F10] border border-[#1B2123] rounded-lg text-white text-center text-sm landscape:text-xs xxs:text-xs"
                    value={customHours}
                    onChange={handleHoursChange}
                    maxLength={2}
                  />
                  <span className="text-[#637A80] text-xs landscape:text-[10px] xxs:text-[10px] mt-1 landscape:mt-0.5 xxs:mt-0.5">Часы</span>
                </div>
                <span className="text-white text-xl landscape:text-base xxs:text-base">:</span>
                <div className="flex flex-col items-center">
                  <input
                    type="text"
                    className="w-16 landscape:w-12 xxs:w-12 p-2 landscape:p-1 xxs:p-1 bg-[#0C0F10] border border-[#1B2123] rounded-lg text-white text-center text-sm landscape:text-xs xxs:text-xs"
                    value={customMinutes}
                    onChange={handleMinutesChange}
                    maxLength={2}
                  />
                  <span className="text-[#637A80] text-xs landscape:text-[10px] xxs:text-[10px] mt-1 landscape:mt-0.5 xxs:mt-0.5">Минуты</span>
                </div>
                <span className="text-white text-xl landscape:text-base xxs:text-base">:</span>
                <div className="flex flex-col items-center">
                  <input
                    type="text"
                    className="w-16 landscape:w-12 xxs:w-12 p-2 landscape:p-1 xxs:p-1 bg-[#0C0F10] border border-[#1B2123] rounded-lg text-white text-center text-sm landscape:text-xs xxs:text-xs"
                    value={customSeconds}
                    onChange={handleSecondsChange}
                    maxLength={2}
                  />
                  <span className="text-[#637A80] text-xs landscape:text-[10px] xxs:text-[10px] mt-1 landscape:mt-0.5 xxs:mt-0.5">Секунды</span>
                </div>
              </div>
              
              <div className="mt-4 landscape:mt-2 xxs:mt-2 grid grid-cols-3 gap-2 landscape:gap-1 xxs:gap-1">
                <button
                  className="p-2 bg-[#2A3437] text-white rounded-lg hover:bg-[#384145]"
                  onClick={() => {
                    setCustomHours('00');
                    setCustomMinutes('00');
                    setCustomSeconds('05');
                  }}
                >
                  5 сек
                </button>
                <button
                  className="p-2 bg-[#2A3437] text-white rounded-lg hover:bg-[#384145]"
                  onClick={() => {
                    setCustomHours('00');
                    setCustomMinutes('00');
                    setCustomSeconds('15');
                  }}
                >
                  15 сек
                </button>
                <button
                  className="p-2 bg-[#2A3437] text-white rounded-lg hover:bg-[#384145]"
                  onClick={() => {
                    setCustomHours('00');
                    setCustomMinutes('00');
                    setCustomSeconds('30');
                  }}
                >
                  30 сек
                </button>
                <button
                  className="p-2 bg-[#2A3437] text-white rounded-lg hover:bg-[#384145]"
                  onClick={() => {
                    setCustomHours('00');
                    setCustomMinutes('01');
                    setCustomSeconds('00');
                  }}
                >
                  1 мин
                </button>
                <button
                  className="p-2 bg-[#2A3437] text-white rounded-lg hover:bg-[#384145]"
                  onClick={() => {
                    setCustomHours('00');
                    setCustomMinutes('05');
                    setCustomSeconds('00');
                  }}
                >
                  5 мин
                </button>
                <button
                  className="p-2 bg-[#2A3437] text-white rounded-lg hover:bg-[#384145]"
                  onClick={() => {
                    setCustomHours('00');
                    setCustomMinutes('15');
                    setCustomSeconds('00');
                  }}
                >
                  15 мин
                </button>
                <button
                  className="p-2 bg-[#2A3437] text-white rounded-lg hover:bg-[#384145]"
                  onClick={() => {
                    setCustomHours('01');
                    setCustomMinutes('00');
                    setCustomSeconds('00');
                  }}
                >
                  1 час
                </button>
                <button
                  className="p-2 bg-[#2A3437] text-white rounded-lg hover:bg-[#384145]"
                  onClick={() => {
                    setCustomHours('00');
                    setCustomMinutes('00');
                    setCustomSeconds('00');
                  }}
                >
                  Сбросить
                </button>
              </div>
            </div>
          )}
        </div>
        
        
        <div className="flex justify-between p-4">
          <button 
            onClick={onClose}
            className="w-[48%] py-2 text-white bg-[#222B2D] hover:bg-[#2A3437] rounded-md"
          >
            Отмена
          </button>
          <button 
            onClick={selectedTab === 'preset' ? onClose : handleCustomSubmit}
            className="w-[48%] py-2 text-white bg-[#36DE9A]/20 hover:bg-[#36DE9A]/30 border border-[#36DE9A]/50 rounded-md"
          >
            Применить
          </button>
        </div>
      </div>
    </div>
  );
}