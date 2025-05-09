import { createChart, IChartApi, ISeriesApi, ColorType, Time, CandlestickData, LineData, AreaData, BarData } from 'lightweight-charts';
import React, { useEffect, useRef, useState } from 'react';
import { useTradeStore } from '@/store/trade-store';
import { ChartTimeframe } from '@/lib/types';

interface TVChartProps {
  timeframe: ChartTimeframe;
  chartType?: 'candles' | 'bars' | 'line' | 'area' | 'heiken-ashi';
  activeIndicators?: string[];
  indicatorSettings?: Record<string, any>;
  autoScroll?: boolean;
  onAutoScrollChange?: (enabled: boolean) => void;
}

/**
 * Компонент TVChart использует библиотеку lightweight-charts от TradingView
 * для отображения графиков цен финансовых инструментов
 */
export default function TVChart({ 
  timeframe,
  chartType = 'candles',
  activeIndicators = [],
  indicatorSettings = {},
  autoScroll = true,
  onAutoScrollChange
}: TVChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [chart, setChart] = useState<IChartApi | null>(null);
  const [candleSeries, setCandleSeries] = useState<ISeriesApi<"Candlestick"> | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  
  const { chartData, selectedAsset, activeTrades } = useTradeStore();
  
  // Преобразование ценовых данных в формат TradingView
  const formatChartData = () => {
    if (!chartData) return [];
    
    return chartData.map(candle => ({
      time: candle.time as unknown as Time,
      open: candle.open,
      high: candle.high,
      low: candle.low,
      close: candle.close,
      volume: candle.volume || 0
    }));
  };
  
  // Настройка графика при монтировании компонента
  useEffect(() => {
    if (!chartContainerRef.current) return;
    
    // Создаем график с профессиональными настройками
    const chartInstance = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#151924' },
        textColor: '#D9D9D9',
        fontSize: 12,
      },
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight,
      rightPriceScale: {
        borderVisible: false,
        scaleMargins: {
          top: 0.1,
          bottom: 0.2,
        },
      },
      timeScale: {
        borderVisible: false,
        timeVisible: true,
        secondsVisible: false,
        fixLeftEdge: false,
        fixRightEdge: false,
      },
      grid: {
        vertLines: {
          color: 'rgba(42, 46, 57, 0.6)',
          style: 1,
        },
        horzLines: {
          color: 'rgba(42, 46, 57, 0.6)',
          style: 1,
        },
      },
      crosshair: {
        mode: 1,
        vertLine: {
          width: 1,
          color: 'rgba(255, 255, 255, 0.4)',
          style: 1,
        },
        horzLine: {
          width: 1,
          color: 'rgba(255, 255, 255, 0.4)',
          style: 1,
        },
      },
      handleScroll: true,
      handleScale: true,
      watermark: {
        visible: false,
      }
    });
    
    // Создаем серию для свечей
    const candleSeriesInstance = chartInstance.addCandlestickSeries({
      upColor: '#36DE9A',
      downColor: '#FF5C5C',
      borderVisible: false,
      wickUpColor: '#36DE9A',
      wickDownColor: '#FF5C5C',
    });
    
    // Добавляем данные на график
    const formattedData = formatChartData();
    if (formattedData.length > 0) {
      candleSeriesInstance.setData(formattedData as CandlestickData<Time>[]);
    }
    
    // Автоскролл к последним данным
    if (autoScroll && formattedData.length > 0) {
      chartInstance.timeScale().scrollToPosition(0, false);
    } else if (formattedData.length > 0) {
      chartInstance.timeScale().fitContent();
    }
    
    // Сохраняем ссылки на график и серию
    setChart(chartInstance);
    setCandleSeries(candleSeriesInstance);
    setIsInitialized(true);
    
    // Адаптация размера графика при изменении размера окна
    const handleResize = () => {
      if (chartInstance && chartContainerRef.current) {
        chartInstance.applyOptions({ 
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight 
        });
      }
    };
    
    window.addEventListener('resize', handleResize);
    
    // Очистка ресурсов при размонтировании
    return () => {
      window.removeEventListener('resize', handleResize);
      if (chartInstance) {
        chartInstance.remove();
      }
    };
  }, []);
  
  // Обновление типа графика при изменении настроек
  useEffect(() => {
    if (!chart || !isInitialized) return;
    
    // Удаляем предыдущую серию
    if (candleSeries) {
      chart.removeSeries(candleSeries);
    }
    
    // Создаем новую серию в зависимости от выбранного типа
    let newSeries: any = null;
    
    switch (chartType) {
      case 'candles':
      case 'heiken-ashi':
        newSeries = chart.addCandlestickSeries({
          upColor: '#36DE9A',
          downColor: '#FF5C5C',
          borderVisible: false,
          wickUpColor: '#36DE9A',
          wickDownColor: '#FF5C5C',
        });
        break;
      case 'line':
        newSeries = chart.addLineSeries({
          color: '#36DE9A',
          lineWidth: 2,
          crosshairMarkerVisible: true,
          lastValueVisible: true,
        });
        break;
      case 'area':
        newSeries = chart.addAreaSeries({
          topColor: 'rgba(54, 222, 154, 0.6)',
          bottomColor: 'rgba(54, 222, 154, 0.1)',
          lineColor: '#36DE9A',
          lineWidth: 2,
          crosshairMarkerVisible: true,
          lastValueVisible: true,
        });
        break;
      case 'bars':
        newSeries = chart.addBarSeries({
          upColor: '#36DE9A',
          downColor: '#FF5C5C',
        });
        break;
      default:
        newSeries = chart.addCandlestickSeries({
          upColor: '#36DE9A',
          downColor: '#FF5C5C',
          borderVisible: false,
          wickUpColor: '#36DE9A',
          wickDownColor: '#FF5C5C',
        });
    }
    
    // Устанавливаем данные для новой серии
    const formattedData = formatChartData();
    if (formattedData.length > 0) {
      switch (chartType) {
        case 'line':
          newSeries.setData(formattedData.map(d => ({ 
            time: d.time,
            value: d.close
          })) as LineData<Time>[]);
          break;
        case 'area':
          newSeries.setData(formattedData.map(d => ({ 
            time: d.time,
            value: d.close
          })) as AreaData<Time>[]);
          break;
        default:
          newSeries.setData(formattedData as CandlestickData<Time>[]);
      }
    }
    
    // Сохраняем новую серию
    setCandleSeries(newSeries);
    
  }, [chartType, chart, isInitialized]);
  
  // Эффективное обновление данных на графике
  useEffect(() => {
    if (!chart || !candleSeries || !isInitialized || !chartData || chartData.length === 0) return;
    
    // Форматируем данные для графика
    const formattedData = formatChartData();
    
    // Обновляем данные графика без мигания
    if (chartType === 'line' || chartType === 'area') {
      candleSeries.setData(formattedData.map(d => ({ 
        time: d.time,
        value: d.close
      })) as any);
    } else {
      candleSeries.setData(formattedData as CandlestickData<Time>[]);
    }
    
    // Автоскролл к последним свечам, если включен
    if (autoScroll) {
      chart.timeScale().scrollToPosition(0, false);
    }
    
  }, [chartData, isInitialized, candleSeries, chart, chartType, autoScroll]);
  
  // Добавление индикаторов, если они активны
  useEffect(() => {
    if (!chart || !isInitialized || !candleSeries) return;
    
    // Добавляем индикаторы
    
    // Пример индикатора: SMA
    if (activeIndicators.includes('sma')) {
      const period = indicatorSettings?.sma?.period || 14;
      const smaData = calculateSMA(formatChartData(), period);
      
      // Создаем серию для SMA
      const smaSeries = chart.addLineSeries({
        color: 'rgba(4, 111, 232, 1)',
        lineWidth: 2,
        priceLineVisible: false,
      });
      
      // Устанавливаем данные
      smaSeries.setData(smaData);
    }
    
  }, [activeIndicators, indicatorSettings, chart, isInitialized, candleSeries]);
  
  // Расчет простой скользящей средней (SMA)
  const calculateSMA = (data: any[], period: number) => {
    const result = [];
    
    for (let i = period - 1; i < data.length; i++) {
      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += data[i - j].close;
      }
      
      result.push({
        time: data[i].time,
        value: sum / period
      });
    }
    
    return result;
  };
  
  return (
    <div 
      ref={chartContainerRef} 
      className="w-full h-full"
      style={{
        height: '100%',
        minHeight: '300px'
      }}
    />
  );
}