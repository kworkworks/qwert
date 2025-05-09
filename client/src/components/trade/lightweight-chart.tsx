import { createChart, ColorType, IChartApi, UTCTimestamp, LineStyle, CrosshairMode } from 'lightweight-charts';
import React, { useEffect, useRef } from 'react';
import { useTradeStore } from '@/store/trade-store';
import { ChartTimeframe } from '@/lib/types';

interface LightweightChartProps {
  timeframe: ChartTimeframe;
  chartType?: 'candles' | 'bars' | 'line' | 'area' | 'heiken-ashi';
  activeIndicators?: string[];
  indicatorSettings?: Record<string, any>;
  autoScroll?: boolean;
  onAutoScrollChange?: (enabled: boolean) => void;
}

export default function LightweightChart({ 
  timeframe,
  chartType = 'candles',
  activeIndicators = [],
  indicatorSettings = {},
  autoScroll = true,
  onAutoScrollChange
}: LightweightChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const { chartData, selectedAsset } = useTradeStore();
  
  useEffect(() => {
    if (!chartContainerRef.current || !chartData || chartData.length === 0) {
      return;
    }
    
    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
    }
    
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#151924' },
        textColor: '#D9D9D9',
      },
      grid: {
        vertLines: {
          color: 'rgba(42, 46, 57, 0.5)',
        },
        horzLines: {
          color: 'rgba(42, 46, 57, 0.5)',
        },
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        borderColor: '#252F33',
      },
      rightPriceScale: {
        borderColor: '#252F33',
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: 'rgba(224, 227, 235, 0.3)',
          style: LineStyle.Solid,
        },
        horzLine: {
          color: 'rgba(224, 227, 235, 0.3)',
          style: LineStyle.Solid,
          labelBackgroundColor: '#36DE9A',
        },
      },
    });
    
    let series;
    
    switch (chartType) {
      case 'candles':
        series = chart.addCandlestickSeries({
          upColor: '#36DE9A',
          downColor: '#FF5C5C',
          borderUpColor: '#1FC17B',
          borderDownColor: '#E85252',
          wickUpColor: '#1FC17B',
          wickDownColor: '#E85252',
        });
        
        series.setData(chartData.map(candle => ({
          time: candle.time as UTCTimestamp,
          open: candle.open,
          high: candle.high,
          low: candle.low,
          close: candle.close,
        })));
        break;
        
      case 'bars':
        series = chart.addBarSeries({
          upColor: '#36DE9A',
          downColor: '#FF5C5C',
        });
        
        series.setData(chartData.map(candle => ({
          time: candle.time as UTCTimestamp,
          open: candle.open,
          high: candle.high,
          low: candle.low,
          close: candle.close,
        })));
        break;
        
      case 'line':
        series = chart.addLineSeries({
          color: '#36DE9A',
        });
        
        series.setData(chartData.map(candle => ({
          time: candle.time as UTCTimestamp,
          value: candle.close,
        })));
        break;
        
      case 'area':
        series = chart.addAreaSeries({
          topColor: 'rgba(54, 222, 154, 0.4)',
          bottomColor: 'rgba(54, 222, 154, 0.1)',
          lineColor: '#36DE9A',
        });
        
        series.setData(chartData.map(candle => ({
          time: candle.time as UTCTimestamp,
          value: candle.close,
        })));
        break;
        
      case 'heiken-ashi':
        // Рассчитываем данные Хейкен-Аши
        const haData = [];
        for (let i = 0; i < chartData.length; i++) {
          const current = chartData[i];
          let haOpen, haClose, haHigh, haLow;
          
          if (i === 0) {
            haOpen = current.open;
            haClose = current.close;
            haHigh = current.high;
            haLow = current.low;
          } else {
            const prev = haData[i - 1];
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
            close: haClose,
          });
        }
        
        series = chart.addCandlestickSeries({
          upColor: '#36DE9A',
          downColor: '#FF5C5C',
          borderUpColor: '#1FC17B',
          borderDownColor: '#E85252',
          wickUpColor: '#1FC17B',
          wickDownColor: '#E85252',
        });
        
        series.setData(haData);
        break;
    }
    
    // Добавляем индикаторы (SMA как пример)
    if (activeIndicators.includes('SMA')) {
      const smaPeriod = indicatorSettings.SMA?.period || 20;
      const smaData = calculateSMA(chartData, smaPeriod);
      
      const smaSeries = chart.addLineSeries({
        color: indicatorSettings.SMA?.color || '#FFD166',
        lineWidth: 2,
      });
      
      smaSeries.setData(smaData);
    }
    
    // Автопрокрутка
    if (autoScroll) {
      chart.timeScale().scrollToRealTime();
    }
    
    // Подстройка под размер контейнера
    chart.timeScale().fitContent();
    
    // Обработчик изменения размеров контейнера
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.resize(
          chartContainerRef.current.clientWidth,
          chartContainerRef.current.clientHeight,
        );
      }
    };
    
    window.addEventListener('resize', handleResize);
    
    chartRef.current = chart;
    
    return () => {
      window.removeEventListener('resize', handleResize);
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, [chartData, chartType, activeIndicators, indicatorSettings, autoScroll]);
  
  return (
    <div ref={chartContainerRef} className="w-full h-full" />
  );
}

// Функция для расчета SMA (Simple Moving Average)
function calculateSMA(data: any[], period: number) {
  const result = [];
  
  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += data[i - j].close;
    }
    
    result.push({
      time: data[i].time as UTCTimestamp,
      value: sum / period,
    });
  }
  
  return result;
}