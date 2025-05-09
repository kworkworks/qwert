import React, { useState, useEffect, useRef } from 'react';
import { useTradeStore } from '@/store/trade-store';
import { 
  BarChart3, ChevronDown, Star, Settings, BarChartHorizontal, Activity, 
  LineChart, Gauge, TrendingUp, Sigma, Waves, PenTool, Sliders, 
  ArrowUpDown, BellRing, Percent, Move, Infinity, Calculator, CandlestickChart
} from 'lucide-react';
import TradingOptions from './trading-options';
import { ChartTimeframe, Asset, TimeFrame } from '@/lib/types';
import TVChart from './tv-chart'; // Заменили LightweightChart на DXChart
import IndicatorSettingsModal from './indicator-settings-modal';
import TimeframeSelector from './timeframe-selector';
import ExpirationSelector from './expiration-selector';
import { useScreenBreakpoints } from '@/hooks/use-mobile';

export interface CustomChartContainerProps {
  selectedTimeFrame?: ChartTimeframe;
  onTimeFrameChange?: (timeframe: ChartTimeframe) => void;
  // Параметр isDemoMode удален
}

export default function ChartContainer({ selectedTimeFrame, onTimeFrameChange }: CustomChartContainerProps) {
  const { 
    selectedAsset, 
    activeTimeframe, 
    setTimeframe, 
    chartData, 
    assets, 
    selectAsset, 
    favoriteAssets, 
    toggleFavoriteAsset,
    pendingOrderTimeframe,
    setPendingOrderTimeframe
  } = useTradeStore();
  
  
  const [isAssetsOpen, setIsAssetsOpen] = useState(false);
  const [isChartTypeOpen, setIsChartTypeOpen] = useState(false);
  const [isIndicatorsOpen, setIsIndicatorsOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [selectedIndicatorForSettings, setSelectedIndicatorForSettings] = useState<string>("");
  const [chartType, setChartType] = useState<'candles' | 'bars' | 'line' | 'area' | 'heiken-ashi'>(() => {
    const savedChartType = localStorage.getItem('chart_type');
    return (savedChartType as 'candles' | 'bars' | 'line' | 'area' | 'heiken-ashi') || 'candles';
  });
  const [activeIndicators, setActiveIndicators] = useState<string[]>([]);
  const [autoScroll, setAutoScroll] = useState<boolean>(() => {
    const savedAutoScroll = localStorage.getItem('chart_autoScroll');
    return savedAutoScroll ? JSON.parse(savedAutoScroll) : true;
  });

  const [indicatorSettings, setIndicatorSettings] = useState<{
    [key: string]: {
      color: string;
      thickness: number;
      opacity: number;
      period?: number;
      source?: string;
      upperBand?: number;
      lowerBand?: number;
      deviation?: number;
    }
  }>({
    'SMA': { color: '#FFD166', thickness: 2, opacity: 1, period: 14 },
    'EMA': { color: '#36DE9A', thickness: 2, opacity: 1, period: 9 },
    'MACD': { color: '#5D87FF', thickness: 2, opacity: 1 },
    'RSI': { color: '#EF476F', thickness: 2, opacity: 1, period: 14 },
    'Bollinger Bands': { color: '#9B5DE5', thickness: 2, opacity: 1, period: 20, deviation: 2 },
    'Stochastic': { color: '#00B4D8', thickness: 2, opacity: 1, period: 14 },
    'ATR': { color: '#E9C46A', thickness: 2, opacity: 1, period: 14 }
  });
  
  
  const assetsDropdownRef = useRef<HTMLDivElement>(null);
  const chartTypeDropdownRef = useRef<HTMLDivElement>(null);
  const indicatorsDropdownRef = useRef<HTMLDivElement>(null);
  
  
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem('tradeIndicatorSettings');
      if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings);
        if (parsedSettings.activeIndicators) {
          setActiveIndicators(parsedSettings.activeIndicators);
        }
        if (parsedSettings.indicatorSettings) {
          setIndicatorSettings(parsedSettings.indicatorSettings);
        }
      }
    } catch (error) {
      console.error('Ошибка при загрузке настроек индикаторов:', error);
      
      setActiveIndicators([]);
      setIndicatorSettings({
        'SMA': { color: '#FFD166', thickness: 2, opacity: 1, period: 14 },
        'EMA': { color: '#36DE9A', thickness: 2, opacity: 1, period: 9 }
      });
    }
  }, []);
  

  
  
  // Отображаем все доступные активы: форекс-пары и криптовалюты
  const otcAssets: Asset[] = assets.filter(asset => 
    // Форекс пары должны содержать '/'
    (asset.symbol.includes('/') && !asset.symbol.includes('CRYPTO')) || 
    // Криптовалюты определяем по типу или категории
    asset.type === 'crypto' || asset.category === 'cryptocurrency'
  );
  
  
  const handleChartTypeChange = (type: 'candles' | 'bars' | 'line' | 'area' | 'heiken-ashi') => {
    setChartType(type);
    localStorage.setItem('chart_type', type);
    setIsChartTypeOpen(false);
  };
  
  
  const handleAssetSelect = (asset: Asset) => {
    selectAsset(asset);
    setIsAssetsOpen(false);
  };
  
  
  const showIndicatorSettings = (indicator: string) => {
    
    if (activeIndicators.includes(indicator)) {
      setSelectedIndicatorForSettings(indicator);
      setIsSettingsModalOpen(true);
      return;
    }
    
    
    if (!indicatorSettings[indicator]) {
      setIndicatorSettings(prevSettings => ({
        ...prevSettings,
        [indicator]: getDefaultIndicatorSettings(indicator)
      }));
    }
    
    
    setSelectedIndicatorForSettings(indicator);
    setIsSettingsModalOpen(true);
  };
  
  
  const addIndicatorAfterSettings = (indicator: string, settings: any) => {
    try {
      console.log('Применение настроек индикатора:', indicator, settings);
      
      
      if (!indicator || !settings) {
        console.error('Некорректные данные индикатора или настроек');
        return;
      }
      
      
      setIndicatorSettings(prevSettings => {
        const updatedSettings = {
          ...prevSettings,
          [indicator]: {
            color: settings.color || '#36DE9A',
            thickness: typeof settings.thickness === 'number' ? settings.thickness : 2,
            opacity: typeof settings.opacity === 'number' ? settings.opacity : 1,
            period: typeof settings.period === 'number' ? settings.period : 
                    indicator === 'SMA' ? 20 :
                    indicator === 'EMA' ? 9 : 14,
            source: settings.source || 'close',
            deviation: settings.deviation,
            upperBand: settings.upperBand,
            lowerBand: settings.lowerBand
          }
        };
        console.log('Обновленные настройки индикаторов:', updatedSettings);
        return updatedSettings;
      });
      
      
      if (!activeIndicators.includes(indicator)) {
        console.log('Добавление нового индикатора в активные:', indicator);
        setActiveIndicators(prev => [...prev, indicator]);
      } else {
        console.log('Индикатор уже активен, обновляем настройки:', indicator);
      }
      
      
      setIsSettingsModalOpen(false);
      setSelectedIndicatorForSettings("");
      
      
      setTimeout(() => {
        saveIndicatorSettings();
      }, 100); 
    } catch (error) {
      console.error('Ошибка при добавлении индикатора:', error);
      
      setIsSettingsModalOpen(false);
      setSelectedIndicatorForSettings("");
    }
  };
  
  
  const removeIndicator = (indicator: string) => {
    setActiveIndicators(prev => prev.filter(item => item !== indicator));
    
    
    saveIndicatorSettings();
  };
  
  
  const saveIndicatorSettings = () => {
    try {
      
      const validActiveIndicators = Array.isArray(activeIndicators) ? activeIndicators : [];
      const validIndicatorSettings = typeof indicatorSettings === 'object' ? indicatorSettings : {};
      
      const settingsToSave = {
        activeIndicators: validActiveIndicators,
        indicatorSettings: validIndicatorSettings
      };
      
      const settingsStr = JSON.stringify(settingsToSave);
      
      
      JSON.parse(settingsStr);
      
      localStorage.setItem('tradeIndicatorSettings', settingsStr);
      console.log('Настройки индикаторов успешно сохранены');
    } catch (error) {
      console.error('Ошибка при сохранении настроек индикаторов:', error);
      
      
      try {
        localStorage.removeItem('tradeIndicatorSettings');
      } catch (clearError) {
        console.error('Не удалось очистить настройки индикаторов:', clearError);
      }
    }
  };

  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      
      if (isAssetsOpen && 
          assetsDropdownRef.current && 
          !assetsDropdownRef.current.contains(event.target as Node)) {
        setIsAssetsOpen(false);
      }
      
      
      if (isChartTypeOpen && 
          chartTypeDropdownRef.current && 
          !chartTypeDropdownRef.current.contains(event.target as Node)) {
        setIsChartTypeOpen(false);
      }
      
      
      if (isIndicatorsOpen && 
          indicatorsDropdownRef.current && 
          !indicatorsDropdownRef.current.contains(event.target as Node)) {
        setIsIndicatorsOpen(false);
      }
    };
    
    
    document.addEventListener('mousedown', handleClickOutside);
    
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isAssetsOpen, isChartTypeOpen, isIndicatorsOpen]);
  
  const { isSmallPhone, orientation, windowWidth } = useScreenBreakpoints();
  
  return (
    <div className="col-span-12 bg-[#172124] rounded-none overflow-hidden h-full w-full flex flex-col">
      
      <div className={`py-1 ${isSmallPhone ? 'py-0' : ''} landscape:py-0.25 xxs:py-0.25 iphone6:py-0 md:py-1 px-2 md:px-3 border-b border-[#252F33] flex justify-between items-center bg-[#080A0B] flex-wrap ${orientation === 'landscape' && windowWidth < 640 ? 'gap-1' : ''}`}>
        
        <div className="relative">
          <button 
            onClick={() => setIsAssetsOpen(!isAssetsOpen)}
            className={`flex items-center space-x-1 bg-[#121619] hover:bg-[#1A2023] px-2 ${isSmallPhone ? 'py-0.5' : 'py-1'} rounded-md`}
          >
            <span className="font-medium text-xs md:text-sm xxs:text-[10px] whitespace-nowrap">{selectedAsset?.symbol}</span>
            <ChevronDown className={`${isSmallPhone ? 'w-2 h-2' : 'w-3 h-3'} md:w-4 md:h-4 xxs:w-2.5 xxs:h-2.5`} />
          </button>
          
          
          {isAssetsOpen && (
            <div 
              ref={assetsDropdownRef} 
              className={`absolute top-full left-0 mt-1 bg-[#0F1214] border border-[#252F33] rounded-lg shadow-lg z-30 overflow-y-auto custom-scrollbar ${
                isSmallPhone ? 'max-h-[200px] w-[180px]' : 'max-h-[300px] w-max'
              } ${orientation === 'landscape' && windowWidth < 640 ? 'max-h-[150px]' : ''}`}
            >
              {otcAssets.map((asset) => (
                <div 
                  key={asset.id}
                  className={`flex items-center justify-between ${isSmallPhone ? 'px-2 py-1.5' : 'px-3 py-2'} w-full hover:bg-[#1A2023] border-b border-[#252F33] last:border-b-0 ${
                    selectedAsset?.id === asset.id ? 'bg-[#1A2023]' : ''
                  }`}
                >
                  <div className="flex items-center space-x-1">
                    
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavoriteAsset(asset.id);
                      }}
                      className={`${isSmallPhone ? 'p-0.25' : 'p-0.5'} focus:outline-none`}
                    >
                      <Star 
                        className={`${isSmallPhone ? 'w-3 h-3' : 'w-3.5 h-3.5'} ${favoriteAssets.includes(asset.id) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-400'}`} 
                      />
                    </button>
                    
                    
                    <button 
                      onClick={() => handleAssetSelect(asset)}
                      className={`${isSmallPhone ? 'text-[10px]' : 'text-xs'} font-medium whitespace-nowrap ml-1 focus:outline-none`}
                    >
                      {asset.symbol}
                    </button>
                  </div>
                  
                  
                  <div className="flex items-center">
                    <span className={`${isSmallPhone ? 'text-[10px]' : 'text-xs'} font-medium ${
                      (asset.priceChange ?? 0) >= 0 ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'
                    }`}>
                      {asset.currentPrice.toFixed(4)}
                    </span>
                    
                    
                    <div className={`ml-1.5 ${isSmallPhone ? 'w-1 h-1' : 'w-1.5 h-1.5'} rounded-full ${
                      (asset.priceChange ?? 0) >= 0 ? 'bg-[#36DE9A]' : 'bg-[#FF5C5C]'
                    }`}></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        
        <div className="flex-1"></div>

        {/* Контейнер для селекторов таймфрейма и опций графика */}
        <div className="flex items-center justify-end gap-2 bg-[#121619] px-3 py-1.5 rounded-lg shadow-md border border-[#36DE9A]/30">
          {/* Селектор таймфрейма для графика */}
          <TimeframeSelector 
            currentTimeframe={activeTimeframe}
            onTimeframeChange={(timeframe) => setTimeframe(timeframe)}
          />
          
          {/* Разделитель между селекторами */}
          <div className="h-5 w-px bg-[#252F33]/50"></div>
          
          {/* Селектор времени экспирации для сделок */}
          <ExpirationSelector 
            currentTimeFrame={pendingOrderTimeframe}
            onTimeFrameChange={(timeFrame) => setPendingOrderTimeframe(timeFrame)}
            autoScroll={autoScroll}
            onAutoScrollChange={(enabled) => {
              setAutoScroll(enabled);
              localStorage.setItem('chart_autoScroll', JSON.stringify(enabled));
            }}
          />
          
          
          <div className="relative">
            <button 
              onClick={() => setIsIndicatorsOpen(!isIndicatorsOpen)}
              className="flex items-center justify-center px-1.5 py-1 bg-[#121619] hover:bg-[#1A2023] rounded-md"
              title="Индикаторы"
            >
              <Activity className="w-3 h-3 md:w-4 md:h-4 xxs:w-2.5 xxs:h-2.5" />
              {activeIndicators.length > 0 && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#36DE9A] rounded-full flex items-center justify-center">
                  <span className="text-[8px] text-black font-bold">{activeIndicators.length}</span>
                </div>
              )}
            </button>
            
            
            {isIndicatorsOpen && (
              <div 
                ref={indicatorsDropdownRef} 
                className="absolute top-full right-0 mt-1 bg-[#0F1214] border border-[#252F33] rounded-lg shadow-lg z-30 w-[280px] md:w-[350px]"
              >
                <div className="p-2 border-b border-[#252F33] flex justify-between items-center">
                  <h3 className="text-white text-xs font-semibold">Технические индикаторы</h3>
                  {activeIndicators.length > 0 && (
                    <button 
                      onClick={() => {
                        setActiveIndicators([]);
                        saveIndicatorSettings();
                      }} 
                      className="text-[10px] text-gray-400 hover:text-white px-1.5 py-0.5 bg-[#1A2023] rounded"
                    >
                      Очистить все
                    </button>
                  )}
                </div>
                
                <div className="max-h-[320px] overflow-y-auto custom-scrollbar px-2">
                  
                  <div className="mt-2 mb-1">
                    <div className="flex items-center mb-1.5">
                      <TrendingUp className="text-[#36DE9A] w-3 h-3 mr-1" />
                      <span className="text-[11px] text-gray-300 font-medium">Тренд</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {['SMA', 'EMA', 'VWMA', 'DEMA', 'TEMA', 'Hull MA', 'Ichimoku', 'Parabolic SAR', 'Zig Zag'].map(indicator => (
                        <div key={indicator} className="flex">
                          <button 
                            onClick={() => showIndicatorSettings(indicator)}
                            className={`flex items-center justify-between text-[10px] px-2 py-1.5 rounded-l flex-1 ${
                              activeIndicators.includes(indicator) 
                                ? 'bg-[#36DE9A] bg-opacity-10 text-[#36DE9A]' 
                                : 'bg-[#1A2023] text-white hover:bg-[#252F33]'
                            }`}
                          >
                            <span>{indicator}</span>
                            {activeIndicators.includes(indicator) && (
                              <div className="w-1.5 h-1.5 rounded-full bg-[#36DE9A]"></div>
                            )}
                          </button>
                          
                          
                          {activeIndicators.includes(indicator) && (
                            <button
                              onClick={() => showIndicatorSettings(indicator)}
                              className="bg-[#1A2023] hover:bg-[#252F33] text-gray-400 hover:text-white rounded-r py-1.5 px-1.5"
                            >
                              <Settings className="w-2 h-2" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  
                  <div className="mt-3 mb-1">
                    <div className="flex items-center mb-1.5">
                      <Waves className="text-[#5D87FF] w-3 h-3 mr-1" />
                      <span className="text-[11px] text-gray-300 font-medium">Осцилляторы</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {['RSI', 'Stochastic', 'CCI', 'Williams %R', 'Momentum', 'MACD', 'Awesome', 'OBV', 'MFI', 'Aroon', 'ADX', 'CMF'].map(indicator => (
                        <button 
                          key={indicator}
                          onClick={() => showIndicatorSettings(indicator)}
                          className={`flex items-center justify-between text-[10px] px-2 py-1.5 rounded ${
                            activeIndicators.includes(indicator) 
                              ? 'bg-[#5D87FF] bg-opacity-10 text-[#5D87FF]' 
                              : 'bg-[#1A2023] text-white hover:bg-[#252F33]'
                          }`}
                        >
                          <span>{indicator}</span>
                          {activeIndicators.includes(indicator) && (
                            <div className="w-1.5 h-1.5 rounded-full bg-[#5D87FF]"></div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  
                  <div className="mt-3 mb-1">
                    <div className="flex items-center mb-1.5">
                      <Gauge className="text-[#FFD166] w-3 h-3 mr-1" />
                      <span className="text-[11px] text-gray-300 font-medium">Волатильность</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {['Bollinger Bands', 'ATR', 'Keltner Channel', 'Donchian Channel', 'Standard Deviation', 'Volatility Index', 'Volatility Stop'].map(indicator => (
                        <button 
                          key={indicator}
                          onClick={() => showIndicatorSettings(indicator)}
                          className={`flex items-center justify-between text-[10px] px-2 py-1.5 rounded ${
                            activeIndicators.includes(indicator) 
                              ? 'bg-[#FFD166] bg-opacity-10 text-[#FFD166]' 
                              : 'bg-[#1A2023] text-white hover:bg-[#252F33]'
                          }`}
                        >
                          <span>{indicator}</span>
                          {activeIndicators.includes(indicator) && (
                            <div className="w-1.5 h-1.5 rounded-full bg-[#FFD166]"></div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  
                  <div className="mt-3 mb-1">
                    <div className="flex items-center mb-1.5">
                      <ArrowUpDown className="text-[#EF476F] w-3 h-3 mr-1" />
                      <span className="text-[11px] text-gray-300 font-medium">Уровни и паттерны</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {['Fibonacci', 'Pivot Points', 'Support/Resistance', 'Price Channel', 'Gann Fan', 'Andrews Pitchfork', 'Gartley Pattern', 'Harmonic Pattern'].map(indicator => (
                        <button 
                          key={indicator}
                          onClick={() => showIndicatorSettings(indicator)}
                          className={`flex items-center justify-between text-[10px] px-2 py-1.5 rounded ${
                            activeIndicators.includes(indicator) 
                              ? 'bg-[#EF476F] bg-opacity-10 text-[#EF476F]' 
                              : 'bg-[#1A2023] text-white hover:bg-[#252F33]'
                          }`}
                        >
                          <span>{indicator}</span>
                          {activeIndicators.includes(indicator) && (
                            <div className="w-1.5 h-1.5 rounded-full bg-[#EF476F]"></div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  
                  <div className="mt-3 mb-3">
                    <div className="flex items-center mb-1.5">
                      <BarChartHorizontal className="text-[#9B5DE5] w-3 h-3 mr-1" />
                      <span className="text-[11px] text-gray-300 font-medium">Объем</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {['Volume', 'Volume Profile', 'Volume Oscillator', 'Money Flow', 'VP + Price', 'Accumulation/Distribution', 'Chaikin Money Flow'].map(indicator => (
                        <button 
                          key={indicator}
                          onClick={() => showIndicatorSettings(indicator)}
                          className={`flex items-center justify-between text-[10px] px-2 py-1.5 rounded ${
                            activeIndicators.includes(indicator) 
                              ? 'bg-[#9B5DE5] bg-opacity-10 text-[#9B5DE5]' 
                              : 'bg-[#1A2023] text-white hover:bg-[#252F33]'
                          }`}
                        >
                          <span>{indicator}</span>
                          {activeIndicators.includes(indicator) && (
                            <div className="w-1.5 h-1.5 rounded-full bg-[#9B5DE5]"></div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          
          <div className="relative">
            <button 
              onClick={() => setIsChartTypeOpen(!isChartTypeOpen)}
              className="flex items-center justify-center px-1.5 py-1 bg-[#121619] hover:bg-[#1A2023] rounded-md"
              title="Тип графика"
            >
              {chartType === 'candles' && <CandlestickChart className="w-3 h-3 md:w-4 md:h-4 xxs:w-2.5 xxs:h-2.5" />}
              {chartType === 'bars' && <BarChart3 className="w-3 h-3 md:w-4 md:h-4 xxs:w-2.5 xxs:h-2.5" />}
              {chartType === 'line' && <LineChart className="w-3 h-3 md:w-4 md:h-4 xxs:w-2.5 xxs:h-2.5" />}
              {chartType === 'area' && <Sigma className="w-3 h-3 md:w-4 md:h-4 xxs:w-2.5 xxs:h-2.5" />}
              {chartType === 'heiken-ashi' && <Sliders className="w-3 h-3 md:w-4 md:h-4 xxs:w-2.5 xxs:h-2.5" />}
            </button>
            
            {isChartTypeOpen && (
              <div 
                ref={chartTypeDropdownRef}
                className="absolute top-full right-0 mt-1 bg-[#0F1214] border border-[#252F33] rounded-lg shadow-lg z-30"
              >
                <div className="p-1">
                  <button 
                    onClick={() => handleChartTypeChange('candles')}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md w-full text-left ${
                      chartType === 'candles' ? 'bg-[#1A2023]' : 'hover:bg-[#1A2023]'
                    }`}
                  >
                    <CandlestickChart className="w-3.5 h-3.5" />
                    <span className="text-xs">Свечи</span>
                  </button>
                  
                  <button 
                    onClick={() => handleChartTypeChange('bars')}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md w-full text-left ${
                      chartType === 'bars' ? 'bg-[#1A2023]' : 'hover:bg-[#1A2023]'
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span className="text-xs">Бары</span>
                  </button>
                  
                  <button 
                    onClick={() => handleChartTypeChange('line')}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md w-full text-left ${
                      chartType === 'line' ? 'bg-[#1A2023]' : 'hover:bg-[#1A2023]'
                    }`}
                  >
                    <LineChart className="w-3.5 h-3.5" />
                    <span className="text-xs">Линия</span>
                  </button>
                  
                  <button 
                    onClick={() => handleChartTypeChange('area')}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md w-full text-left ${
                      chartType === 'area' ? 'bg-[#1A2023]' : 'hover:bg-[#1A2023]'
                    }`}
                  >
                    <Sigma className="w-3.5 h-3.5" />
                    <span className="text-xs">Область</span>
                  </button>
                  
                  <button 
                    onClick={() => handleChartTypeChange('heiken-ashi')}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md w-full text-left ${
                      chartType === 'heiken-ashi' ? 'bg-[#1A2023]' : 'hover:bg-[#1A2023]'
                    }`}
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span className="text-xs">Heiken Ashi</span>
                  </button>
                </div>
              </div>
            )}
          </div>
          

        </div>
      </div>
      
      
      <div className="flex-1 w-full overflow-hidden relative">
        <TVChart 
          timeframe={activeTimeframe}
          chartType={chartType}
          activeIndicators={activeIndicators}
          indicatorSettings={indicatorSettings}
          autoScroll={autoScroll}
        />
        
        
        <div className="absolute bottom-6 md:bottom-8 left-1/2 transform -translate-x-1/2 z-20">
          <TradingOptions />
        </div>
      </div>
      
      
      <IndicatorSettingsModal 
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        activeIndicators={selectedIndicatorForSettings ? [selectedIndicatorForSettings] : []}
        indicatorSettings={indicatorSettings}
        onSettingsChange={(indicator, settings) => addIndicatorAfterSettings(indicator, settings)}
      />
    </div>
  );
}


function getDefaultIndicatorSettings(indicator: string) {
  
  const defaults: any = {
    
    'SMA': { color: '#FFD166', thickness: 2, opacity: 1, period: 14, source: 'close' },
    'EMA': { color: '#36DE9A', thickness: 2, opacity: 1, period: 9, source: 'close' },
    'VWMA': { color: '#36DE9A', thickness: 2, opacity: 1, period: 20, source: 'close' },
    'DEMA': { color: '#5D87FF', thickness: 2, opacity: 1, period: 21, source: 'close' },
    'TEMA': { color: '#FFD166', thickness: 2, opacity: 1, period: 18, source: 'close' },
    'Hull MA': { color: '#EF476F', thickness: 2, opacity: 1, period: 16, source: 'close' },
    'Ichimoku': { color: '#9B5DE5', thickness: 2, opacity: 1 },
    'Parabolic SAR': { color: '#118AB2', thickness: 2, opacity: 1 },
    'Zig Zag': { color: '#F15BB5', thickness: 2, opacity: 1 },
    
    
    'RSI': { color: '#EF476F', thickness: 2, opacity: 1, period: 14, upperBand: 70, lowerBand: 30 },
    'Stochastic': { color: '#5D87FF', thickness: 2, opacity: 1, period: 14, upperBand: 80, lowerBand: 20 },
    'CCI': { color: '#FFD166', thickness: 2, opacity: 1, period: 20, upperBand: 100, lowerBand: -100 },
    'Williams %R': { color: '#36DE9A', thickness: 2, opacity: 1, period: 14, upperBand: -20, lowerBand: -80 },
    'Momentum': { color: '#118AB2', thickness: 2, opacity: 1, period: 14 },
    'MACD': { color: '#9B5DE5', thickness: 2, opacity: 1, period: 12 },
    'Awesome': { color: '#06D6A0', thickness: 2, opacity: 1 },
    'OBV': { color: '#FFD166', thickness: 2, opacity: 1 },
    'MFI': { color: '#EF476F', thickness: 2, opacity: 1, period: 14, upperBand: 80, lowerBand: 20 },
    'Aroon': { color: '#5D87FF', thickness: 2, opacity: 1, period: 25 },
    'ADX': { color: '#36DE9A', thickness: 2, opacity: 1, period: 14 },
    'CMF': { color: '#9B5DE5', thickness: 2, opacity: 1, period: 20 },
    
    
    'Bollinger Bands': { color: '#5D87FF', thickness: 2, opacity: 1, period: 20, deviation: 2, source: 'close' },
    'ATR': { color: '#EF476F', thickness: 2, opacity: 1, period: 14 },
    'Keltner Channel': { color: '#36DE9A', thickness: 2, opacity: 1, period: 20, deviation: 1.5 },
    'Donchian Channel': { color: '#FFD166', thickness: 2, opacity: 1, period: 20 },
    'Standard Deviation': { color: '#9B5DE5', thickness: 2, opacity: 1, period: 20, source: 'close' },
    'Volatility Index': { color: '#FF5C5C', thickness: 2, opacity: 1, period: 14 },
    'Volatility Stop': { color: '#06D6A0', thickness: 2, opacity: 1, period: 20, deviation: 2 },
    
    
    'Fibonacci': { color: '#EF476F', thickness: 2, opacity: 1 },
    'Pivot Points': { color: '#FFD166', thickness: 2, opacity: 1 },
    'Support/Resistance': { color: '#36DE9A', thickness: 2, opacity: 1 },
    'Price Channel': { color: '#5D87FF', thickness: 2, opacity: 1, period: 20 },
    'Gann Fan': { color: '#9B5DE5', thickness: 2, opacity: 1 },
    'Andrews Pitchfork': { color: '#06D6A0', thickness: 2, opacity: 1 },
    'Gartley Pattern': { color: '#F15BB5', thickness: 2, opacity: 1 },
    'Harmonic Pattern': { color: '#00BBF9', thickness: 2, opacity: 1 },
    
    
    'Volume': { color: '#36DE9A', thickness: 2, opacity: 1 },
    'Volume Profile': { color: '#FFD166', thickness: 2, opacity: 1 },
    'Volume Oscillator': { color: '#5D87FF', thickness: 2, opacity: 1, period: 14 },
    'Money Flow': { color: '#EF476F', thickness: 2, opacity: 1, period: 14 },
    'VP + Price': { color: '#9B5DE5', thickness: 2, opacity: 1 },
    'Accumulation/Distribution': { color: '#06D6A0', thickness: 2, opacity: 1 },
    'Chaikin Money Flow': { color: '#F15BB5', thickness: 2, opacity: 1, period: 20 },
  };
  
  
  return defaults[indicator] || { color: getRandomColor(), thickness: 2, opacity: 1, period: 14, source: 'close' };
}


function getRandomColor() {
  const colors = ['#36DE9A', '#FF5C5C', '#5D87FF', '#FFD166', '#EF476F', '#118AB2', '#06D6A0', '#9B5DE5', '#F15BB5', '#00BBF9'];
  return colors[Math.floor(Math.random() * colors.length)];
}