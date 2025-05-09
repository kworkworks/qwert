import { createChart, ColorType, IChartApi, UTCTimestamp, LineStyle, CrosshairMode } from 'lightweight-charts';
import React, { useEffect, useRef } from 'react';
import { useTradeStore } from '@/store/trade-store';
import { ChartTimeframe } from '@/lib/types';

interface CustomChartProps {
  timeframe: ChartTimeframe;
  chartType?: 'candles' | 'bars' | 'line' | 'area' | 'heiken-ashi';
  showVolume?: boolean;
  showMA?: boolean;
  maPeriod?: number;
  autoScroll?: boolean;
  onAutoScrollChange?: (enabled: boolean) => void;
}

export default function CustomChart({
  timeframe,
  chartType = 'candles',
  showVolume = true,
  showMA = true,
  maPeriod = 20,
  autoScroll = true,
  onAutoScrollChange
}: CustomChartProps) {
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
    
    // Добавляем MA если showMA включен
    if (showMA) {
      const smaData = [];
      const period = maPeriod;
      
      for (let i = period - 1; i < chartData.length; i++) {
        let sum = 0;
        for (let j = 0; j < period; j++) {
          sum += chartData[i - j].close;
        }
        
        smaData.push({
          time: chartData[i].time as UTCTimestamp,
          value: sum / period,
        });
      }
      
      const smaSeries = chart.addLineSeries({
        color: '#FFD166',
        lineWidth: 2,
      });
      
      smaSeries.setData(smaData);
    }
    
    // Добавляем объем если showVolume включен
    if (showVolume && (chartType === 'candles' || chartType === 'bars')) {
      const volumeData = chartData.map(candle => ({
        time: candle.time as UTCTimestamp,
        value: candle.volume || Math.random() * 1000, // Заглушка, если объема нет
        color: candle.close >= candle.open ? 'rgba(54, 222, 154, 0.5)' : 'rgba(255, 92, 92, 0.5)'
      }));
      
      const volumeSeries = chart.addHistogramSeries({
        color: '#26a69a',
        priceFormat: {
          type: 'volume',
        },
        priceScaleId: 'volume',
      });
      
      chart.priceScale('volume').applyOptions({
        scaleMargins: {
          top: 0.8,
          bottom: 0,
        },
        visible: true,
      });
      
      volumeSeries.setData(volumeData);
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
  }, [chartData, chartType, showVolume, showMA, maPeriod, autoScroll]);
  
  return (
    <div ref={chartContainerRef} className="w-full h-full" />
  );
}