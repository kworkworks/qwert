import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { createChart, IChartApi, UTCTimestamp, LineStyle, PriceScaleMode, ISeriesApi, LineData, SeriesMarkerPosition, SeriesMarker, SeriesMarkerShape, Time } from 'lightweight-charts';
import { useTradeStore } from '@/store/trade-store';
import { ChartTimeframe } from '@/lib/types';

// Цветовая схема для графика
const CHART_COLORS = {
  background: '#121619',
  text: '#D9D9D9',
  grid: '#172124',
  upCandle: '#36DE9A',
  downCandle: '#FF5C5C',
  upBorder: '#1FC17B',
  downBorder: '#E85252',
  volumeUp: 'rgba(54, 222, 154, 0.5)',
  volumeDown: 'rgba(255, 92, 92, 0.5)',
  lines: {
    ma: '#FFD166',
    ema: '#36DE9A',
    sma: '#5D87FF',
    bb: '#9B5DE5'
  }
};

// Определения для настроек индикаторов
interface IndicatorSettings {
  color: string;
  thickness: number | { width: number };
  opacity: number;
  period?: number;
  source?: string;
  upperBand?: number;
  lowerBand?: number;
  deviation?: number;
}

interface AdvancedChartProps {
  timeframe: ChartTimeframe;
  chartType: 'candles' | 'bars' | 'line' | 'area' | 'heiken-ashi';
  showVolume?: boolean;
  showMA?: boolean;
  maPeriod?: number;
  autoScroll?: boolean;
}

export default function AdvancedChart({
  timeframe,
  chartType = 'heiken-ashi',
  showVolume = true,
  showMA = true,
  maPeriod = 20,
  autoScroll = true
}: AdvancedChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const mainSeriesRef = useRef<ISeriesApi<any> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const indicatorSeriesRefs = useRef<{[key: string]: ISeriesApi<any>}>({});
  const [remainingTime, setRemainingTime] = useState<string>('');
  
  const { chartData, selectedAsset, activeTrades } = useTradeStore();

  // Эффект для создания и настройки графика
  useEffect(() => {
    if (!chartContainerRef.current || !chartData || chartData.length === 0 || !selectedAsset) {
      return;
    }
    
    // Очищаем предыдущий график при обновлении
    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
    }
    
    const { clientWidth, clientHeight } = chartContainerRef.current;
    
    if (clientWidth === 0 || clientHeight === 0) {
      return;
    }
    
    try {
      // Создаем график с улучшенными настройками
      const chart = createChart(chartContainerRef.current, {
        width: clientWidth,
        height: clientHeight,
        layout: {
          background: { color: CHART_COLORS.background },
          textColor: CHART_COLORS.text,
          fontFamily: 'system-ui, -apple-system, sans-serif',
        },
        grid: {
          vertLines: { color: CHART_COLORS.grid, style: LineStyle.Dotted },
          horzLines: { color: CHART_COLORS.grid, style: LineStyle.Dotted },
        },
        timeScale: {
          timeVisible: true,
          secondsVisible: false,
          borderColor: '#252F33',
          barSpacing: 10, // Увеличиваем для лучшей видимости
          rightOffset: 5,
          rightBarStaysOnScroll: true,
          fixRightEdge: true,
        },
        watermark: {
          visible: false,
        },
        rightPriceScale: {
          borderColor: '#252F33',
          scaleMargins: {
            top: 0.1,
            bottom: showVolume ? 0.2 : 0.05,
          },
          mode: PriceScaleMode.Normal,
        },
        crosshair: {
          mode: 1,
          vertLine: {
            width: 1,
            color: 'rgba(224, 227, 235, 0.3)',
            style: LineStyle.Solid,
          },
          horzLine: {
            width: 1,
            color: 'rgba(224, 227, 235, 0.3)',
            style: LineStyle.Solid,
            labelBackgroundColor: '#36DE9A',
          },
        },
      });
      
      chartRef.current = chart;
      
      // ОСНОВНАЯ ЛОГИКА ОТОБРАЖЕНИЯ СВЕЧЕЙ
      let mainSeries;
      mainSeriesRef.current = null;
      
      // Подготовка данных Хейкен-Аши
      let haData = [];
      if (chartType === 'heiken-ashi') {
        for (let i = 0; i < chartData.length; i++) {
          const current = chartData[i];
          let haOpen, haClose, haHigh, haLow;
          
          if (i === 0) {
            haOpen = current.open;
            haClose = current.close;
            haHigh = current.high;
            haLow = current.low;
          } else {
            const prev = haData[i - 1] as any;
            haOpen = (prev.open + prev.close) / 2;
            haClose = (current.open + current.high + current.low + current.close) / 4;
            haHigh = Math.max(current.high, haOpen, haClose);
            haLow = Math.min(current.low, haOpen, haClose);
          }
          
          haData.push({
            time: current.time as UTCTimestamp,
            open: haOpen,
            high: haHigh,
            low: haLow,
            close: haClose
          });
        }
      }
      
      // Создание соответствующего типа графика
      switch (chartType) {
        case 'candles':
          mainSeries = chart.addCandlestickSeries({
            upColor: CHART_COLORS.upCandle,
            downColor: CHART_COLORS.downCandle,
            borderUpColor: CHART_COLORS.upBorder,
            borderDownColor: CHART_COLORS.downBorder,
            wickUpColor: CHART_COLORS.upBorder,
            wickDownColor: CHART_COLORS.downBorder,
            priceFormat: {
              type: 'price',
              precision: 5,
              minMove: 0.00001,
            },
          });
          
          mainSeries.setData(chartData.map(candle => ({
            time: candle.time as UTCTimestamp,
            open: candle.open,
            high: candle.high,
            low: candle.low,
            close: candle.close,
          })));
          break;
          
        case 'heiken-ashi':
          // Оптимизированные Хейкен-Аши свечи с улучшенным внешним видом
          mainSeries = chart.addCandlestickSeries({
            upColor: CHART_COLORS.upCandle,
            downColor: CHART_COLORS.downCandle,
            borderUpColor: CHART_COLORS.upBorder,
            borderDownColor: CHART_COLORS.downBorder,
            wickUpColor: CHART_COLORS.upBorder,
            wickDownColor: CHART_COLORS.downBorder,
            priceFormat: {
              type: 'price',
              precision: 5,
              minMove: 0.00001,
            },
          });
          
          mainSeries.setData(haData);
          break;
          
        case 'bars':
          mainSeries = chart.addBarSeries({
            upColor: CHART_COLORS.upCandle,
            downColor: CHART_COLORS.downCandle,
            thinBars: false,
            priceFormat: {
              type: 'price',
              precision: 5,
              minMove: 0.00001,
            },
          });
          
          mainSeries.setData(chartData.map(candle => ({
            time: candle.time as UTCTimestamp,
            open: candle.open,
            high: candle.high,
            low: candle.low,
            close: candle.close,
          })));
          break;
          
        case 'line':
          mainSeries = chart.addLineSeries({
            color: CHART_COLORS.upCandle,
            lineWidth: 2,
            crosshairMarkerVisible: true,
            lastValueVisible: true,
            priceLineVisible: true,
            priceFormat: {
              type: 'price',
              precision: 5,
              minMove: 0.00001,
            },
          });
          
          mainSeries.setData(chartData.map(candle => ({
            time: candle.time as UTCTimestamp,
            value: candle.close
          })));
          break;
          
        case 'area':
          mainSeries = chart.addAreaSeries({
            topColor: 'rgba(54, 222, 154, 0.2)',
            bottomColor: 'rgba(54, 222, 154, 0.05)',
            lineColor: CHART_COLORS.upCandle,
            lineWidth: 2,
            priceFormat: {
              type: 'price',
              precision: 5,
              minMove: 0.00001,
            },
          });
          
          mainSeries.setData(chartData.map(candle => ({
            time: candle.time as UTCTimestamp,
            value: candle.close
          })));
          break;
      }
      
      // Добавление объема при необходимости
      if (showVolume) {
        const volumeSeries = chart.addHistogramSeries({
          color: '#26a69a',
          priceFormat: {
            type: 'volume',
          },
          priceScaleId: '',
        });
        
        // Устанавливаем отдельно параметры для масштабирования объема
        chart.priceScale('').applyOptions({
          scaleMargins: {
            top: 0.85, // Размещаем объем внизу графика
            bottom: 0,
          },
        });
        
        volumeSeriesRef.current = volumeSeries;
        
        const volumeData = chartData.map(candle => ({
          time: candle.time as UTCTimestamp,
          value: (candle.high - candle.low) * 100, // Использование разности high-low как приближение объема
          color: candle.close >= candle.open ? CHART_COLORS.volumeUp : CHART_COLORS.volumeDown
        }));
        
        volumeSeries.setData(volumeData);
      }
      
      // Добавление скользящей средней при необходимости
      if (showMA && chartData.length >= maPeriod) {
        // Добавляем SMA (простая скользящая средняя)
        const smaSeries = chart.addLineSeries({
          color: CHART_COLORS.lines.sma,
          lineWidth: 2,
          priceLineVisible: false,
          lastValueVisible: true,
          priceFormat: {
            type: 'price',
            precision: 5,
            minMove: 0.00001,
          },
        });
        
        const smaData: LineData[] = [];
        for (let i = maPeriod - 1; i < chartData.length; i++) {
          let sum = 0;
          for (let j = 0; j < maPeriod; j++) {
            sum += chartData[i - j].close;
          }
          
          smaData.push({
            time: chartData[i].time as UTCTimestamp,
            value: sum / maPeriod
          });
        }
        
        smaSeries.setData(smaData);
        indicatorSeriesRefs.current['SMA'] = smaSeries;
        
        // Добавляем EMA (экспоненциальная скользящая средняя)
        const emaSeries = chart.addLineSeries({
          color: CHART_COLORS.lines.ema,
          lineWidth: 2,
          priceLineVisible: false,
          lastValueVisible: true,
          priceFormat: {
            type: 'price',
            precision: 5,
            minMove: 0.00001,
          },
        });
        
        // Расчет EMA
        const emaData: LineData[] = [];
        const k = 2 / (maPeriod + 1);
        
        let ema = chartData[0].close;
        emaData.push({
          time: chartData[0].time as UTCTimestamp,
          value: ema
        });
        
        for (let i = 1; i < chartData.length; i++) {
          ema = chartData[i].close * k + ema * (1 - k);
          emaData.push({
            time: chartData[i].time as UTCTimestamp,
            value: ema
          });
        }
        
        emaSeries.setData(emaData);
        indicatorSeriesRefs.current['EMA'] = emaSeries;
      }
      
      // Сохраняем ссылку на основную серию для дальнейшего использования
      mainSeriesRef.current = mainSeries;
      
      // Отображаем активные сделки на графике
      if (activeTrades && activeTrades.length > 0) {
        // Создаем маркеры для сделок с правильными типами
        const tradeMarkers: SeriesMarker<Time>[] = activeTrades.map(trade => {
          const timestamp = new Date(trade.expiryTime).getTime() / 1000;
          return {
            time: timestamp as UTCTimestamp,
            position: trade.direction === 'up' ? 'belowBar' as SeriesMarkerPosition : 'aboveBar' as SeriesMarkerPosition,
            color: trade.direction === 'up' ? CHART_COLORS.upCandle : CHART_COLORS.downCandle,
            shape: trade.direction === 'up' ? 'arrowUp' as SeriesMarkerShape : 'arrowDown' as SeriesMarkerShape,
            text: `${trade.amount.toFixed(2)}`,
            size: 1,
          };
        });
        
        mainSeries.setMarkers(tradeMarkers);
      }
      
      // Настройка видимого диапазона
      chart.timeScale().applyOptions({
        rightOffset: 5,
        barSpacing: 10,
        rightBarStaysOnScroll: true,
        shiftVisibleRangeOnNewBar: true
      });
      
      // Автоматическая прокрутка к последним данным
      if (autoScroll) {
        chart.timeScale().scrollToRealTime();
        chart.timeScale().fitContent();
      }
      
    } catch (error) {
      console.error("Ошибка при создании графика:", error);
    }
    
    // Функция обработки изменения размера окна
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.resize(
          chartContainerRef.current.clientWidth, 
          chartContainerRef.current.clientHeight
        );
      }
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, [chartData, selectedAsset, chartType, showMA, showVolume, maPeriod, autoScroll, activeTrades]);
  
  // Вычисление оставшегося времени до конца текущей свечи
  const getCandleRemainingTime = useCallback((timeframe: string): string => {
    const now = new Date();
    let seconds = 0;
    
    // Определяем длительность свечи в секундах
    switch (timeframe) {
      case '5s': seconds = 5; break;
      case '15s': seconds = 15; break;
      case '30s': seconds = 30; break;
      case '1m': seconds = 60; break;
      case '3m': seconds = 180; break;
      case '5m': seconds = 300; break;
      case '10m': seconds = 600; break;
      case '15m': seconds = 900; break;
      case '30m': seconds = 1800; break;
      case '1h': seconds = 3600; break;
      case '3h': seconds = 10800; break;
      case '6h': seconds = 21600; break;
      case '12h': seconds = 43200; break;
      case '1d': seconds = 86400; break;
      default: seconds = 60;
    }
    
    // Рассчитываем, когда закончится текущая свеча
    const currentTimeInSeconds = Math.floor(now.getTime() / 1000);
    const candleStartTime = Math.floor(currentTimeInSeconds / seconds) * seconds;
    const candleEndTime = candleStartTime + seconds;
    
    // Сколько секунд осталось до окончания свечи
    const remainingSeconds = candleEndTime - currentTimeInSeconds;
    
    // Форматируем результат
    if (remainingSeconds < 60) {
      return `${remainingSeconds}с`;
    } else if (remainingSeconds < 3600) {
      const minutes = Math.floor(remainingSeconds / 60);
      const secs = remainingSeconds % 60;
      return `${minutes}м ${secs}с`;
    } else {
      const hours = Math.floor(remainingSeconds / 3600);
      const minutes = Math.floor((remainingSeconds % 3600) / 60);
      return `${hours}ч ${minutes}м`;
    }
  }, []);
  
  // Эффект для обновления таймера каждую секунду
  useEffect(() => {
    const initialTime = getCandleRemainingTime(timeframe);
    setRemainingTime(initialTime);
    
    const timerInterval = setInterval(() => {
      const time = getCandleRemainingTime(timeframe);
      setRemainingTime(time);
    }, 1000);
    
    return () => clearInterval(timerInterval);
  }, [timeframe, getCandleRemainingTime]);
  
  // Отображаем график и таймер
  return (
    <div className="relative w-full h-full">
      <div ref={chartContainerRef} className="w-full h-full" />
      
      {/* Таймер до окончания свечи */}
      <div className="absolute top-2 right-2 bg-[#1A2023] px-2 py-1 rounded text-xs flex items-center">
        <span className="text-gray-400 mr-1">Новая свеча:</span>
        <span className="text-[#36DE9A] font-semibold">{remainingTime}</span>
      </div>
    </div>
  );
}