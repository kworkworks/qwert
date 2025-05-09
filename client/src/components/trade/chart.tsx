import React, { useEffect, useRef, useState } from 'react';
import { createChart, IChartApi, HistogramData, UTCTimestamp, LineData, LineStyle, PriceScaleMode, BarData, CandlestickData } from 'lightweight-charts';
import { useTradeStore } from '@/store/trade-store';
import { ChartTimeframe } from '@/lib/types';

interface LightweightChartProps {
  timeframe: ChartTimeframe;
}

export default function LightweightChart({ timeframe }: LightweightChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const [chartType, setChartType] = useState<'candles' | 'bars' | 'line' | 'area' | 'heiken-ashi'>('candles');
  const [showMA, setShowMA] = useState(true);
  const [showVolume, setShowVolume] = useState(true);
  
  const { chartData, selectedAsset } = useTradeStore();
  
  
  useEffect(() => {
    if (!chartContainerRef.current) return;
    
    
    const { clientWidth, clientHeight } = chartContainerRef.current;
    
    if (clientWidth === 0 || clientHeight === 0) return;
    
    
    const chart = createChart(chartContainerRef.current, {
      width: clientWidth,
      height: clientHeight,
      layout: {
        background: { color: '#172124' },
        textColor: '#d1d4dc',
      },
      grid: {
        vertLines: { color: 'rgba(42, 46, 57, 0.2)' },
        horzLines: { color: 'rgba(42, 46, 57, 0.2)' },
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        borderColor: '#252F33',
        barSpacing: 8, 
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
      handleScale: {
        axisPressedMouseMove: {
          time: true,
          price: false, 
        },
      },
    });
    
    chartRef.current = chart;
    
    
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        const { clientWidth, clientHeight } = chartContainerRef.current;
        if (clientWidth > 0 && clientHeight > 0) {
          chartRef.current.resize(clientWidth, clientHeight);
        }
      }
    };
    
    window.addEventListener('resize', handleResize);
    
    
    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []); 
  
  
  useEffect(() => {
    if (!chartRef.current || !chartData || chartData.length === 0 || !selectedAsset) {
      return;
    }
    
    
    if (chartRef.current) {
      chartRef.current.remove();
    }
    
    
    if (!chartContainerRef.current) {
      return;
    }
    
    
    const { clientWidth, clientHeight } = chartContainerRef.current;
    
    if (clientWidth === 0 || clientHeight === 0) {
      return;
    }
    
    
    const chart = createChart(chartContainerRef.current, {
      width: clientWidth,
      height: clientHeight,
      layout: {
        background: { color: '#172124' },
        textColor: '#d1d4dc',
      },
      grid: {
        vertLines: { color: 'rgba(42, 46, 57, 0.2)' },
        horzLines: { color: 'rgba(42, 46, 57, 0.2)' },
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        borderColor: '#252F33',
        barSpacing: 8, 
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
      handleScale: {
        axisPressedMouseMove: {
          time: true,
          price: false, 
        },
      },
    });
    
    chartRef.current = chart;
    
    try {
      
      let mainSeries;
      
      
      let haData: CandlestickData[] = [];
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
            const prev = haData[i - 1] as {open: number, close: number};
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
      
      
      switch (chartType) {
        case 'candles':
          mainSeries = chartRef.current.addCandlestickSeries({
            upColor: '#36DE9A',
            downColor: '#FF5C5C',
            borderUpColor: '#1FC17B',
            borderDownColor: '#E85252',
            wickUpColor: '#1FC17B',
            wickDownColor: '#E85252',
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
          mainSeries = chartRef.current.addCandlestickSeries({
            upColor: '#36DE9A',
            downColor: '#FF5C5C',
            borderUpColor: '#1FC17B',
            borderDownColor: '#E85252',
            wickUpColor: '#1FC17B',
            wickDownColor: '#E85252',
          });
          
          
          mainSeries.setData(haData);
          break;
          
        case 'bars':
          mainSeries = chartRef.current.addBarSeries({
            upColor: '#36DE9A',
            downColor: '#FF5C5C',
            thinBars: false,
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
          mainSeries = chartRef.current.addLineSeries({
            color: '#36DE9A',
            lineWidth: 2,
            crosshairMarkerVisible: true,
            lastValueVisible: true,
            priceLineVisible: true,
          });
          
          
          mainSeries.setData(chartData.map(candle => ({
            time: candle.time as UTCTimestamp,
            value: candle.close
          })));
          break;
          
        case 'area':
          mainSeries = chartRef.current.addAreaSeries({
            topColor: 'rgba(54, 222, 154, 0.2)',
            bottomColor: 'rgba(54, 222, 154, 0.05)',
            lineColor: '#36DE9A',
            lineWidth: 2,
          });
          
          
          mainSeries.setData(chartData.map(candle => ({
            time: candle.time as UTCTimestamp,
            value: candle.close
          })));
          break;
      }
      
      
      if (showVolume) {
        
        const volumeSeries = chartRef.current.addHistogramSeries({
          color: '#26a69a',
          priceFormat: {
            type: 'volume',
          },
          priceScaleId: '' as any, 
        } as any);
        
        
        
        try {
          const volumeScaleApi = volumeSeries.priceScale && volumeSeries.priceScale();
          if (volumeScaleApi) {
            
            const api = volumeScaleApi as any;
            if (api.setHeight) {
              api.setHeight(100);
            }
            if (api.setMargins) {
              api.setMargins({
                top: 80,
                bottom: 0,
              });
            }
          }
        } catch (e) {
          console.warn("Volume scale configuration failed:", e);
        }
        
        
        const volumeData: HistogramData[] = chartData.map(candle => ({
          time: candle.time as UTCTimestamp,
          value: (candle.high - candle.low) * 100, 
          color: candle.close >= candle.open ? 'rgba(54, 222, 154, 0.5)' : 'rgba(255, 92, 92, 0.5)'
        }));
        
        volumeSeries.setData(volumeData);
      }
      
      
      if (showMA && chartData.length >= 20) {
        const maSeries = chartRef.current.addLineSeries({
          color: '#FFD166',
          lineWidth: 2,
          priceLineVisible: false,
          lastValueVisible: false,
        });
        
        
        const maData: LineData[] = [];
        const period = 20;
        
        for (let i = period - 1; i < chartData.length; i++) {
          let sum = 0;
          for (let j = 0; j < period; j++) {
            sum += chartData[i - j].close;
          }
          
          maData.push({
            time: chartData[i].time as UTCTimestamp,
            value: sum / period
          });
        }
        
        maSeries.setData(maData);
      }
      
      
      chartRef.current.timeScale().fitContent();
      
    } catch (error) {
      console.error("Error updating chart:", error);
    }
    
  }, [chartData, selectedAsset, chartType, showMA, showVolume]);
  
  
  const handleChartTypeChange = (type: 'candles' | 'bars' | 'line' | 'area' | 'heiken-ashi') => {
    setChartType(type);
  };
  
  
  const toggleMA = () => {
    setShowMA(prev => !prev);
  };
  
  
  const toggleVolume = () => {
    setShowVolume(prev => !prev);
  };
  
  return (
    <div className="relative h-full w-full bg-[#172124]">
      <div 
        ref={chartContainerRef} 
        className="h-full w-full chart-container" 
      />
      
      
      <div className="absolute top-4 left-4 right-4 flex flex-wrap justify-center items-center space-x-1 space-y-1 bg-[rgba(8,10,11,0.7)] p-2 rounded-lg z-10">
        <div className="flex flex-wrap justify-center gap-1 w-full">
          
          <button 
            onClick={() => handleChartTypeChange('candles')}
            className={`px-2 py-1 text-xs rounded-lg ${
              chartType === 'candles' ? 'bg-[#36DE9A] bg-opacity-20 text-[#36DE9A]' : 'bg-[rgba(8,10,11,0.7)] hover:bg-[#252F33]'
            }`}
          >
            Свечи
          </button>
          <button 
            onClick={() => handleChartTypeChange('heiken-ashi')}
            className={`px-2 py-1 text-xs rounded-lg ${
              chartType === 'heiken-ashi' ? 'bg-[#36DE9A] bg-opacity-20 text-[#36DE9A]' : 'bg-[rgba(8,10,11,0.7)] hover:bg-[#252F33]'
            }`}
          >
            Хейкен-Аши
          </button>
          <button 
            onClick={() => handleChartTypeChange('bars')}
            className={`px-2 py-1 text-xs rounded-lg ${
              chartType === 'bars' ? 'bg-[#36DE9A] bg-opacity-20 text-[#36DE9A]' : 'bg-[rgba(8,10,11,0.7)] hover:bg-[#252F33]'
            }`}
          >
            Бары
          </button>
          <button 
            onClick={() => handleChartTypeChange('line')}
            className={`px-2 py-1 text-xs rounded-lg ${
              chartType === 'line' ? 'bg-[#36DE9A] bg-opacity-20 text-[#36DE9A]' : 'bg-[rgba(8,10,11,0.7)] hover:bg-[#252F33]'
            }`}
          >
            Линейный
          </button>
          <button 
            onClick={() => handleChartTypeChange('area')}
            className={`px-2 py-1 text-xs rounded-lg ${
              chartType === 'area' ? 'bg-[#36DE9A] bg-opacity-20 text-[#36DE9A]' : 'bg-[rgba(8,10,11,0.7)] hover:bg-[#252F33]'
            }`}
          >
            Область
          </button>
          
          
          <button 
            onClick={toggleMA}
            className={`px-2 py-1 text-xs rounded-lg ${
              showMA ? 'bg-[#FFD166] bg-opacity-20 text-[#FFD166]' : 'bg-[rgba(8,10,11,0.7)] hover:bg-[#252F33]'
            }`}
          >
            MA-20
          </button>
          <button 
            onClick={toggleVolume}
            className={`px-2 py-1 text-xs rounded-lg ${
              showVolume ? 'bg-[#36DE9A] bg-opacity-20 text-[#36DE9A]' : 'bg-[rgba(8,10,11,0.7)] hover:bg-[#252F33]'
            }`}
          >
            Объем
          </button>
        </div>
      </div>
    </div>
  );
}