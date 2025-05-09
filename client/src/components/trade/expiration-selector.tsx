import { useState, useRef, useEffect } from 'react';
import { Timer, ArrowRight, MoveHorizontal, Clock3, Cog } from 'lucide-react';
import { TimeFrame } from '@/lib/types';
import { useScreenBreakpoints } from '@/hooks/use-mobile';

interface ExpirationSelectorProps {
  currentTimeFrame: TimeFrame;
  onTimeFrameChange: (timeFrame: TimeFrame) => void;
  autoScroll?: boolean;
  onAutoScrollChange?: (enabled: boolean) => void;
}

type ExpirationOption = {
  value: TimeFrame;
  label: string;
  shortLabel?: string; // Короткая метка для маленьких устройств
  group: 'seconds' | 'minutes' | 'hours' | 'days';
};

export default function ExpirationSelector({
  currentTimeFrame,
  onTimeFrameChange,
  autoScroll = true,
  onAutoScrollChange
}: ExpirationSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAutoScroll, setIsAutoScroll] = useState(autoScroll);
  const menuRef = useRef<HTMLDivElement>(null);

  
  const expirationOptions: ExpirationOption[] = [
    { value: '5s', label: '5 сек', shortLabel: '5с', group: 'seconds' },
    { value: '15s', label: '15 сек', shortLabel: '15с', group: 'seconds' },
    { value: '30s', label: '30 сек', shortLabel: '30с', group: 'seconds' },
    { value: '1m', label: '1 мин', shortLabel: '1м', group: 'minutes' },
    { value: '3m', label: '3 мин', shortLabel: '3м', group: 'minutes' },
    { value: '5m', label: '5 мин', shortLabel: '5м', group: 'minutes' },
    { value: '10m', label: '10 мин', shortLabel: '10м', group: 'minutes' },
    { value: '15m', label: '15 мин', shortLabel: '15м', group: 'minutes' },
    { value: '30m', label: '30 мин', shortLabel: '30м', group: 'minutes' },
    { value: '1h', label: '1 час', shortLabel: '1ч', group: 'hours' },
    { value: '3h', label: '3 часа', shortLabel: '3ч', group: 'hours' },
    { value: '6h', label: '6 часов', shortLabel: '6ч', group: 'hours' },
    { value: '12h', label: '12 часов', shortLabel: '12ч', group: 'hours' },
    { value: '1d', label: '1 день', shortLabel: '1д', group: 'days' },
  ];

  const { isSmallPhone, orientation, windowWidth } = useScreenBreakpoints();
  
  const getCurrentExpirationLabel = (useShort: boolean = false): string => {
    const option = expirationOptions.find(option => option.value === currentTimeFrame);
    if (!option) return useShort ? '30с' : '30 сек';
    return useShort && option.shortLabel ? option.shortLabel : option.label;
  };

  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  useEffect(() => {
    if (onAutoScrollChange) {
      onAutoScrollChange(isAutoScroll);
    }
  }, [isAutoScroll, onAutoScrollChange]);

  
  const groupedOptions = expirationOptions.reduce<{[key: string]: ExpirationOption[]}>((groups, option) => {
    const groupName = option.group;
    if (!groups[groupName]) {
      groups[groupName] = [];
    }
    groups[groupName].push(option);
    return groups;
  }, {});

  
  const handleExpirationSelect = (timeFrame: TimeFrame) => {
    onTimeFrameChange(timeFrame);
    setIsOpen(false);
  };

  
  const groupTitles: {[key: string]: string} = {
    seconds: 'Секунды',
    minutes: 'Минуты',
    hours: 'Часы',
    days: 'Дни',
  };

  // Функция для переключения автопрокрутки
  const toggleAutoScroll = () => {
    setIsAutoScroll(!isAutoScroll);
  };

  return (
    <div className="relative" ref={menuRef}>
      <div className="flex items-center space-x-2">
        {/* Кнопка объединенного селектора с иконкой таймера */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center justify-center ${
            isSmallPhone ? 'px-1.5 py-1' : 'px-2 py-1.5'
          } bg-[#121619] hover:bg-[#1A2023] rounded-md border border-[#252F33] transition-all hover:border-[#FF5C5C]/30`}
          title="Настройки таймера"
        >
          <Clock3 className={`${isSmallPhone ? 'w-2.5 h-2.5' : 'w-3 h-3'} md:w-4 md:h-4 xxs:w-2.5 xxs:h-2.5 text-[#FFD166]`} />
        </button>
      </div>

      
      {isOpen && (
        <div 
          className={`absolute right-0 mt-1 ${
            isSmallPhone ? 'w-56' : 'w-64'
          } bg-[#121619] border border-[#252F33] rounded-md shadow-lg z-20 ${
            orientation === 'landscape' && windowWidth < 640 ? 'max-h-[250px] overflow-y-auto' : ''
          }`}
        >
          {/* Заголовок модального окна */}
          <div className={`border-b border-[#252F33] ${isSmallPhone ? 'p-1.5' : 'p-2'}`}>
            <h3 className={`${isSmallPhone ? 'text-xs' : 'text-sm'} font-medium text-white flex items-center justify-between`}>
              <span className="flex items-center gap-1">
                <Clock3 className={`${isSmallPhone ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-[#FFD166]`} />
                Настройки таймера
              </span>
              <span className={`${isSmallPhone ? 'text-[10px]' : 'text-xs'} text-gray-400`}>
                {getCurrentExpirationLabel(isSmallPhone)}
              </span>
            </h3>
          </div>

          {/* Настройка автосмещения графика */}
          <div className={`${isSmallPhone ? 'p-1.5' : 'p-2'} border-b border-[#252F33]`}>
            <div className="flex items-center justify-between mb-1">
              <span className={`${isSmallPhone ? 'text-[10px]' : 'text-xs'} text-gray-300 flex items-center gap-1`}>
                <MoveHorizontal className={`${isSmallPhone ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-gray-400`} />
                Автосмещение графика
              </span>
              <button 
                onClick={toggleAutoScroll} 
                className={`relative inline-flex ${isSmallPhone ? 'h-3.5 w-7' : 'h-4 w-8'} cursor-pointer rounded-full transition-colors ${
                  isAutoScroll ? "bg-[#36DE9A]" : "bg-[#252F33]"
                }`}
              >
                <span 
                  className={`inline-block ${isSmallPhone ? 'h-2.5 w-2.5' : 'h-3 w-3'} transform rounded-full bg-white transition-transform mt-0.5 ${
                    isAutoScroll ? `translate-x-${isSmallPhone ? '3.5' : '4'} ml-0.5` : 'translate-x-1'
                  }`} 
                />
              </button>
            </div>
            <p className={`${isSmallPhone ? 'text-[8px]' : 'text-[10px]'} text-gray-400`}>
              {isAutoScroll 
                ? "График автоматически смещается при появлении новых свечей" 
                : "График зафиксирован и не смещается автоматически"}
            </p>
          </div>

          {/* Выбор экспирации */}
          <div className={`${isSmallPhone ? 'p-0.5' : 'p-1'}`}>
            <div className={`${isSmallPhone ? 'px-1.5 py-0.5' : 'px-2 py-1'} ${isSmallPhone ? 'text-[10px]' : 'text-xs'} font-medium text-white flex items-center gap-1`}>
              <Timer className={`${isSmallPhone ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-[#FF5C5C]`} />
              Время экспирации
            </div>
            {Object.entries(groupedOptions).map(([groupName, options]) => (
              <div key={groupName} className={`${isSmallPhone ? 'mb-0.5' : 'mb-1'}`}>
                <div className={`${isSmallPhone ? 'px-1.5 py-0.5' : 'px-2 py-1'} ${isSmallPhone ? 'text-[10px]' : 'text-xs'} text-gray-400 font-medium`}>
                  {groupTitles[groupName]}
                </div>
                <div className={`grid grid-cols-3 ${isSmallPhone ? 'gap-1 p-0.5' : 'gap-1.5 p-1'}`}>
                  {options.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleExpirationSelect(option.value)}
                      className={`${
                        isSmallPhone ? 'px-1 py-1 text-[10px]' : 'px-2 py-1.5 text-xs'
                      } rounded-md transition-colors flex items-center justify-center ${
                        currentTimeFrame === option.value
                          ? 'bg-[#36DE9A] text-black font-medium shadow-md shadow-[#36DE9A]/20'
                          : 'bg-[#1A2023] hover:bg-[#252F33] text-gray-200'
                      }`}
                    >
                      {isSmallPhone && option.shortLabel ? option.shortLabel : option.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}