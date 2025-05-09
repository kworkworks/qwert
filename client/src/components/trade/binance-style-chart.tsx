import React, { useEffect, useRef, useState } from 'react';
import { 
  createChart, 
  ColorType, 
  LineStyle, 
  CrosshairMode, 
  ChartOptions, 
  IChartApi, 
  ISeriesApi, 
  CandlestickData 
} from 'lightweight-charts';
import { useTradeStore } from '@/store/trade-store';
import { formatCurrency } from '@/lib/utils';

// Типы данных для настроек графика
interface BinanceStyleChartProps {
  className?: string;
  darkMode?: boolean;
  selectedTimeFrame?: string;
  onTimeFrameChange?: (timeframe: string) => void;
}

// Доступные индикаторы
type IndicatorType = 'MA' | 'EMA' | 'RSI' | 'MACD' | 'BB' | 'VWAP';

// Настройки индикатора
interface IndicatorSettings {
  type: IndicatorType;
  period?: number;
  color?: string;
  isEnabled: boolean;
}

// Интерфейс для обработки точного времени торговли
interface PreciseTime {
  hours: number;
  minutes: number;
  seconds: number;
}

export default function BinanceStyleChart({ 
  className = '', 
  darkMode = true,
  selectedTimeFrame = '1m',
  onTimeFrameChange
}: BinanceStyleChartProps) {
  // Refs для контейнера графика и самого графика
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  
  // Данные из хранилища
  const { chartData, selectedAsset, currentUser, activeTrades } = useTradeStore();
  
  // Локальное состояние
  const [activeIndicators, setActiveIndicators] = useState<IndicatorSettings[]>([
    { type: 'MA', period: 7, color: '#5B8FF9', isEnabled: false },
    { type: 'MA', period: 25, color: '#FF5C5C', isEnabled: false },
    { type: 'EMA', period: 9, color: '#36DE9A', isEnabled: false },
    { type: 'RSI', period: 14, color: '#FFD166', isEnabled: false },
    { type: 'MACD', color: '#A893FF', isEnabled: false },
    { type: 'BB', period: 20, color: '#EF8354', isEnabled: false },
    { type: 'VWAP', color: '#3498db', isEnabled: false }
  ]);
  
  const [showOrderBook, setShowOrderBook] = useState<boolean>(true);
  const [showTradeHistory, setShowTradeHistory] = useState<boolean>(true);
  const [priceAlerts, setPriceAlerts] = useState<{price: number, condition: 'above' | 'below'}[]>([]);
  const [chartMode, setChartMode] = useState<'candles' | 'line'>('candles');
  
  // Доступные таймфреймы в стиле Binance
  const timeFrames = ['1m', '3m', '5m', '15m', '30m', '1h', '2h', '4h', '1d', '1w', '1M'];
  
  // Рассчет размеров графика при изменении размера окна
  useEffect(() => {
    function handleResize() {
      if (chartRef.current && chartContainerRef.current) {
        chartRef.current.applyOptions({ 
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight 
        });
      }
    }

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Создаем и настраиваем график при монтировании компонента
  useEffect(() => {
    if (chartContainerRef.current) {
      const chartOptions: ChartOptions = {
        layout: {
          background: { color: darkMode ? '#0F1518' : '#ffffff' },
          textColor: darkMode ? '#D9D9D9' : '#191919',
        },
        width: chartContainerRef.current.clientWidth,
        height: chartContainerRef.current.clientHeight,
        grid: {
          vertLines: { color: darkMode ? '#172124' : '#f0f3fa' },
          horzLines: { color: darkMode ? '#172124' : '#f0f3fa' },
        },
        crosshair: {
          mode: CrosshairMode.Normal,
          vertLine: {
            width: 1,
            color: '#5B8FF9',
            style: LineStyle.Dashed,
          },
          horzLine: {
            width: 1,
            color: '#5B8FF9',
            style: LineStyle.Dashed,
          },
        },
        timeScale: {
          borderColor: darkMode ? '#252F33' : '#e1e5ea',
          timeVisible: true,
          secondsVisible: true,
        },
        rightPriceScale: {
          borderColor: darkMode ? '#252F33' : '#e1e5ea',
          scaleMargins: {
            top: 0.1,
            bottom: 0.2,
          },
        },
        localization: {
          locale: 'ru-RU',
          dateFormat: 'dd MMM yy',
        }
      };

      // Создаем экземпляр графика
      const chart = createChart(chartContainerRef.current, chartOptions);
      chartRef.current = chart;

      // Создаем серию свечей
      const candleSeries = chart.addCandlestickSeries({
        upColor: '#36DE9A',
        downColor: '#FF5C5C',
        borderVisible: false,
        wickUpColor: '#36DE9A',
        wickDownColor: '#FF5C5C',
      });
      candleSeriesRef.current = candleSeries;
      
      // Создаем серию для объема
      const volumeSeries = chart.addHistogramSeries({
        color: '#384145',
        priceFormat: {
          type: 'volume',
        },
        priceScaleId: '', // Отдельная шкала для объема
        scaleMargins: {
          top: 0.8,
          bottom: 0,
        },
      });
      volumeSeriesRef.current = volumeSeries;
      
      // Добавляем инструменты для управления графиком
      chart.subscribeCrosshairMove((param) => {
        if (
          param.point === undefined || 
          !param.time || 
          param.point.x < 0 || 
          param.point.x > chartContainerRef.current!.clientWidth || 
          param.point.y < 0 || 
          param.point.y > chartContainerRef.current!.clientHeight
        ) {
          return;
        }
        
        // Здесь можно добавить код для показа информации о текущей свече под курсором
      });
      
      // Очистка при размонтировании
      return () => {
        if (chartRef.current) {
          chartRef.current.remove();
          chartRef.current = null;
        }
      };
    }
  }, [darkMode]);
  
  // Обновляем данные на графике при изменении данных или выбранного актива
  useEffect(() => {
    if (chartData && chartData.length > 0 && candleSeriesRef.current && volumeSeriesRef.current) {
      // Форматируем данные для графика свечей
      const formattedCandleData = chartData.map(candle => ({
        time: candle.time,
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
      }));
      
      // Форматируем данные для графика объема
      const formattedVolumeData = chartData.map(candle => ({
        time: candle.time,
        value: candle.volume,
        color: candle.close >= candle.open ? 'rgba(54, 222, 154, 0.5)' : 'rgba(255, 92, 92, 0.5)',
      }));
      
      // Устанавливаем данные серий
      candleSeriesRef.current.setData(formattedCandleData);
      volumeSeriesRef.current.setData(formattedVolumeData);
      
      // Добавляем активные индикаторы на график
      addIndicatorsToChart();
      
      // Отрисовываем активные сделки на графике
      renderActiveTradesOnChart();
    }
  }, [chartData, selectedAsset, activeIndicators, activeTrades]);

  // Функция для добавления индикаторов на график
  const addIndicatorsToChart = () => {
    if (!chartRef.current || !candleSeriesRef.current || !chartData || chartData.length === 0) return;
    
    // Для каждого активного индикатора добавляем соответствующую линию или индикатор
    activeIndicators.forEach(indicator => {
      if (!indicator.isEnabled) return;
      
      switch (indicator.type) {
        case 'MA': 
          addMovingAverageToChart(indicator.period || 7, indicator.color || '#5B8FF9');
          break;
        case 'EMA':
          addExponentialMovingAverageToChart(indicator.period || 9, indicator.color || '#36DE9A');
          break;
        case 'RSI':
          addRSIToChart(indicator.period || 14, indicator.color || '#FFD166');
          break;
        // Другие индикаторы будут добавлены по мере необходимости
      }
    });
  };
  
  // Простая скользящая средняя (MA)
  const addMovingAverageToChart = (period: number, color: string) => {
    if (!chartRef.current || !candleSeriesRef.current || !chartData || chartData.length === 0) return;
    
    const maData = calculateMA(chartData, period);
    const maSeries = chartRef.current.addLineSeries({
      color: color,
      lineWidth: 2,
      title: `MA(${period})`,
    });
    
    maSeries.setData(maData);
  };
  
  // Экспоненциальная скользящая средняя (EMA)
  const addExponentialMovingAverageToChart = (period: number, color: string) => {
    if (!chartRef.current || !candleSeriesRef.current || !chartData || chartData.length === 0) return;
    
    const emaData = calculateEMA(chartData, period);
    const emaSeries = chartRef.current.addLineSeries({
      color: color,
      lineWidth: 2,
      title: `EMA(${period})`,
    });
    
    emaSeries.setData(emaData);
  };
  
  // Индекс относительной силы (RSI)
  const addRSIToChart = (period: number, color: string) => {
    if (!chartRef.current || !candleSeriesRef.current || !chartData || chartData.length === 0) return;
    
    // RSI требует отдельной шкалы, так как имеет диапазон 0-100
    const rsiData = calculateRSI(chartData, period);
    const rsiSeries = chartRef.current.addLineSeries({
      color: color,
      lineWidth: 2,
      title: `RSI(${period})`,
      pane: 1, // Отдельная панель для RSI
      priceFormat: {
        type: 'custom',
        formatter: (price: number) => price.toFixed(2),
        minMove: 0.01,
      },
    });
    
    rsiSeries.setData(rsiData);
  };
  
  // Функции для расчета индикаторов
  const calculateMA = (data: any[], period: number) => {
    const result = [];
    
    for (let i = period - 1; i < data.length; i++) {
      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += data[i - j].close;
      }
      result.push({
        time: data[i].time,
        value: sum / period,
      });
    }
    
    return result;
  };
  
  const calculateEMA = (data: any[], period: number) => {
    const k = 2 / (period + 1);
    let ema = data[0].close;
    const result = [{ time: data[0].time, value: ema }];
    
    for (let i = 1; i < data.length; i++) {
      ema = data[i].close * k + ema * (1 - k);
      result.push({
        time: data[i].time,
        value: ema,
      });
    }
    
    return result;
  };
  
  const calculateRSI = (data: any[], period: number) => {
    const result = [];
    let gains = 0;
    let losses = 0;
    
    // Первый проход для начального сглаживания
    for (let i = 1; i <= period; i++) {
      const change = data[i].close - data[i - 1].close;
      if (change > 0) {
        gains += change;
      } else {
        losses -= change;
      }
    }
    
    // Начальные средние значения
    let avgGain = gains / period;
    let avgLoss = losses / period;
    
    // Расчет первого RSI
    let rs = avgGain / (avgLoss === 0 ? 0.001 : avgLoss); // Избегаем деления на ноль
    let rsi = 100 - (100 / (1 + rs));
    
    result.push({
      time: data[period].time,
      value: rsi,
    });
    
    // Расчет остальных RSI значений
    for (let i = period + 1; i < data.length; i++) {
      const change = data[i].close - data[i - 1].close;
      let currentGain = change > 0 ? change : 0;
      let currentLoss = change < 0 ? -change : 0;
      
      // Используем сглаживание
      avgGain = ((period - 1) * avgGain + currentGain) / period;
      avgLoss = ((period - 1) * avgLoss + currentLoss) / period;
      
      rs = avgGain / (avgLoss === 0 ? 0.001 : avgLoss);
      rsi = 100 - (100 / (1 + rs));
      
      result.push({
        time: data[i].time,
        value: rsi,
      });
    }
    
    return result;
  };
  
  // Отрисовываем активные сделки на графике
  const renderActiveTradesOnChart = () => {
    if (!chartRef.current || !candleSeriesRef.current || !activeTrades || activeTrades.length === 0) return;
    
    // Очищаем предыдущие маркеры
    candleSeriesRef.current.setMarkers([]);
    
    // Создаем маркеры для каждой активной сделки
    const markers = activeTrades.map(trade => {
      // Находим время открытия сделки в формате timestamp
      const tradeTime = new Date(trade.createdAt).getTime() / 1000;
      return {
        time: tradeTime,
        position: trade.direction === 'up' ? 'belowBar' : 'aboveBar',
        color: trade.direction === 'up' ? '#36DE9A' : '#FF5C5C',
        shape: trade.direction === 'up' ? 'arrowUp' : 'arrowDown',
        text: `${trade.amount}`,
        size: 1,
      };
    });
    
    // Устанавливаем маркеры на график
    candleSeriesRef.current.setMarkers(markers);
  };
  
  // Обработчик переключения таймфрейма
  const handleTimeFrameChange = (timeframe: string) => {
    if (onTimeFrameChange) {
      onTimeFrameChange(timeframe);
    }
  };
  
  // Обработчик переключения индикаторов
  const toggleIndicator = (indicatorType: IndicatorType, period?: number) => {
    setActiveIndicators(prevIndicators => 
      prevIndicators.map(indicator => {
        if (indicator.type === indicatorType && (!period || indicator.period === period)) {
          return { ...indicator, isEnabled: !indicator.isEnabled };
        }
        return indicator;
      })
    );
  };
  
  // Переключение режима графика (свечи/линия)
  const toggleChartMode = () => {
    setChartMode(prev => prev === 'candles' ? 'line' : 'candles');
  };
  
  return (
    <div className={`flex flex-col h-full ${className}`}>
      <div className="flex items-center justify-between p-2 border-b border-[#172124] bg-[#0F1518]">
        <div className="flex items-center space-x-1">
          {timeFrames.map(tf => (
            <button
              key={tf}
              onClick={() => handleTimeFrameChange(tf)}
              className={`px-2 py-1 text-xs rounded ${
                selectedTimeFrame === tf 
                  ? 'bg-[#252F33] text-white' 
                  : 'text-[#6C7275] hover:bg-[#172124] hover:text-white'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={toggleChartMode}
            className="px-2 py-1 text-xs rounded text-[#6C7275] hover:bg-[#172124] hover:text-white"
          >
            {chartMode === 'candles' ? 'Свечи' : 'Линия'}
          </button>
          
          <div className="relative group">
            <button
              className="px-2 py-1 text-xs rounded text-[#6C7275] hover:bg-[#172124] hover:text-white"
            >
              Индикаторы
            </button>
            <div className="absolute right-0 top-full mt-1 z-10 hidden group-hover:block bg-[#0F1518] border border-[#172124] rounded shadow-lg p-2 min-w-[150px]">
              {activeIndicators.map((indicator, index) => (
                <div 
                  key={index} 
                  className="flex items-center justify-between py-1 px-2 hover:bg-[#172124] rounded cursor-pointer"
                  onClick={() => toggleIndicator(indicator.type, indicator.period)}
                >
                  <span className="text-xs">
                    {indicator.type}
                    {indicator.period ? `(${indicator.period})` : ''}
                  </span>
                  <div 
                    className={`w-4 h-4 rounded ${
                      indicator.isEnabled ? 'bg-[#36DE9A]' : 'bg-[#172124]'
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex flex-1">
        <div className={`flex-1 relative ${showOrderBook || showTradeHistory ? 'w-3/4' : 'w-full'}`}>
          <div ref={chartContainerRef} className="w-full h-full" />
        </div>
        
        {(showOrderBook || showTradeHistory) && (
          <div className="w-1/4 border-l border-[#172124] flex flex-col">
            {showOrderBook && (
              <div className="flex-1 border-b border-[#172124] p-2">
                <h3 className="text-xs font-medium text-[#6C7275] mb-2">Стакан цен</h3>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#6C7275]">Цена (USD)</span>
                  <span className="text-[#6C7275]">Объем</span>
                </div>
                
                {/* Имитация стакана цен (в реальном приложении здесь будут данные с бэкенда) */}
                {[...Array(10)].map((_, index) => {
                  const isBuy = index >= 5;
                  const price = selectedAsset?.currentPrice ? 
                    (selectedAsset.currentPrice * (1 + (isBuy ? -0.001 * (index - 4) : 0.001 * (4 - index)))).toFixed(4) :
                    '-';
                  const volume = Math.floor(Math.random() * 10) + 1;
                  
                  return (
                    <div key={index} className="flex justify-between text-xs py-0.5">
                      <span className={isBuy ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}>
                        {price}
                      </span>
                      <span className="text-white">{volume.toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>
            )}
            
            {showTradeHistory && (
              <div className="flex-1 p-2">
                <h3 className="text-xs font-medium text-[#6C7275] mb-2">История торгов</h3>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#6C7275]">Цена</span>
                  <span className="text-[#6C7275]">Объем</span>
                  <span className="text-[#6C7275]">Время</span>
                </div>
                
                {/* Имитация истории торгов (в реальном приложении здесь будут данные с бэкенда) */}
                {[...Array(15)].map((_, index) => {
                  const isBuy = Math.random() > 0.5;
                  const price = selectedAsset?.currentPrice ? 
                    (selectedAsset.currentPrice * (1 + (Math.random() - 0.5) * 0.002)).toFixed(4) :
                    '-';
                  const volume = (Math.random() * 5 + 0.1).toFixed(2);
                  const time = new Date(Date.now() - index * 10000).toLocaleTimeString().substring(0, 8);
                  
                  return (
                    <div key={index} className="flex justify-between text-xs py-0.5">
                      <span className={isBuy ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}>
                        {price}
                      </span>
                      <span className="text-white">{volume}</span>
                      <span className="text-[#6C7275]">{time}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}