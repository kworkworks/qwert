import { createChart, Chart } from '@devexperts/dxcharts-lite';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useTradeStore } from '@/store/trade-store';
import { ChartTimeframe } from '@/lib/types';

interface DXChartProps {
  timeframe: ChartTimeframe;
  chartType?: 'candles' | 'bars' | 'line' | 'area' | 'heiken-ashi';
  activeIndicators?: string[];
  indicatorSettings?: Record<string, any>;
  autoScroll?: boolean;
  onAutoScrollChange?: (enabled: boolean) => void;
}

/**
 * Функция для преобразования типа графика в формат, понятный DXCharts
 */
function chartTypeToDXChartType(chartType: string): 'candle' | 'line' | 'area' | 'bar' {
  switch (chartType) {
    case 'candles':
    case 'heiken-ashi':
      return 'candle'; // Правильное название для свечного графика в DXCharts - 'candle', а не 'candles'
    case 'line':
      return 'line';
    case 'area':
      return 'area';
    case 'bars':
      return 'bar';
    default:
      return 'candle';
  }
}

/**
 * Компонент DXChart использует библиотеку @devexperts/dxcharts-lite
 * для отображения графиков цен финансовых инструментов
 */
export default function DXChart({ 
  timeframe,
  chartType = 'candles',
  activeIndicators = [],
  indicatorSettings = {},
  autoScroll = true,
  onAutoScrollChange
}: DXChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<Chart | null>(null);
  const [chartInitialized, setChartInitialized] = useState(false);
  
  const { chartData, selectedAsset, activeTrades } = useTradeStore();
  
  // Преобразование данных для DXCharts с правильными ID и форматом
  const formatDataForDXCharts = () => {
    if (!chartData || chartData.length === 0) return [];
    
    return chartData.map((candle, index) => ({
      id: `candle_${index}`, // Добавляем уникальный ID для каждой свечи
      timestamp: candle.time, // Время свечи
      open: candle.open,
      high: candle.high,
      low: candle.low,
      close: candle.close,
      volume: candle.volume || 0
    }));
  };
  
  // Инициализация графика
  useEffect(() => {
    if (!chartContainerRef.current || !chartData || chartData.length === 0) {
      return;
    }
    
    // Очищаем предыдущий график при необходимости
    if (chartRef.current) {
      chartContainerRef.current.innerHTML = '';
      chartRef.current = null;
      setChartInitialized(false);
    }
    
    try {
      // Создаем новый график с настройками DXCharts
      const chart = createChart(chartContainerRef.current, {
        components: {
          chart: {
            type: chartTypeToDXChartType(chartType),
            disableWatermark: true, // Отключаем водяной знак
            scaleMode: {
              autoScale: false // Отключаем автоматическое масштабирование
            }
          },
          yAxis: {
            visible: true,
            labels: {
              formatter: (value: number) => value.toFixed(4),
            },
            scaleMode: {
              autoScale: false, // Отключаем автомасштабирование оси Y
              fixedRange: false // Разрешаем пользователю изменять масштаб
            }
          },
          xAxis: {
            visible: true,
            scaleMode: {
              autoScale: false // Отключаем автомасштабирование оси X
            }
          },
          crossTool: {
            type: 'cross',
            xLabel: {
              visible: true,
            },
            yLabel: {
              visible: true,
            }
          },
          volumes: {
            visible: true,
            scaleMode: {
              autoScale: false // Отключаем автомасштабирование объемов
            }
          }
        },
        colors: {
          background: '#151924',
          grid: 'rgba(255, 255, 255, 0.06)',
          // Настройки для свечного графика
          candle: {
            upCapColor: '#36DE9A',
            upBarColor: '#36DE9A',
            downCapColor: '#FF5C5C',
            downBarColor: '#FF5C5C',
          },
          // Настройки для гистограммы объема
          volume: {
            upBarColor: 'rgba(54, 222, 154, 0.5)',
            downBarColor: 'rgba(255, 92, 92, 0.5)',
          },
          // Настройки для перекрестия
          crossTool: {
            lineColor: 'rgba(255, 255, 255, 0.4)',
            labelBoxColor: '#1E222F',
            labelTextColor: '#ffffff',
          }
        },
        // Настройки сохранения состояния при обновлении данных
        dataUpdating: {
          preserveUserScale: true // Сохраняем пользовательский масштаб
        }
      });
      
      // Устанавливаем данные свечей
      const formattedData = formatDataForDXCharts();
      chart.setData({
        candles: formattedData,
        instrument: {
          symbol: selectedAsset?.symbol || 'EUR/USD',
          description: selectedAsset?.name || 'Euro/US Dollar'
        }
      });
      
      // Сохраняем ссылку на график для дальнейшего использования
      chartRef.current = chart;
      setChartInitialized(true);
      
      // Автоскролл или показ всего графика
      if (autoScroll) {
        // DXCharts автоматически скроллит к последним данным
      } else {
        // В DXCharts нет прямого аналога fitContent, но можно отрегулировать масштаб
        chart.setAutoScale(true);
      }
      
      // Изменение типа графика
      chart.setChartType(chartTypeToDXChartType(chartType));
      
      // Добавление индикаторов 
      // Примечание: Реализация индикаторов в DXCharts отличается 
      // от LightweightCharts и требует дополнительной настройки
      if (activeIndicators.length > 0) {
        console.log('Применение индикаторов для DXCharts...');
        // Здесь будет код для добавления индикаторов
      }
      
      // Обработчик изменения размера окна
      const handleResize = () => {
        if (chartRef.current && chartContainerRef.current) {
          // DXCharts автоматически адаптируется к изменению размера контейнера
        }
      };
      
      window.addEventListener('resize', handleResize);
      
      return () => {
        window.removeEventListener('resize', handleResize);
        if (chartRef.current) {
          chartContainerRef.current!.innerHTML = '';
          chartRef.current = null;
        }
      };
    } catch (error) {
      console.error('Ошибка при инициализации DXCharts:', error);
    }
  }, [chartData, chartType, selectedAsset, timeframe, autoScroll, activeIndicators]);
  
  // Создаем ссылки для хранения состояния
  const lastChartDataRef = useRef(chartData);
  const viewStateRef = useRef<any>(null);
  
  // Таймеры для управления обновлениями
  const updateTimerRef = useRef<NodeJS.Timeout | null>(null);
  const throttleUpdateRef = useRef<boolean>(false);
  
  // Обновляем только последнюю свечу, а не весь набор данных
  const updateLastCandle = useCallback(() => {
    if (!chartRef.current || !chartInitialized || !chartData || chartData.length === 0 || 
        !lastChartDataRef.current || lastChartDataRef.current.length === 0) {
      return;
    }
    
    try {
      // Получаем только последнюю свечу
      const lastCandle = chartData[chartData.length - 1];
      const lastCandleFromRef = lastChartDataRef.current[lastChartDataRef.current.length - 1];
      
      // Обновляем только если изменилась последняя свеча
      if (lastCandle.time === lastCandleFromRef.time) {
        // Проверяем, действительно ли изменились данные
        if (lastCandle.close !== lastCandleFromRef.close || 
            lastCandle.high !== lastCandleFromRef.high || 
            lastCandle.low !== lastCandleFromRef.low) {
          
          // Создаем копию текущих данных
          const updatedChartData = [...lastChartDataRef.current];
          
          // Заменяем только последнюю свечу
          updatedChartData[updatedChartData.length - 1] = lastCandle;
          
          // Форматируем данные для графика
          const formattedData = updatedChartData.map((candle, index) => ({
            id: `candle_${index}`,
            timestamp: candle.time,
            open: candle.open,
            high: candle.high,
            low: candle.low,
            close: candle.close,
            volume: candle.volume || 0
          }));
          
          // Обновляем данные без мигания
          chartRef.current.updateData({
            candles: formattedData,
            instrument: {
              symbol: selectedAsset?.symbol || 'EUR/USD',
              description: selectedAsset?.name || 'Euro/US Dollar'
            }
          });
          
          // Обновляем ссылку на текущие данные
          lastChartDataRef.current = [...chartData];
        }
      } else {
        // Если добавилась новая свеча, обновляем все данные
        const formattedData = formatDataForDXCharts();
        
        // Обновляем данные графика
        chartRef.current.updateData({
          candles: formattedData,
          instrument: {
            symbol: selectedAsset?.symbol || 'EUR/USD',
            description: selectedAsset?.name || 'Euro/US Dollar'
          }
        });
        
        // Обновляем ссылку на текущие данные
        lastChartDataRef.current = [...chartData];
      }
    } catch (error) {
      console.error('Ошибка при обновлении данных DXCharts:', error);
    }
  }, [chartData, chartInitialized, selectedAsset]);
  
  // Обновление данных с ограничением частоты (throttling)
  useEffect(() => {
    if (!chartRef.current || !chartInitialized || !chartData || chartData.length === 0) {
      return;
    }
    
    // Если уже запланировано обновление, не создаем новое
    if (throttleUpdateRef.current) {
      return;
    }
    
    // Устанавливаем флаг, что обновление запланировано
    throttleUpdateRef.current = true;
    
    // Планируем обновление через минимальный интервал
    updateTimerRef.current = setTimeout(() => {
      updateLastCandle();
      // Сбрасываем флаг
      throttleUpdateRef.current = false;
    }, 1000); // Интервал 1 секунда для предотвращения мигания
    
    // Очистка таймера при размонтировании
    return () => {
      if (updateTimerRef.current) {
        clearTimeout(updateTimerRef.current);
      }
    };
  }, [chartData, chartInitialized, selectedAsset]);
  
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