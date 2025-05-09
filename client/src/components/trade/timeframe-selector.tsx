import { useState, useRef, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { ChartTimeframe } from '@/lib/types';
import { useScreenBreakpoints } from '@/hooks/use-mobile';

interface TimeframeSelectorProps {
  currentTimeframe: ChartTimeframe;
  onTimeframeChange: (timeframe: ChartTimeframe) => void;
}

type TimeframeOption = {
  value: ChartTimeframe;
  label: string;
  shortLabel?: string; // Короткая метка для очень маленьких экранов
  group: 'seconds' | 'minutes' | 'hours' | 'days';
};

export default function TimeframeSelector({
  currentTimeframe,
  onTimeframeChange
}: TimeframeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { isSmallPhone, orientation, windowWidth } = useScreenBreakpoints();
  
  const timeframeOptions: TimeframeOption[] = [
    // Добавляем новые таймфреймы секунд
    { value: '5s', label: '5 сек', shortLabel: '5с', group: 'seconds' },
    { value: '15s', label: '15 сек', shortLabel: '15с', group: 'seconds' },
    { value: '30s', label: '30 сек', shortLabel: '30с', group: 'seconds' },
    // Минуты
    { value: '1m', label: '1 мин', shortLabel: '1м', group: 'minutes' },
    { value: '3m', label: '3 мин', shortLabel: '3м', group: 'minutes' },
    { value: '5m', label: '5 мин', shortLabel: '5м', group: 'minutes' },
    { value: '10m', label: '10 мин', shortLabel: '10м', group: 'minutes' },
    // Возвращаем 15 мин по запросу пользователя
    { value: '15m', label: '15 мин', shortLabel: '15м', group: 'minutes' },
    { value: '30m', label: '30 мин', shortLabel: '30м', group: 'minutes' },
    // Часы и дни
    { value: '1h', label: '1 час', shortLabel: '1ч', group: 'hours' },
    { value: '3h', label: '3 часа', shortLabel: '3ч', group: 'hours' },
    { value: '6h', label: '6 часов', shortLabel: '6ч', group: 'hours' },
    { value: '12h', label: '12 часов', shortLabel: '12ч', group: 'hours' },
    { value: '1d', label: '1 день', shortLabel: '1д', group: 'days' },
  ];

  
  const getCurrentTimeframeLabel = (useShort: boolean = false): string => {
    const option = timeframeOptions.find(option => option.value === currentTimeframe);
    if (!option) return useShort ? '1м' : '1 мин';
    return useShort && option.shortLabel ? option.shortLabel : option.label;
  };

  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  
  const groupedOptions = timeframeOptions.reduce<{[key: string]: TimeframeOption[]}>((groups, option) => {
    const groupName = option.group;
    if (!groups[groupName]) {
      groups[groupName] = [];
    }
    groups[groupName].push(option);
    return groups;
  }, {});

  
  const handleTimeframeSelect = (timeframe: ChartTimeframe) => {
    onTimeframeChange(timeframe);
    setIsOpen(false);
  };

  
  const groupTitles: {[key: string]: string} = {
    seconds: 'Секунды',
    minutes: 'Минуты',
    hours: 'Часы',
    days: 'Дни',
  };

  return (
    <div className="relative">
      
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-center space-x-1 ${
          isSmallPhone ? 'px-1.5 py-1' : 'px-2 py-1.5'
        } bg-[#1A2023] hover:bg-[#252F33] rounded-md border border-[#36DE9A]/50 transition-all shadow-md`}
        title="Временной интервал свечей"
      >
        <Clock className={`${isSmallPhone ? 'w-2.5 h-2.5' : 'w-3 h-3'} md:w-4 md:h-4 xxs:w-2.5 xxs:h-2.5 text-[#36DE9A]`} />
        <span className={`${isSmallPhone ? 'text-[10px]' : 'text-xs'} md:text-sm xxs:text-xs font-medium`}>
          {getCurrentTimeframeLabel(isSmallPhone)}
        </span>
      </button>

      
      {isOpen && (
        <div 
          ref={dropdownRef} 
          className={`absolute right-0 mt-1 ${
            isSmallPhone ? 'w-40' : 'w-48'
          } bg-[#121619] border border-[#252F33] rounded-md shadow-lg z-20 ${
            orientation === 'landscape' && windowWidth < 640 ? 'max-h-[200px] overflow-y-auto' : ''
          }`}
        >
          <div className={`${isSmallPhone ? 'p-0.5' : 'p-1'}`}>
            {Object.entries(groupedOptions).map(([groupName, options]) => (
              <div key={groupName} className={`${isSmallPhone ? 'mb-0.5' : 'mb-1'}`}>
                <div className={`${isSmallPhone ? 'px-1.5 py-0.5' : 'px-2 py-1'} text-xs text-gray-400 font-medium`}>
                  {groupTitles[groupName]}
                </div>
                <div className={`grid grid-cols-3 ${isSmallPhone ? 'gap-1 p-0.5' : 'gap-1.5 p-1'}`}>
                  {options.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleTimeframeSelect(option.value)}
                      className={`${
                        isSmallPhone ? 'px-1 py-1 text-[10px]' : 'px-2 py-1.5 text-xs'
                      } rounded-md transition-colors flex items-center justify-center ${
                        currentTimeframe === option.value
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