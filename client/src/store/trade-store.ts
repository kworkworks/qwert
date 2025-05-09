import { create } from 'zustand';
import { Asset, AccountType, ChartData, ChartTimeframe, TimeFrame, Trade, TradeDirection, User } from '@/lib/types';
import { getRandomChange } from '@/lib/utils';


// Симулятор данных для случаев, когда WebSocket недоступен
// Используем интервалы вместо WebSocket для обеспечения стабильной работы

// Глобальные переменные для отслеживания данных свечей
let lastMinuteTimestamp = 0;
let currentCandleData = {
  open: 0,
  high: 0,
  low: Number.MAX_VALUE,
  close: 0
};

// Интервал обновления данных активов (симуляция WebSocket)
let dataUpdateInterval: number | null = null;

// Функция для создания новых случайных цен для активов
function updateAssetPrices() {
  try {
    // Получаем текущее состояние хранилища
    const currentStore = useTradeStore.getState();
    
    // Проверяем, что у нас есть хранилище и массив активов
    if (!currentStore || !currentStore.assets || currentStore.assets.length === 0) {
      return; // Выходим из функции, если активов нет
    }
    
    // Создаем копию массива активов для обновления
    const updatedAssets = [...currentStore.assets].map(asset => {
      try {
        // Генерируем случайное изменение цены (небольшой процент)
        const volatility = 0.0003 + (Math.random() * 0.0005); // 0.03% - 0.08% изменения
        const direction = Math.random() > 0.5 ? 1 : -1; // Случайное направление
        const changePercent = volatility * direction;
        
        // Проверяем, что у актива есть текущая цена
        if (typeof asset.currentPrice !== 'number' || isNaN(asset.currentPrice)) {
          // Если нет текущей цены или она невалидна, устанавливаем значение по умолчанию
          asset.currentPrice = 100;
        }
        
        // Рассчитываем новую цену
        const previousPrice = asset.currentPrice;
        const newPrice = previousPrice * (1 + changePercent);
        
        // Рассчитываем изменение и процент изменения
        const priceChange = newPrice - previousPrice;
        const priceChangePercent = (priceChange / previousPrice) * 100;
        
        // Возвращаем обновленный объект актива
        return {
          ...asset,
          previousPrice: previousPrice,
          currentPrice: newPrice,
          priceChange: parseFloat(priceChange.toFixed(6)),
          priceChangePercent: parseFloat(priceChangePercent.toFixed(2))
        };
      } catch (assetError) {
        console.warn('Ошибка при обновлении актива:', asset.id, assetError);
        return asset; // Возвращаем исходный актив в случае ошибки
      }
    });
    
    // Проверяем, выбран ли какой-либо актив
    if (currentStore.selectedAsset) {
      // Находим обновленный выбранный актив
      const updatedSelectedAsset = updatedAssets.find(
        asset => asset.id === currentStore.selectedAsset?.id
      );
      
      if (updatedSelectedAsset) {
        const now = new Date();
        const currentMinute = Math.floor(now.getTime() / (60 * 1000));
        
        if (currentMinute !== lastMinuteTimestamp) {
          lastMinuteTimestamp = currentMinute;
          
          // Обновляем данные графика при смене минуты, если у нас есть метод updateChartData
          if (typeof currentStore.updateChartData === 'function') {
            currentStore.updateChartData();
          }
          
          // Сбрасываем данные текущей свечи
          currentCandleData = {
            open: updatedSelectedAsset.currentPrice,
            high: updatedSelectedAsset.currentPrice,
            low: updatedSelectedAsset.currentPrice,
            close: updatedSelectedAsset.currentPrice
          };
        } else {
          // Обновляем данные текущей свечи
          currentCandleData.high = Math.max(currentCandleData.high, updatedSelectedAsset.currentPrice);
          currentCandleData.low = Math.min(currentCandleData.low, updatedSelectedAsset.currentPrice);
          currentCandleData.close = updatedSelectedAsset.currentPrice;
        }
      }
    }
    
    // Обновляем состояние хранилища новыми ценами активов
    useTradeStore.setState({ assets: updatedAssets });
    
  } catch (error) {
    console.error('Ошибка при обновлении цен активов:', error);
  }
}

// Запускаем интервал обновления данных при запуске приложения
function startDataUpdates() {
  // Очищаем предыдущий интервал, если он был
  if (dataUpdateInterval) {
    window.clearInterval(dataUpdateInterval);
  }
  
  // Обновляем данные каждую секунду (1000 мс)
  dataUpdateInterval = window.setInterval(updateAssetPrices, 1000);
  
  console.log('Запущено автоматическое обновление данных активов');
}

// Инициализируем обновление данных только если не работаем в модальном окне
if (!window.location.href.includes('#')) {
  startDataUpdates();
}

interface TradeState {
  assets: Asset[];
  selectedAsset: Asset | null;
  currentUser: User | null;
  activeTimeframe: ChartTimeframe;
  
  // Сделки для реального счета
  trades: Trade[];
  activeTrades: Trade[];
  tradeHistory: Trade[];
  
  // Сделки для демо-счета
  demoTrades: Trade[];
  demoActiveTrades: Trade[];
  demoTradeHistory: Trade[];
  
  // Массивы сделок
  
  chartData: ChartData[];
  isModalOpen: boolean;
  pendingOrderDirection: TradeDirection | null;
  pendingOrderAmount: number;
  pendingOrderTimeframe: TimeFrame;
  pendingOrderTargetPrice: number | null;
  favoriteAssets: string[]; 
  
  selectAsset: (asset: Asset) => void;
  setTimeframe: (timeframe: ChartTimeframe) => void;
  createTrade: (direction: TradeDirection, amount: number, timeFrame: TimeFrame) => void;
  createPendingOrder: (direction: TradeDirection, amount: number, timeFrame: TimeFrame, targetPrice: number) => void;
  createScheduledOrder: (direction: TradeDirection, amount: number, timeFrame: TimeFrame, scheduledTime: Date) => void;
  toggleModal: () => void;
  setPendingOrderDirection: (direction: TradeDirection | null) => void;
  setPendingOrderAmount: (amount: number) => void;
  setPendingOrderTimeframe: (timeframe: TimeFrame) => void;
  setPendingOrderTargetPrice: (price: number | null) => void;
  updateChartData: () => void;
  updateActiveTrades: () => void;
  toggleFavoriteAsset: (assetId: string) => void; 
  switchAccountType: (accountType: AccountType) => void;
  updateSafeBalance: (amount: number, type: 'deposit' | 'withdraw') => boolean;
  updateUserBalance: () => Promise<void>;
}


// Используем пустой массив для initialAssets
const initialAssets: Asset[] = [];

// Не используем initialUser - получаем данные только с сервера
// Это предотвратит создание тестовых аккаунтов при инициализации

const generateChartData = (count: number, basePrice: number, timeframe: string = '1m'): ChartData[] => {
  // Проверяем, есть ли сохраненный SEED для генерации графика
  // Это обеспечит консистентность данных между перезагрузками страницы
  let seed = localStorage.getItem('chart_seed');
  if (!seed) {
    // Если seed не существует, генерируем новый и сохраняем
    seed = Math.random().toString();
    localStorage.setItem('chart_seed', seed);
  }
  
  // Преобразуем seed в число для использования в генерации
  const seedNum = parseFloat(seed);
  
  // Увеличиваем количество свечей (оригинальное значение умножаем на 3)
  const actualCount = count * 3;
  
  const data: ChartData[] = [];
  let lastClose = basePrice;
  
  // Определяем интервал времени для таймфрейма
  let timeStep = 60; // По умолчанию 1 минута (в секундах)
  
  switch (timeframe) {
    case '1m': timeStep = 60; break;      // 1 минута = 60 секунд
    case '3m': timeStep = 180; break;     // 3 минуты = 180 секунд
    case '5m': timeStep = 300; break;     // 5 минут = 300 секунд
    case '10m': timeStep = 600; break;    // 10 минут = 600 секунд
    case '30m': timeStep = 1800; break;   // 30 минут = 1800 секунд
    case '1h': timeStep = 3600; break;    // 1 час = 3600 секунд
    case '3h': timeStep = 10800; break;   // 3 часа = 10800 секунд
    case '6h': timeStep = 21600; break;   // 6 часов = 21600 секунд
    case '12h': timeStep = 43200; break;  // 12 часов = 43200 секунд
    case '1d': timeStep = 86400; break;   // 1 день = 86400 секунд
  }
  
  // Текущее время в секундах
  const now = Math.floor(Date.now() / 1000);
  
  // Рассчитываем время последней свечи, округляя вниз до ближайшего интервала
  const currentCandleTime = Math.floor(now / timeStep) * timeStep;
  
  // Функция для получения псевдослучайного числа на основе seed и индекса
  // Это обеспечит одинаковые значения при каждой генерации для того же seed
  const pseudoRandom = (index: number) => {
    const x = Math.sin(seedNum + index) * 10000;
    return x - Math.floor(x);
  };
  
  // Генерируем данные начиная с самой старой свечи и заканчивая текущей
  for (let i = 0; i < actualCount; i++) {
    // Рассчитываем время i-й свечи, начиная от текущей и идя назад
    // Это обеспечивает равномерные интервалы, соответствующие выбранному таймфрейму
    const time = currentCandleTime - ((actualCount - i) * timeStep);
    
    const open = lastClose;
    
    // Используем детерминированную генерацию на основе seed
    // для получения одинаковых данных при каждой загрузке страницы
    let change = pseudoRandom(i * 2) > 0.5 ? 1 : -1;
    
    // Уменьшаем волатильность для большей стабильности цен
    let volatility = pseudoRandom(i * 2 + 1) * 0.0005; 
    const close = open * (1 + (change * volatility));
    
    // Генерируем high и low с меньшим разбросом для реализма
    const wickSize = pseudoRandom(i * 2 + 2) * 0.001; 
    const high = Math.max(open, close) * (1 + wickSize);
    const low = Math.min(open, close) * (1 - wickSize);
    
    // Добавляем информацию об объеме для полноты данных
    const volume = Math.floor(pseudoRandom(i * 2 + 3) * 100) + 10;
    
    data.push({
      time, // Время свечи в формате Unix timestamp (секунды)
      open,
      high,
      low,
      close,
      volume // Добавляем объем
    });
    
    lastClose = close;
  }
  
  return data;
};


// Пустые массивы для инициализации - без тестовых данных
const initialTrades: Trade[] = [];
const initialActiveTrades: Trade[] = [];

// Загружаем сохраненные данные пользователя и сделок
const loadUserData = (): {
  savedUser?: User,
  savedTrades?: Trade[],
  savedActiveTrades?: Trade[],
  savedTradeHistory?: Trade[],
  savedTimeframe?: string,
  savedChartData?: {[key: string]: ChartData[]},
  savedSelectedAssetId?: string
} => {
  try {
    // Загружаем сохраненный таймфрейм
    const savedTimeframe = localStorage.getItem('activeTimeframe');
    
    // Загружаем данные пользователя
    const savedUserJson = localStorage.getItem('currentUser');
    const savedUser = savedUserJson ? JSON.parse(savedUserJson) : undefined;
    
    // Загружаем все сделки
    const savedTradesJson = localStorage.getItem('trades');
    const savedTrades = savedTradesJson ? JSON.parse(savedTradesJson) : undefined;
    
    // Загружаем сохраненные данные графиков
    const savedChartDataJson = localStorage.getItem('chartData');
    const savedChartData = savedChartDataJson ? JSON.parse(savedChartDataJson) : undefined;
    
    // Загружаем ID выбранного актива
    const savedSelectedAssetId = localStorage.getItem('selectedAssetId');
    
    // Подготавливаем дату для корректной десериализации
    if (savedTrades) {
      savedTrades.forEach((trade: any) => {
        if (trade.createdAt) trade.createdAt = new Date(trade.createdAt);
        if (trade.expiryTime) trade.expiryTime = new Date(trade.expiryTime);
        if (trade.scheduledTime) trade.scheduledTime = new Date(trade.scheduledTime);
        if (trade.openTime) trade.openTime = new Date(trade.openTime);
      });
    }
    
    // Фильтруем активные и завершенные сделки
    const savedActiveTrades = savedTrades ? 
      savedTrades.filter((trade: Trade) => trade.status === 'active' && !trade.isPending) : 
      undefined;
    
    const savedTradeHistory = savedTrades ? 
      savedTrades.filter((trade: Trade) => trade.status === 'win' || trade.status === 'loss') : 
      undefined;
    
    return {
      savedUser,
      savedTrades,
      savedActiveTrades,
      savedTradeHistory,
      savedTimeframe: savedTimeframe || undefined,
      savedChartData,
      savedSelectedAssetId: savedSelectedAssetId || undefined
    };
  } catch (error) {
    console.error('Ошибка загрузки данных из localStorage:', error);
    return {};
  }
};

// Import toast for notifications
import { toast } from "@/hooks/use-toast";

// Получаем сохраненные данные
const { 
  savedUser, 
  savedTrades, 
  savedActiveTrades, 
  savedTradeHistory,
  savedTimeframe,
  savedChartData,
  savedSelectedAssetId
} = loadUserData();

export const useTradeStore = create<TradeState>((set, get) => {
  
  // Загружаем активы с сервера сразу после инициализации хранилища
  const fetchAssetsFromServer = async () => {
    try {
      const response = await fetch('/api/assets');
      if (response.ok) {
        const assets = await response.json();
        console.log('Загружены реальные активы с сервера:', assets.length);
        
        // Проверяем формат данных и приводим к нужному типу если необходимо
        const formattedAssets = assets.map((asset: any) => {
          // Проверяем, что id - это строка, как ожидается в интерфейсе Asset
          const assetId = typeof asset.id === 'number' ? asset.id.toString() : asset.id;
          
          return {
            id: assetId,
            name: asset.name || 'Неизвестный актив',
            symbol: asset.symbol || 'Unknown',
            currentPrice: typeof asset.currentPrice === 'number' ? asset.currentPrice : asset.price || 0,
            previousPrice: typeof asset.previousPrice === 'number' ? asset.previousPrice : asset.currentPrice || 0,
            priceChange: typeof asset.priceChange === 'number' ? asset.priceChange : 0,
            priceChangePercent: typeof asset.priceChangePercent === 'number' ? asset.priceChangePercent : 0,
            type: asset.type || '',
            category: asset.category || '',
            isActive: asset.is_active || true,
            iconUrl: asset.icon_url || ''
          };
        });
        
        // Устанавливаем активы в хранилище
        if (formattedAssets && formattedAssets.length > 0) {
          // Определяем выбранный актив (или используем первый из списка)
          const selectedAssetId = localStorage.getItem('selectedAssetId');
          let selectedAsset = null;
          
          if (selectedAssetId) {
            selectedAsset = formattedAssets.find((asset: Asset) => asset.id === selectedAssetId);
          }
          
          if (!selectedAsset) {
            selectedAsset = formattedAssets[0];
          }
            
          set({ 
            assets: formattedAssets,
            selectedAsset: selectedAsset
          });
          
          console.log('Установлен выбранный актив:', selectedAsset.symbol);
          
          // Генерируем начальные данные графика для выбранного актива
          if (selectedAsset) {
            const newChartData = generateChartData(100, selectedAsset.currentPrice, get().activeTimeframe);
            set({ chartData: newChartData });
            
            // Сохраняем ID выбранного актива
            localStorage.setItem('selectedAssetId', selectedAsset.id);
          }
        } else {
          console.warn('Загружен пустой список активов с сервера');
        }
      } else {
        console.error('Ошибка при загрузке активов:', response.statusText);
      }
    } catch (error) {
      console.error('Не удалось загрузить активы с сервера:', error);
    }
  };
  
  // Запускаем загрузку активов с сервера
  fetchAssetsFromServer();
  
  // Создаем middleware для автосохранения в localStorage
  const saveToLocalStorage = (state: Partial<TradeState>) => {
    try {
      if (state.currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(state.currentUser));
      }
      
      if (state.trades) {
        localStorage.setItem('trades', JSON.stringify(state.trades));
      }
      
      if (state.activeTimeframe) {
        localStorage.setItem('activeTimeframe', state.activeTimeframe);
      }
      
      // Сохраняем данные графика
      if (state.chartData && state.selectedAsset) {
        // Получаем существующие данные графиков или создаем новый объект
        const savedChartDataJson = localStorage.getItem('chartData');
        const savedChartData = savedChartDataJson ? 
          JSON.parse(savedChartDataJson) : {};
          
        // Создаем ключ в формате "assetId_timeframe"
        const key = `${state.selectedAsset.id}_${state.activeTimeframe}`;
        
        // Сохраняем данные графика для текущего актива и таймфрейма
        savedChartData[key] = state.chartData;
        
        // Сохраняем обновленный объект
        localStorage.setItem('chartData', JSON.stringify(savedChartData));
        
        // Сохраняем ID текущего актива
        localStorage.setItem('selectedAssetId', state.selectedAsset.id);
      }
    } catch (error) {
      console.error('Ошибка сохранения в localStorage:', error);
    }
  };
  
  // Определяем начальный актив как null - будет установлен позже после загрузки с сервера
  const initialSelectedAsset = null;
    
  // Определяем таймфрейм (убрали 15m как значение по умолчанию)
  const initialTimeframe = savedTimeframe || '5m';
  
  // Создаем начальные пустые данные графика - будут заполнены после загрузки активов
  const initialChartData: ChartData[] = [];
  
  // Инициализация переменных для демо и турнирного счета удалена
  
  return {
  assets: initialAssets,
  selectedAsset: initialSelectedAsset,
  // Используем только сохраненного пользователя из localStorage
  currentUser: savedUser || null,
  activeTimeframe: initialTimeframe as ChartTimeframe,
  
  // Сделки для реального счета - только реальные данные, без тестовых
  trades: savedTrades || [],
  activeTrades: savedActiveTrades || [],
  tradeHistory: savedTradeHistory || [],
  
  // Сделки для демо и турнирного счета удалены
  demoTrades: [] as Trade[],
  demoActiveTrades: [] as Trade[],
  demoTradeHistory: [] as Trade[],
  
  chartData: initialChartData,
  isModalOpen: false,
  pendingOrderDirection: null,
  pendingOrderAmount: 100,
  pendingOrderTimeframe: '1m',
  pendingOrderTargetPrice: null,
  // Пустой список избранных активов
  favoriteAssets: [], 
  
  selectAsset: (asset) => {
    const { activeTimeframe, currentUser } = get();
    
    // Определяем текущий тип счета
    const accountType = currentUser?.currentAccountType || 'real';
    
    // Проверяем, есть ли сохраненные данные для этого актива, таймфрейма и типа счета
    try {
      const savedChartDataJson = localStorage.getItem('chartData');
      if (savedChartDataJson) {
        const savedChartData = JSON.parse(savedChartDataJson);
        
        // Формируем ключ для хранения данных графика
        const chartDataKey = `${asset.id}_${activeTimeframe}`;
        
        if (savedChartData && savedChartData[chartDataKey]) {
          // Если есть сохраненные данные, используем их
          set({ 
            selectedAsset: asset,
            chartData: savedChartData[chartDataKey]
          });
          // Сохраняем ID актива
          localStorage.setItem('selectedAssetId', asset.id);
          return;
        }
      }
    } catch (error) {
      console.error('Ошибка при поиске сохраненных данных графика:', error);
    }
    
    // Если нет сохраненных данных, генерируем новые
    // Для демо-счета генерируем график с немного другой волатильностью
    // чтобы обеспечить независимость котировок
    const newChartData = generateChartData(
      100, 
      asset.currentPrice, 
      activeTimeframe
    );
    
    const stateUpdate = { 
      selectedAsset: asset,
      chartData: newChartData
    };
    
    set(stateUpdate);
    
    // Сохраняем в localStorage с учетом типа счета
    try {
      const savedChartDataJson = localStorage.getItem('chartData');
      const savedChartData = savedChartDataJson ? JSON.parse(savedChartDataJson) : {};
      
      // Создаем ключ
      const chartDataKey = `${asset.id}_${activeTimeframe}`;
      
      // Сохраняем данные графика для текущего актива, таймфрейма и типа счета
      savedChartData[chartDataKey] = newChartData;
      
      // Сохраняем обновленный объект
      localStorage.setItem('chartData', JSON.stringify(savedChartData));
      
      // Сохраняем ID актива
      localStorage.setItem('selectedAssetId', asset.id);
      
      console.log(`Выбран актив ${asset.name} для реального счета`);
    } catch (error) {
      console.error('Ошибка при сохранении данных графика:', error);
    }
  },
  
  switchAccountType: (accountType: AccountType) => {
    const { currentUser, selectedAsset, activeTimeframe } = get();
    
    if (!currentUser) {
      console.error('Невозможно переключить тип счета: пользователь не определен');
      return;
    }
    
    console.log(`Переключаем тип счета на: ${accountType}`);
    
    // Обновляем тип счета в данных пользователя
    const updatedUser = {
      ...currentUser,
      currentAccountType: accountType,
      // Обновляем алиасы для совместимости
      current_account_type: accountType
    };
    
    // Обновляем состояние и сохраняем в localStorage
    set({ currentUser: updatedUser });
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    
    // После переключения типа счета, загружаем соответствующие данные графика
    if (selectedAsset) {
      try {
        const savedChartDataJson = localStorage.getItem('chartData');
        if (savedChartDataJson) {
          const savedChartData = JSON.parse(savedChartDataJson);
          
          // Формируем ключ
          const chartDataKey = `${selectedAsset.id}_${activeTimeframe}`;
          
          if (savedChartData && savedChartData[chartDataKey]) {
            // Если есть сохраненные данные, используем их
            set({ chartData: savedChartData[chartDataKey] });
          } else {
            // Если сохраненных данных нет, генерируем новые
            const newChartData = generateChartData(100, selectedAsset.currentPrice, activeTimeframe);
            set({ chartData: newChartData });
            
            // Сохраняем новые данные
            const updatedChartData = savedChartData || {};
            updatedChartData[chartDataKey] = newChartData;
            localStorage.setItem('chartData', JSON.stringify(updatedChartData));
          }
        }
      } catch (error) {
        console.error('Ошибка при загрузке данных графика для нового типа счета:', error);
      }
    }
    
    console.log(`Тип счета успешно изменен на: ${accountType}`);
  },
  
  setTimeframe: (timeframe) => {
    const { selectedAsset, currentUser } = get();
    
    if (!selectedAsset) {
      set({ activeTimeframe: timeframe });
      return;
    }
    
    // Определяем текущий тип счета
    const accountType = currentUser?.currentAccountType || 'real';
    
    // Проверяем, есть ли сохраненные данные для этого актива, таймфрейма и типа счета
    try {
      const savedChartDataJson = localStorage.getItem('chartData');
      if (savedChartDataJson) {
        const savedChartData = JSON.parse(savedChartDataJson);
        
        // Формируем ключ
        const chartDataKey = `${selectedAsset.id}_${timeframe}`;
        
        if (savedChartData && savedChartData[chartDataKey]) {
          // Если есть сохраненные данные, используем их
          set({ 
            activeTimeframe: timeframe,
            chartData: savedChartData[chartDataKey]
          });
          
          // Сохраняем выбранный таймфрейм в localStorage
          localStorage.setItem('activeTimeframe', timeframe);
          return;
        }
      }
    } catch (error) {
      console.error('Ошибка при поиске сохраненных данных графика:', error);
    }
    
    // Если нет сохраненных данных, генерируем новые
    const newChartData = generateChartData(100, selectedAsset.currentPrice, timeframe);
    const stateUpdate = { 
      activeTimeframe: timeframe,
      chartData: newChartData
    };
    
    set(stateUpdate);
    
    // Сохраняем выбранный таймфрейм и данные графика в localStorage
    try {
      localStorage.setItem('activeTimeframe', timeframe);
      
      // Получаем существующие данные графиков или создаем новый объект
      const savedChartDataJson = localStorage.getItem('chartData');
      const savedChartData = savedChartDataJson ? 
        JSON.parse(savedChartDataJson) : {};
        
      // Создаем ключ
      const chartDataKey = `${selectedAsset.id}_${timeframe}`;
      
      // Сохраняем данные графика для текущего актива, таймфрейма и типа счета
      savedChartData[chartDataKey] = newChartData;
      
      // Сохраняем обновленный объект
      localStorage.setItem('chartData', JSON.stringify(savedChartData));
      
      console.log(`Выбран таймфрейм ${timeframe} для реального счета`);
    } catch (error) {
      console.error('Ошибка сохранения данных в localStorage:', error);
    }
  },
  
  createTrade: (direction, amount, timeFrame) => {
    const { 
      selectedAsset, 
      currentUser, 
      assets, 
      // Все массивы сделок для разных типов счетов
      trades, 
      activeTrades, 
      demoTrades, 
      demoActiveTrades,
      // Турнирные счета удалены
    } = get();
    
    if (!selectedAsset || !currentUser) return;
    
    // Проверяем достаточность средств для совершения сделки
    const accountType = currentUser.currentAccountType;
    
    // Преобразуем real_balance в число для надежных расчетов
    let realBalance = 0;
    if (currentUser.real_balance !== undefined && currentUser.real_balance !== null) {
      realBalance = typeof currentUser.real_balance === 'string' 
        ? parseFloat(currentUser.real_balance)
        : currentUser.real_balance;
    }
    
    console.log(`Проверка баланса: Текущий баланс = ${realBalance}, Сумма сделки = ${amount}`);
    
    // Проверка с запасом, так как могут быть погрешности округления
    const minBuffer = 0.1; // Минимальный буфер для округления
    const hasEnoughBalance = realBalance >= (amount + minBuffer);
    
    if (!hasEnoughBalance) {
      toast({
        title: "Недостаточно средств",
        description: `На вашем счете недостаточно средств для совершения сделки на сумму ${amount}. Текущий баланс: ${realBalance.toFixed(2)}`,
        variant: "destructive"
      });
      return;
    }
    
    // Принудительно обновляем цены активов перед созданием сделки
    // чтобы гарантировать использование самой актуальной цены
    const updatedAssets = assets.map(asset => {
      if (asset.id === selectedAsset.id) {
        // Для выбранного актива используем текущую цену с минимальным изменением,
        // чтобы обеспечить реалистичность
        const newPrice = getRandomChange(asset.currentPrice, 0.0001); // меньшее изменение для точности
        return {
          ...asset,
          previousPrice: asset.currentPrice,
          currentPrice: newPrice,
          priceChange: newPrice - asset.currentPrice,
          priceChangePercent: ((newPrice - asset.currentPrice) / asset.currentPrice) * 100
        };
      }
      return asset;
    });
    
    // Получаем актуальную цену из обновленного массива
    const updatedAsset = updatedAssets.find(a => a.id === selectedAsset.id);
    const currentPrice = updatedAsset ? updatedAsset.currentPrice : selectedAsset.currentPrice;
    
    // Выводим информационное сообщение в консоль
    console.log(`Открываем сделку ${direction} по актуальной цене: ${currentPrice} (${accountType} счет)`);
    
    // Определяем время истечения сделки
    let expiryTime = new Date();
    switch (timeFrame) {
      case '5s': expiryTime = new Date(Date.now() + 5 * 1000); break;
      case '15s': expiryTime = new Date(Date.now() + 15 * 1000); break;
      case '30s': expiryTime = new Date(Date.now() + 30 * 1000); break;
      case '1m': expiryTime = new Date(Date.now() + 60 * 1000); break;
      case '5m': expiryTime = new Date(Date.now() + 5 * 60 * 1000); break;
      case '15m': expiryTime = new Date(Date.now() + 15 * 60 * 1000); break;
      case '1h': expiryTime = new Date(Date.now() + 60 * 60 * 1000); break;
      case '1d': expiryTime = new Date(Date.now() + 24 * 60 * 60 * 1000); break;
    }
    
    // Создаем новую сделку с самой актуальной рыночной ценой
    const newTrade: Trade = {
      id: Date.now().toString(),
      assetId: selectedAsset.id,
      assetName: selectedAsset.symbol,
      direction,
      amount,
      openPrice: currentPrice, // Фиксируем точную текущую цену
      closePrice: null,
      timeFrame,
      expiryTime,
      status: 'active',
      profit: null,
      isPending: false,
      openTime: new Date(), // Добавляем точное время открытия для отладки
      createdAt: new Date(),
      accountType: accountType // Добавляем тип счета, чтобы отслеживать на каком именно счете создана сделка
    };
    
    // Обновляем массив активов в стейте для сохранения точных цен
    // и инициализируем объект обновления состояния
    let stateUpdate: any = { assets: updatedAssets };
    
    // Обновляем массивы сделок и списываем средства с баланса
    stateUpdate.trades = [newTrade, ...trades];
    stateUpdate.activeTrades = [newTrade, ...activeTrades];
    // Преобразуем баланс в число для надежных расчетов при списании
    const newBalance = realBalance - amount;
    stateUpdate.currentUser = {
      ...currentUser,
      real_balance: newBalance
    };
    
    // Делаем запрос к серверу для обновления баланса
    fetch('/api/user/update-balance', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ newBalance })
    })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        console.log('Баланс успешно обновлен на сервере');
      } else {
        console.error('Ошибка обновления баланса на сервере:', data.error);
      }
    })
    .catch(error => {
      console.error('Ошибка при отправке запроса на обновление баланса:', error);
    });
    console.log(`Списываем ${amount} с реального счета. Остаток: ${currentUser.real_balance - amount}`);
    
    // Обновляем состояние и сохраняем в localStorage
    set(stateUpdate);
    saveToLocalStorage(stateUpdate);
  },
  
  createPendingOrder: (direction, amount, timeFrame, targetPrice) => {
    const { 
      selectedAsset, 
      currentUser, 
      trades,
      demoTrades 
    } = get();
    
    if (!selectedAsset || !currentUser) return;
    
    // Определяем текущий тип счета
    const accountType = currentUser.currentAccountType;
    const currentTrades = accountType === 'demo' ? demoTrades : trades;

    // Для отложенного ордера, цена открытия будет определена только при срабатывании
    // условия - когда рыночная цена достигает целевой цены
    console.log(`Создаем отложенный ордер по цене: ${targetPrice}, направление: ${direction}, счет: ${accountType}`);
    
    let expiryTime = new Date();
    switch (timeFrame) {
      case '5s': expiryTime = new Date(Date.now() + 5 * 1000); break;
      case '15s': expiryTime = new Date(Date.now() + 15 * 1000); break;
      case '30s': expiryTime = new Date(Date.now() + 30 * 1000); break;
      case '1m': expiryTime = new Date(Date.now() + 60 * 1000); break;
      case '5m': expiryTime = new Date(Date.now() + 5 * 60 * 1000); break;
      case '15m': expiryTime = new Date(Date.now() + 15 * 60 * 1000); break;
      case '1h': expiryTime = new Date(Date.now() + 60 * 60 * 1000); break;
      case '1d': expiryTime = new Date(Date.now() + 24 * 60 * 60 * 1000); break;
    }
    
    // Для ожидающих ордеров не устанавливаем openPrice
    // Когда ордер активируется, openPrice будет установлен на текущую рыночную цену
    const newPendingTrade: Trade = {
      id: Date.now().toString(),
      assetId: selectedAsset.id,
      assetName: selectedAsset.symbol,
      direction,
      amount,
      openPrice: null, // Цена открытия будет определена при активации
      closePrice: null,
      timeFrame,
      expiryTime,
      status: 'pending',
      profit: null,
      isPending: true,
      pendingType: 'price',
      createdAt: new Date(),
      targetPrice,
      accountType // Добавляем тип счета в сделку
    };
    
    // Создаем объект обновления состояния
    const stateUpdate = {
      trades: [newPendingTrade, ...trades],
      isModalOpen: false
    };
    
    set(stateUpdate);
    saveToLocalStorage(stateUpdate);
    
    console.log(`Отложенный ордер создан для реального счета`);
  },
  
  createScheduledOrder: (direction, amount, timeFrame, scheduledTime) => {
    const { 
      selectedAsset, 
      currentUser, 
      trades,
      demoTrades 
    } = get();
    
    if (!selectedAsset || !currentUser) return;
    
    // Определяем текущий тип счета
    const accountType = currentUser.currentAccountType;
    const currentTrades = accountType === 'demo' ? demoTrades : trades;
    
    console.log(`Создаем запланированный ордер на ${new Date(scheduledTime).toLocaleString()}, счет: ${accountType}`);
    
    let expiryTime = new Date(scheduledTime);
    switch (timeFrame) {
      case '5s': expiryTime = new Date(expiryTime.getTime() + 5 * 1000); break;
      case '15s': expiryTime = new Date(expiryTime.getTime() + 15 * 1000); break;
      case '30s': expiryTime = new Date(expiryTime.getTime() + 30 * 1000); break;
      case '1m': expiryTime = new Date(expiryTime.getTime() + 60 * 1000); break;
      case '5m': expiryTime = new Date(expiryTime.getTime() + 5 * 60 * 1000); break;
      case '15m': expiryTime = new Date(expiryTime.getTime() + 15 * 60 * 1000); break;
      case '1h': expiryTime = new Date(expiryTime.getTime() + 60 * 60 * 1000); break;
      case '1d': expiryTime = new Date(expiryTime.getTime() + 24 * 60 * 60 * 1000); break;
    }
    
    // Для отложенных ордеров openPrice будет null, так как фактическая цена открытия
    // будет определена только в момент активации ордера
    const newScheduledTrade: Trade = {
      id: Date.now().toString(),
      assetId: selectedAsset.id,
      assetName: selectedAsset.symbol,
      direction,
      amount,
      openPrice: null, // Цена открытия будет определена при активации
      closePrice: null,
      timeFrame,
      expiryTime,
      status: 'pending',
      profit: null,
      isPending: true,
      pendingType: 'time',
      scheduledTime,
      createdAt: new Date(),
      accountType // Добавляем тип счета в сделку
    };
    
    // Создаем объект обновления состояния
    const stateUpdate = {
      trades: [newScheduledTrade, ...trades],
      isModalOpen: false
    };
    
    set(stateUpdate);
    saveToLocalStorage(stateUpdate);
    
    console.log(`Запланированный ордер создан для реального счета`);
  },
  
  toggleModal: () => {
    set((state) => ({ 
      isModalOpen: !state.isModalOpen,
      pendingOrderDirection: null,
      pendingOrderTargetPrice: state.selectedAsset?.currentPrice || null
    }));
  },
  
  setPendingOrderDirection: (direction) => {
    set({ pendingOrderDirection: direction });
  },
  
  setPendingOrderAmount: (amount) => {
    set({ pendingOrderAmount: amount });
  },
  
  setPendingOrderTimeframe: (timeframe) => {
    set({ pendingOrderTimeframe: timeframe });
  },
  
  setPendingOrderTargetPrice: (price) => {
    set({ pendingOrderTargetPrice: price });
  },
  
  updateChartData: () => {
    const { chartData, selectedAsset, activeTimeframe, currentUser } = get();
    
    if (!selectedAsset) return;

    // Получаем тип счета
    const accountType = currentUser?.currentAccountType || 'real';
    
    // Всегда сохраняем данные графика
    const shouldSaveToStorage = true;
    
    // Получаем последнюю свечу
    const lastCandle = chartData[chartData.length - 1];
    
    // Определяем интервал времени для таймфрейма
    let timeStep = 60; // По умолчанию 1 минута (в секундах)
    
    switch (activeTimeframe) {
      case '1m': timeStep = 60; break;      // 1 минута = 60 секунд
      case '3m': timeStep = 180; break;     // 3 минуты = 180 секунд
      case '5m': timeStep = 300; break;     // 5 минут = 300 секунд
      case '10m': timeStep = 600; break;    // 10 минут = 600 секунд
      // Для 15m (удалено)
      case '30m': timeStep = 1800; break;   // 30 минут = 1800 секунд
      case '1h': timeStep = 3600; break;    // 1 час = 3600 секунд
      case '3h': timeStep = 10800; break;   // 3 часа = 10800 секунд
      case '6h': timeStep = 21600; break;   // 6 часов = 21600 секунд
      case '12h': timeStep = 43200; break;  // 12 часов = 43200 секунд
      case '1d': timeStep = 86400; break;   // 1 день = 86400 секунд
    }
    
    // Текущее время в секундах
    const now = Math.floor(Date.now() / 1000);
    
    // Рассчитываем время новой свечи исходя из таймфрейма
    // Округляем вниз до ближайшего интервала
    const candleTime = Math.floor(now / timeStep) * timeStep;
    
    // Проверяем, нужно ли создавать новую свечу или обновлять существующую
    if (lastCandle.time < candleTime) {
      // Если пришло время новой свечи, создаем новую
      console.log(`Создана новая свеча для таймфрейма ${activeTimeframe} (${timeStep} сек)`);
      
      const open = lastCandle.close;
      
      // Генерируем микроскопическое изменение цены для реализма (не более 0.01%)
      const close = getRandomChange(open, 0.0001);
      
      // Высокая и низкая цены также будут очень близко к открытию/закрытию
      const high = Math.max(open, close) * (1 + Math.random() * 0.0001);
      const low = Math.min(open, close) * (1 - Math.random() * 0.0001);
      
      // Создаем новую свечу и обновляем массив данных
      // Заменяем самую старую свечу в массиве на новую
      const newChartData = [...chartData.slice(1), {
        time: candleTime,
        open,
        high,
        low,
        close,
        volume: Math.floor(Math.random() * 1000) + 100 // Добавляем объем для отображения на графике
      }];
      
      // Обновляем данные
      set({
        chartData: newChartData,
        selectedAsset: {
          ...selectedAsset,
          previousPrice: selectedAsset.currentPrice,
          currentPrice: close,
          priceChange: close - selectedAsset.previousPrice,
          priceChangePercent: ((close - selectedAsset.previousPrice) / selectedAsset.previousPrice) * 100
        }
      });
      
      // Сохраняем обновленные данные в localStorage с учетом типа счета
      // Для демо-режима сохраняем данные реже, чтобы снизить нагрузку
      if (shouldSaveToStorage) {
        try {
          const savedChartDataJson = localStorage.getItem('chartData');
          let savedChartData = {};
          
          // Оптимизация разбора JSON - только если данные действительно существуют
          if (savedChartDataJson && savedChartDataJson.length > 2) {
            try {
              savedChartData = JSON.parse(savedChartDataJson);
            } catch (e) {
              // Если JSON невалидный, создаем новый объект
              savedChartData = {};
            }
          }
          
          // Формируем ключ для графика
          const chartDataKey = `${selectedAsset.id}_${activeTimeframe}`;
          
          // Сохраняем последние 100 свечей
          (savedChartData as any)[chartDataKey] = newChartData;
          
          // Лимитируем размер объекта в localStorage
          const allKeys = Object.keys(savedChartData);
          if (allKeys.length > 10) {  // Если слишком много ключей
            const keysToKeep = allKeys.filter(key => key.includes(`_${selectedAsset.id}_`));
            allKeys.forEach(key => {
              if (!keysToKeep.includes(key)) {
                delete (savedChartData as any)[key];
              }
            });
          }
          
          localStorage.setItem('chartData', JSON.stringify(savedChartData));
        } catch (error) {
          console.error('Ошибка сохранения данных графика в localStorage:', error);
        }
      }
      
      // Обновляем цены всех активов
      const allAssets = get().assets.map(asset => {
        if (asset.id === selectedAsset.id) {
          return {
            ...selectedAsset,
            currentPrice: close,
            previousPrice: selectedAsset.currentPrice,
            priceChange: close - selectedAsset.previousPrice,
            priceChangePercent: ((close - selectedAsset.previousPrice) / selectedAsset.previousPrice) * 100
          };
        }
        
        // Для остальных активов делаем небольшое изменение цены
        const newPrice = getRandomChange(asset.currentPrice, 0.0001);
        return {
          ...asset,
          previousPrice: asset.currentPrice,
          currentPrice: newPrice,
          priceChange: newPrice - asset.currentPrice,
          priceChangePercent: ((newPrice - asset.currentPrice) / asset.currentPrice) * 100
        };
      });
      
      // Обновляем массив активов
      set({ assets: allAssets });
    } else {
      // Если текущая свеча еще активна, обновляем ее данные
      const open = lastCandle.open;
      
      // Генерируем микроскопическое изменение цены для реализма (не более 0.01%)
      const close = getRandomChange(lastCandle.close, 0.00005);
      
      // Обновляем high и low в зависимости от новой цены закрытия
      const high = Math.max(lastCandle.high, close);
      const low = Math.min(lastCandle.low, close);
      
      // Обновляем только последнюю свечу
      const updatedLastCandle = {
        ...lastCandle,
        high,
        low,
        close
      };
      
      // Заменяем последнюю свечу в массиве
      const updatedChartData = [...chartData.slice(0, -1), updatedLastCandle];
      
      // Создаем обновленный выбранный актив
      const updatedSelectedAsset = {
        ...selectedAsset,
        previousPrice: selectedAsset.currentPrice,
        currentPrice: close,
        priceChange: close - selectedAsset.previousPrice,
        priceChangePercent: ((close - selectedAsset.previousPrice) / selectedAsset.previousPrice) * 100
      };
      
      // Обновляем все активы
      const updatedAllAssets = get().assets.map(asset => {
        if (asset.id === selectedAsset.id) {
          return updatedSelectedAsset;
        }
        
        // Для остальных активов делаем небольшое изменение цены
        const newPrice = getRandomChange(asset.currentPrice, 0.0001);
        return {
          ...asset,
          previousPrice: asset.currentPrice,
          currentPrice: newPrice,
          priceChange: newPrice - asset.currentPrice,
          priceChangePercent: ((newPrice - asset.currentPrice) / asset.currentPrice) * 100
        };
      });
      
      // Обновляем состояние
      set({
        chartData: updatedChartData,
        selectedAsset: updatedSelectedAsset,
        assets: updatedAllAssets
      });
      
      // Сохраняем обновленные данные в localStorage с учетом типа счета
      try {
        const currentUser = get().currentUser;
        const accountType = currentUser?.currentAccountType || 'real';
        
        const savedChartDataJson = localStorage.getItem('chartData');
        const savedChartData = savedChartDataJson ? 
          JSON.parse(savedChartDataJson) : {};
          
        // Формируем ключ для графика
        const chartDataKey = `${selectedAsset.id}_${activeTimeframe}`;
          
        savedChartData[chartDataKey] = updatedChartData;
        localStorage.setItem('chartData', JSON.stringify(savedChartData));
      } catch (error) {
        console.error('Ошибка сохранения данных графика в localStorage:', error);
      }
    }
  },
  
  toggleFavoriteAsset: (assetId: string) => {
    const favoriteAssets = get().favoriteAssets;
    
    
    if (favoriteAssets.includes(assetId)) {
      set({ favoriteAssets: favoriteAssets.filter(id => id !== assetId) });
    } else {
      set({ favoriteAssets: [...favoriteAssets, assetId] });
    }
  },
  
  // Второе объявление switchAccountType удалено для устранения дублирования
  updateUserDemoBalance: (amount: number) => {
    const { currentUser } = get();
    
    if (!currentUser) return;
    
    // Обновляем демо-баланс пользователя
    const updatedUser = {
      ...currentUser,
      demoBalance: amount,
      demo_balance: amount // Обновляем также snake_case версию для совместимости
    };
    
    // Устанавливаем обновленные данные пользователя
    set({ currentUser: updatedUser });
    
    // Сохраняем изменения в localStorage
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    
    console.log(`Демо-баланс обновлен: $${amount}`);
  },
  
  updateSafeBalance: (amount: number, type: 'deposit' | 'withdraw') => {
    const { currentUser } = get();
    
    if (!currentUser) return false;
    
    // Проверяем доступность средств
    if (type === 'deposit') {
      // Перевод средств из основного баланса в сейф
      if (currentUser.balance < amount) {
        console.error('Недостаточно средств на основном балансе');
        return false;
      }
      
      // Обновляем баланс пользователя (уменьшаем основной, увеличиваем сейф)
      const updatedUser = {
        ...currentUser,
        balance: currentUser.balance - amount,
        safeBalance: (currentUser.safeBalance || 0) + amount
      };
      
      // Обновляем хранилище
      set({ currentUser: updatedUser });
      
      // Сохраняем в localStorage
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      
      console.log(`Переведено ${amount} в сейф. Новый баланс сейфа: ${updatedUser.safeBalance}`);
      return true;
      
    } else if (type === 'withdraw') {
      // Вывод средств из сейфа на основной баланс
      if (!currentUser.safeBalance || currentUser.safeBalance < amount) {
        console.error('Недостаточно средств в сейфе');
        return false;
      }
      
      // Обновляем баланс пользователя (увеличиваем основной, уменьшаем сейф)
      const updatedUser = {
        ...currentUser,
        balance: currentUser.balance + amount,
        safeBalance: currentUser.safeBalance - amount
      };
      
      // Обновляем хранилище
      set({ currentUser: updatedUser });
      
      // Сохраняем в localStorage
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      
      console.log(`Выведено ${amount} из сейфа. Новый баланс сейфа: ${updatedUser.safeBalance}`);
      return true;
    }
    
    return false;
  },
  
  // Обновление баланса пользователя из API
  updateUserBalance: async () => {
    const { currentUser } = get();
    if (!currentUser) return;
    
    try {
      // Получаем свежие данные пользователя с сервера
      const response = await fetch(`/api/v2/users/${currentUser.id}`);
      
      if (response.ok) {
        const userData = await response.json();
        console.log('Получены обновленные данные пользователя:', userData);
        
        // Обновляем пользователя в хранилище
        set({
          currentUser: {
            ...currentUser,
            balance: userData.real_balance || currentUser.balance,
            demoBalance: userData.demo_balance || currentUser.demoBalance,
            tournamentBalance: userData.tournament_balance || currentUser.tournamentBalance
          }
        });
        
        // Сохраняем в localStorage
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Выводим информационное сообщение о пополнении, если баланс увеличился
        if (userData.real_balance > currentUser.balance) {
          toast({
            title: "Баланс обновлен",
            description: `Ваш баланс успешно обновлен`,
          });
        }
        
        return userData;
      } else {
        console.error('Ошибка при обновлении баланса:', response.statusText);
      }
    } catch (error) {
      console.error('Ошибка при обновлении баланса пользователя:', error);
    }
  },
  
  updateActiveTrades: () => {
    const { 
      activeTrades, 
      trades, 
      demoActiveTrades, 
      demoTrades, 
      demoTradeHistory,
      tradeHistory, 
      currentUser, 
      assets 
    } = get();
    const now = new Date();
    
    if (!currentUser) return;
    
    // Текущий тип счета - определяет логику обработки сделок
    const accountType = currentUser.currentAccountType;
    
    // Принудительно обновляем цены для каждого актива, чтобы гарантировать точность
    // при активации отложенных ордеров
    const updatedAssets = assets.map(asset => {
      // Используем минимальное изменение цены для реалистичности
      const newPrice = getRandomChange(asset.currentPrice, 0.0001);
      return {
        ...asset,
        previousPrice: asset.currentPrice,
        currentPrice: newPrice,
        priceChange: newPrice - asset.currentPrice,
        priceChangePercent: ((newPrice - asset.currentPrice) / asset.currentPrice) * 100
      };
    });
    
    // Используем обновленные активы для всех дальнейших операций
    set({ assets: updatedAssets });
    
    let updatedUser = { ...currentUser };
    let pendingTrades = trades.filter(trade => trade.isPending);
    let newActivatedTrades: Trade[] = [];
    
    
    const priceTriggeredTrades = pendingTrades.filter(trade => 
      trade.isPending && 
      trade.pendingType === 'price' && 
      trade.status === 'pending'
    );
    
    for (const trade of priceTriggeredTrades) {
      const asset = get().assets.find(a => a.id === trade.assetId);
      if (!asset) continue;
      
      
      if (
        (trade.direction === 'up' && asset.currentPrice >= (trade.targetPrice || 0)) ||
        (trade.direction === 'down' && asset.currentPrice <= (trade.targetPrice || 0))
      ) {
        
        let expiryTime = new Date();
        switch (trade.timeFrame) {
          case '5s': expiryTime = new Date(Date.now() + 5 * 1000); break;
          case '15s': expiryTime = new Date(Date.now() + 15 * 1000); break;
          case '30s': expiryTime = new Date(Date.now() + 30 * 1000); break;
          case '1m': expiryTime = new Date(Date.now() + 60 * 1000); break;
          case '5m': expiryTime = new Date(Date.now() + 5 * 60 * 1000); break;
          case '15m': expiryTime = new Date(Date.now() + 15 * 60 * 1000); break;
          case '1h': expiryTime = new Date(Date.now() + 60 * 60 * 1000); break;
          case '1d': expiryTime = new Date(Date.now() + 24 * 60 * 60 * 1000); break;
        }
        
        
        const activeTrade: Trade = {
          ...trade,
          status: 'active',
          isPending: false,
          openPrice: asset.currentPrice,
          expiryTime
        };
        
        newActivatedTrades.push(activeTrade);
        
        
        // Обновляем баланс в зависимости от текущего типа счета
        if (accountType === 'demo') {
          updatedUser = {
            ...updatedUser,
            demoBalance: (updatedUser.demoBalance || 0) - trade.amount
          };
          console.log(`Активирован отложенный ордер. Списано ${trade.amount} с демо-счета.`);
        } else {
          updatedUser = {
            ...updatedUser,
            balance: updatedUser.balance - trade.amount
          };
          console.log(`Активирован отложенный ордер. Списано ${trade.amount} с реального счета.`);
        }
      }
    }
    
    
    const timeTriggeredTrades = pendingTrades.filter(trade => 
      trade.isPending && 
      trade.pendingType === 'time' && 
      trade.status === 'pending' && 
      trade.scheduledTime && 
      trade.scheduledTime <= now
    );
    
    for (const trade of timeTriggeredTrades) {
      const asset = get().assets.find(a => a.id === trade.assetId);
      if (!asset) continue;
      
      
      let expiryTime = new Date();
      switch (trade.timeFrame) {
        case '5s': expiryTime = new Date(Date.now() + 5 * 1000); break;
        case '15s': expiryTime = new Date(Date.now() + 15 * 1000); break;
        case '30s': expiryTime = new Date(Date.now() + 30 * 1000); break;
        case '1m': expiryTime = new Date(Date.now() + 60 * 1000); break;
        case '5m': expiryTime = new Date(Date.now() + 5 * 60 * 1000); break;
        case '15m': expiryTime = new Date(Date.now() + 15 * 60 * 1000); break;
        case '1h': expiryTime = new Date(Date.now() + 60 * 60 * 1000); break;
        case '1d': expiryTime = new Date(Date.now() + 24 * 60 * 60 * 1000); break;
      }
      
      
      const activeTrade: Trade = {
        ...trade,
        status: 'active',
        isPending: false,
        openPrice: asset.currentPrice,
        expiryTime
      };
      
      newActivatedTrades.push(activeTrade);
      
      
      // Обновляем баланс в зависимости от текущего типа счета
      if (accountType === 'demo') {
        updatedUser = {
          ...updatedUser,
          demoBalance: (updatedUser.demoBalance || 0) - trade.amount
        };
        console.log(`Активирован запланированный ордер. Списано ${trade.amount} с демо-счета.`);
      } else {
        updatedUser = {
          ...updatedUser,
          balance: updatedUser.balance - trade.amount
        };
        console.log(`Активирован запланированный ордер. Списано ${trade.amount} с реального счета.`);
      }
    }
    
    // Выбираем правильный массив активных сделок и истории в зависимости от типа счета
    const currentActiveTrades = accountType === 'demo' ? demoActiveTrades : activeTrades;
    const currentTradeHistory = accountType === 'demo' ? demoTradeHistory : tradeHistory;
    const currentTrades = accountType === 'demo' ? demoTrades : trades;
    
    // Обрабатываем активные сделки для текущего типа счета
    const { newActiveTrades, newCompletedTrades } = currentActiveTrades.reduce(
      (acc, trade) => {
        if (trade.expiryTime <= now && trade.status === 'active') {
          
          const asset = get().assets.find(a => a.id === trade.assetId);
          if (!asset) return acc;
          
          const currentPrice = asset.currentPrice;
          let profit = 0;
          let status: 'win' | 'loss' = 'loss';
          
          
          // Если openPrice равен null, сравнение не имеет смысла
          // Эта ситуация не должна происходить для активных сделок, но добавляем проверку
          // Обрабатываем случай, если openPrice равен null (что не должно происходить для активных сделок)
          // Для защиты от ошибок используем значение 0, но также заносим в консоль предупреждение
          const tradeOpenPrice = trade.openPrice;
          
          if (tradeOpenPrice === null) {
            console.error(`ОШИБКА: Активная сделка ${trade.id} не имеет цены открытия!`);
            return acc; // Пропускаем эту сделку
          }
          
          if (
            (trade.direction === 'up' && currentPrice > tradeOpenPrice) ||
            (trade.direction === 'down' && currentPrice < tradeOpenPrice)
          ) {
            
            profit = trade.amount * 0.87; 
            status = 'win';
            
            
            // Определяем, на какой счет зачислять выигрыш в зависимости от типа счета
            if (accountType === 'demo') {
              updatedUser = {
                ...updatedUser,
                demoBalance: (updatedUser.demoBalance || 0) + trade.amount + profit,
                successTrades: updatedUser.successTrades + 1,
                totalTrades: updatedUser.totalTrades + 1,
                totalProfit: updatedUser.totalProfit + profit,
                winRate: Math.round((updatedUser.successTrades + 1) / (updatedUser.totalTrades + 1) * 100)
              };
              console.log(`Зачисляем выигрыш ${trade.amount + profit} на демо-счет`);
            // Турнирный счет удален
            } else {
              // Реальный счет
              updatedUser = {
                ...updatedUser,
                balance: updatedUser.balance + trade.amount + profit,
                successTrades: updatedUser.successTrades + 1,
                totalTrades: updatedUser.totalTrades + 1,
                totalProfit: updatedUser.totalProfit + profit,
                winRate: Math.round((updatedUser.successTrades + 1) / (updatedUser.totalTrades + 1) * 100)
              };
              console.log(`Зачисляем выигрыш ${trade.amount + profit} на реальный счет`);
            }
          } else {
            
            profit = -trade.amount;
            status = 'loss';
            
            // Проигрыш не изменяет баланс, так как он уже был списан при открытии сделки
            // Но обновляем статистику в зависимости от типа счета
            updatedUser = {
              ...updatedUser,
              totalTrades: updatedUser.totalTrades + 1,
              totalProfit: updatedUser.totalProfit + profit,
              winRate: Math.round(updatedUser.successTrades / (updatedUser.totalTrades + 1) * 100)
            };
            
            console.log(`Сделка #${trade.id} закрыта. Результат: проигрыш на счете ${accountType}`);
          }
          
          
          const completedTrade: Trade = {
            ...trade,
            status,
            closePrice: currentPrice,
            profit
          };
          
          acc.newCompletedTrades.push(completedTrade);
        } else {
          
          acc.newActiveTrades.push(trade);
        }
        
        return acc;
      },
      { newActiveTrades: [] as Trade[], newCompletedTrades: [] as Trade[] }
    );
    
    
    const updatedPendingTrades = pendingTrades.filter(trade => 
      !newActivatedTrades.some(activeTrade => activeTrade.id === trade.id)
    );
    
    
    const updatedActiveTrades = [...newActiveTrades, ...newActivatedTrades];
    
    
    const allUpdatedTrades = [
      ...updatedActiveTrades, 
      ...updatedPendingTrades, 
      ...tradeHistory, 
      ...newCompletedTrades
    ];
    
    
    // Собираем правильные массивы сделок в зависимости от типа счета
    const allDemoUpdatedTrades = accountType === 'demo' ? [
      ...updatedActiveTrades, 
      ...updatedPendingTrades, 
      ...currentTradeHistory, 
      ...newCompletedTrades
    ] : [];

    const allRealUpdatedTrades = accountType !== 'demo' ? [
      ...updatedActiveTrades, 
      ...updatedPendingTrades, 
      ...currentTradeHistory, 
      ...newCompletedTrades
    ] : [];

    if (newCompletedTrades.length > 0 || newActivatedTrades.length > 0) {
      // Создаем объект обновления состояния в зависимости от текущего режима
      const stateUpdate = accountType === 'demo' ? {
        // Обновление для демо-счета
        demoActiveTrades: updatedActiveTrades,
        demoTradeHistory: [...newCompletedTrades, ...demoTradeHistory],
        demoTrades: allDemoUpdatedTrades,
        currentUser: updatedUser
      } : {
        // Обновление для реального счета
        activeTrades: updatedActiveTrades,
        tradeHistory: [...newCompletedTrades, ...tradeHistory],
        trades: allRealUpdatedTrades,
        currentUser: updatedUser
      };
      
      set(stateUpdate);
      saveToLocalStorage(stateUpdate);
      
      console.log(`Обновлены сделки для режима: ${accountType}`); 
    }
  }
}
});
