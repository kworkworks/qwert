import { useState, useEffect, useRef, Fragment } from 'react';
import { X, Search, Award, TrendingUp, Users, BarChart4, User, ChevronRight, Calendar, Clock, BarChart2, Copy, CheckCheck, AlertTriangle, Loader, RefreshCw } from 'lucide-react';
import { useTradeStore } from '@/store/trade-store';
import { formatCurrency, formatPercent } from '@/lib/utils';
import { cn } from "@/lib/utils";
import CopySettingsModal, { CopySettings } from './copy-settings-modal';
import { motion, AnimatePresence } from 'framer-motion';

interface SocialTradingModalProps {
  isOpen: boolean;
  onClose: () => void;
  anchorRef?: React.RefObject<HTMLElement>;
}

// Типы для социальной торговли
interface TopTrader {
  id: string;
  username: string;
  avatar?: string;
  winRate: number;
  profit: number;
  followers: number;
  trades: number;
  // Внутренний ID для работы с API
  internalId: number;
}

interface TopTrade {
  id: string;
  traderId: string;
  traderName: string;
  asset: string;
  direction: 'up' | 'down';
  amount: number;
  profit: number;
  profitPercent: number;
  date: Date;
}

// Тип для подписки (копирования)
interface Subscription {
  id: string;
  traderId: string;
  traderName: string;
  avatar?: string;
  startDate: Date;
  settings: CopySettings;
}

export default function SocialTradingModal({ isOpen, onClose, anchorRef }: SocialTradingModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'top' | 'trades' | 'search' | 'subscriptions'>('top');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFollowingList, setIsFollowingList] = useState(false);
  const [selectedTraderId, setSelectedTraderId] = useState<string | null>(null);
  const [statsPeriod, setStatsPeriod] = useState<'today' | 'yesterday' | 'custom'>('today');
  const [dateRange, setDateRange] = useState<{ start: Date; end: Date }>({
    start: new Date(new Date().setDate(new Date().getDate() - 7)),
    end: new Date()
  });
  
  // Загрузка данных из localStorage при первом рендере
  const [followingIds, setFollowingIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('followingIds');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() => {
    const saved = localStorage.getItem('subscriptions');
    if (saved) {
      try {
        // Преобразуем даты из строк обратно в объекты Date
        const parsed = JSON.parse(saved);
        return parsed.map((sub: any) => ({
          ...sub,
          startDate: new Date(sub.startDate)
        }));
      } catch (error) {
        console.error('Ошибка при парсинге подписок из localStorage:', error);
        return [];
      }
    }
    return [];
  });
  
  const [isCopySettingsOpen, setIsCopySettingsOpen] = useState(false);
  const [selectedTrader, setSelectedTrader] = useState<TopTrader | null>(null);
  
  // Получаем состояние из хранилища (закомментировано, так как пока не используется)
  // const tradeStore = useTradeStore();
  
  // Сохраняем данные в localStorage при изменении
  useEffect(() => {
    localStorage.setItem('followingIds', JSON.stringify(followingIds));
  }, [followingIds]);
  
  useEffect(() => {
    localStorage.setItem('subscriptions', JSON.stringify(subscriptions));
  }, [subscriptions]);
  
  // Получаем текущего пользователя из хранилища состояния
  const { currentUser } = useTradeStore();
  
  // Обработчик нажатия клавиши Escape
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isCopySettingsOpen) {
        onClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscapeKey);
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isOpen, isCopySettingsOpen, onClose]);
  
  // Используем пустые массивы вместо тестовых данных
  const [topTraders, setTopTraders] = useState<TopTrader[]>([]);
  const [bestTrades, setBestTrades] = useState<TopTrade[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userSubscriptions, setUserSubscriptions] = useState<Subscription[]>([]);
  const [isLoadingSubscriptions, setIsLoadingSubscriptions] = useState(false);
  
  // Состояние для поиска трейдера
  const [searchResult, setSearchResult] = useState<TopTrader | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  
  // Загружаем реальные данные с сервера при открытии модального окна
  // Настройка автоматического обновления данных
  useEffect(() => {
    if (isOpen) {
      // Сразу получаем данные при открытии модального окна
      fetchTopTraders();
      fetchBestTrades();
      if (currentUser?.id) {
        fetchUserSubscriptions(currentUser.id);
      }
      
      // Настройка интервала для реального времени (для топ трейдеров и подписок - каждые 5 секунд)
      const realTimeInterval = setInterval(() => {
        fetchTopTraders();
        if (currentUser?.id) {
          fetchUserSubscriptions(currentUser.id);
        }
      }, 5000); // 5 секунд
      
      // Настройка интервала для лучших сделок (каждые 15 минут)
      const bestTradesInterval = setInterval(() => {
        fetchBestTrades();
      }, 15 * 60 * 1000); // 15 минут
      
      // Очистка интервалов при закрытии модального окна
      return () => {
        clearInterval(realTimeInterval);
        clearInterval(bestTradesInterval);
      };
    }
  }, [isOpen, currentUser?.id]);
  
  // Функция для обновления всех данных сразу (при нажатии на кнопку обновления)
  const refreshAllData = async () => {
    if (isRefreshing) return; // Предотвращаем повторные нажатия во время обновления
    
    try {
      setIsRefreshing(true);
      console.log('Обновление данных социальной торговли...', new Date().toISOString());
      
      // Последовательное обновление для предотвращения блокировки
      await fetchTopTraders();
      await fetchBestTrades();
      if (currentUser?.id) {
        await fetchUserSubscriptions(currentUser.id);
      }
      
      console.log('Данные социальной торговли успешно обновлены!', new Date().toISOString());
    } catch (error) {
      console.error('Ошибка при обновлении данных социальной торговли:', error);
    } finally {
      // Небольшая задержка, чтобы анимация вращения была заметна
      setTimeout(() => {
        setIsRefreshing(false);
      }, 800);
    }
  };
    
  // Функция для загрузки лучших трейдеров с сервера
  const fetchTopTraders = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/v2/social/top-traders');
      
      if (response.ok) {
        const data = await response.json();
        setTopTraders(data || []);
      } else {
        console.error('Ошибка при получении топ трейдеров:', response.statusText);
      }
    } catch (error) {
      console.error('Ошибка при загрузке топ трейдеров:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Функция для загрузки лучших сделок с сервера
  const fetchBestTrades = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/v2/social/top-trades');
      
      if (response.ok) {
        const data = await response.json();
        // Преобразуем строки дат в объекты Date
        const tradesWithDates = data.map((trade: any) => ({
          ...trade,
          date: new Date(trade.date)
        }));
        setBestTrades(tradesWithDates || []);
      } else {
        console.error('Ошибка при получении топ сделок:', response.statusText);
      }
    } catch (error) {
      console.error('Ошибка при загрузке топ сделок:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Функция для загрузки подписок пользователя
  const fetchUserSubscriptions = async (userId: number) => {
    try {
      setIsLoadingSubscriptions(true);
      const response = await fetch(`/api/v2/social/user/${userId}/following`);
      
      if (response.ok) {
        const data = await response.json();
        
        // Преобразуем даты из строк в объекты Date
        const subscriptionsWithDates = data.map((sub: any) => ({
          ...sub,
          startDate: new Date(sub.startDate)
        }));
        
        setUserSubscriptions(subscriptionsWithDates || []);
        
        // Обновляем список followingIds на основе полученных подписок
        const newFollowingIds = subscriptionsWithDates.map((sub: any) => sub.traderId);
        setFollowingIds(newFollowingIds);
      } else {
        console.error('Ошибка при получении подписок пользователя:', response.statusText);
      }
    } catch (error) {
      console.error('Ошибка при загрузке подписок пользователя:', error);
    } finally {
      setIsLoadingSubscriptions(false);
    }
  };
  
  // Обработчик клика по фону - только он будет закрывать модальное окно
  const handleBackdropClick = (e: React.MouseEvent) => {
    // Убедимся, что клик был именно по фону, а не на модальном окне
    if (e.target === backdropRef.current && !isCopySettingsOpen) {
      onClose();
    }
  };
  
  // Показать детали трейдера
  const handleShowDetails = (traderId: string) => {
    const trader = topTraders.find(t => t.id === traderId);
    if (trader) {
      setSelectedTrader(trader);
      setSelectedTraderId(traderId);
      setActiveTab('top'); // Переключаемся на вкладку "Топ", если мы не в ней
    }
  };
  
  // Вернуться к списку трейдеров из детального просмотра
  const handleBackToList = () => {
    setSelectedTraderId(null);
  };
  
  // Открыть модальное окно настроек копирования
  const handleOpenCopySettings = () => {
    setIsCopySettingsOpen(true);
  };
  
  // Поиск трейдера по ID
  const handleSearchTrader = async () => {
    if (!searchQuery.trim()) {
      setSearchError('Введите ID трейдера для поиска');
      return;
    }
    
    try {
      setIsSearching(true);
      setSearchError(null);
      setSearchResult(null);
      
      const response = await fetch(`/api/v2/social/search/trader/${searchQuery.trim()}`);
      
      if (response.ok) {
        const trader = await response.json();
        setSearchResult(trader);
      } else if (response.status === 404) {
        setSearchError('Трейдер с указанным ID не найден');
      } else {
        setSearchError('Ошибка при поиске трейдера. Попробуйте еще раз.');
      }
    } catch (error) {
      console.error('Ошибка при поиске трейдера:', error);
      setSearchError('Произошла ошибка при поиске. Проверьте соединение с сервером.');
    } finally {
      setIsSearching(false);
    }
  };
  
  // Состояния для анимации и обновления
  const [animatingTraders, setAnimatingTraders] = useState<Record<string, boolean>>({});
  const [pendingTraders, setPendingTraders] = useState<Record<string, boolean>>({});
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  
  // Подписаться/отписаться от трейдера с анимацией
  const handleToggleFollow = async (traderId: string) => {
    if (!currentUser?.id) {
      console.error('Необходимо авторизоваться для подписки/отписки');
      return;
    }
    
    // Если уже идет анимация или запрос для этого трейдера, не делаем ничего
    if (animatingTraders[traderId] || pendingTraders[traderId]) {
      return;
    }
    
    try {
      // Находим трейдера по ID для получения внутреннего ID
      const trader = topTraders.find(t => t.id === traderId);
      
      if (!trader || !trader.internalId) {
        console.error('Не удалось найти внутренний ID трейдера');
        return;
      }
      
      // Устанавливаем статус "ожидание" для этого трейдера
      setPendingTraders(prev => ({ ...prev, [traderId]: true }));
      
      if (followingIds.includes(traderId)) {
        // Отписываемся от трейдера через API
        const response = await fetch('/api/v2/social/unfollow', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            followerId: currentUser.id,
            followingId: trader.internalId
          })
        });
        
        if (response.ok) {
          // Устанавливаем анимацию
          setAnimatingTraders(prev => ({ ...prev, [traderId]: true }));
          
          // Обновляем локальное состояние только после успешного запроса
          setFollowingIds(followingIds.filter(id => id !== traderId));
          
          // Обновляем список подписок
          if (currentUser.id) {
            fetchUserSubscriptions(currentUser.id);
          }
          
          console.log(`Успешно отписались от трейдера с ID ${traderId}`);
          
          // Через 1 секунду убираем анимацию
          setTimeout(() => {
            setAnimatingTraders(prev => ({ ...prev, [traderId]: false }));
          }, 1000);
        } else {
          console.error('Ошибка при отписке от трейдера:', await response.text());
        }
      } else {
        // Подписываемся на трейдера через API
        const response = await fetch('/api/v2/social/follow', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            followerId: currentUser.id,
            followingId: trader.internalId
          })
        });
        
        if (response.ok) {
          // Устанавливаем анимацию
          setAnimatingTraders(prev => ({ ...prev, [traderId]: true }));
          
          // Обновляем локальное состояние только после успешного запроса
          setFollowingIds([...followingIds, traderId]);
          
          // Обновляем список подписок
          if (currentUser.id) {
            fetchUserSubscriptions(currentUser.id);
          }
          
          console.log(`Успешно подписались на трейдера с ID ${traderId}`);
          
          // Через 1 секунду убираем анимацию
          setTimeout(() => {
            setAnimatingTraders(prev => ({ ...prev, [traderId]: false }));
          }, 1000);
        } else {
          console.error('Ошибка при подписке на трейдера:', await response.text());
        }
      }
    } catch (error) {
      console.error('Ошибка при подписке/отписке от трейдера:', error);
    } finally {
      // Снимаем статус "ожидание" для этого трейдера
      setPendingTraders(prev => ({ ...prev, [traderId]: false }));
    }
  };
  
  // Подтверждение настроек копирования
  const handleConfirmCopySettings = async (settings: CopySettings) => {
    if (!currentUser?.id) {
      console.error('Необходимо авторизоваться для настройки копирования');
      return;
    }
    
    if (selectedTrader && selectedTrader.internalId) {
      try {
        // Отправляем запрос на сервер для настройки копирования
        const response = await fetch('/api/v2/copy-trading/start', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            followerId: currentUser.id,
            followingId: selectedTrader.internalId,
            proportionPercent: settings.proportionPercent,
            stopBalance: settings.stopBalance,
            minTradeAmount: settings.minTradeAmount,
            maxTradeAmount: settings.maxTradeAmount
          })
        });
        
        if (response.ok) {
          // Создаем новую подписку для локального отображения
          const newSubscription: Subscription = {
            id: `sub_${Date.now()}`,
            traderId: selectedTrader.id,
            traderName: selectedTrader.username,
            avatar: selectedTrader.avatar,
            startDate: new Date(),
            settings
          };
          
          // Добавляем подписку
          setSubscriptions(prev => [...prev, newSubscription]);
          
          // Добавляем трейдера в список подписок, если его там еще нет
          if (!followingIds.includes(selectedTrader.id)) {
            setFollowingIds(prev => [...prev, selectedTrader.id]);
          }
          
          // Обновляем список подписок с сервера
          if (currentUser.id) {
            fetchUserSubscriptions(currentUser.id);
          }
          
          console.log(`Настройки копирования для трейдера ${selectedTrader.username} сохранены`);
        } else {
          console.error('Ошибка при настройке копирования:', await response.text());
        }
      } catch (error) {
        console.error('Ошибка при настройке копирования:', error);
      } finally {
        // Закрываем модальное окно настроек копирования
        setIsCopySettingsOpen(false);
        
        // Переключаемся на вкладку "Мои подписки"
        setActiveTab('subscriptions');
      }
    }
  };
  
  // Функция для генерации стабильных случайных чисел
  const getStableRandom = (idSum: number, day: number, seed: number) => {
    return (idSum * 31 + day * 17 + seed * 23) % 100 / 100;
  };
  
  // Функция для генерации стабильных статистических данных по дням
  // Используем ID трейдера как seed для генерации стабильных данных
  const generateDailyStats = (days: number, traderId: string, winRateBasis: number) => {
    // Хеширование строки в число для создания уникального seed
    const idSum = traderId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    return Array.from({ length: days }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Используем стабильную, но "случайную" генерацию данных
      const seed = date.getDate() + date.getMonth() * 30;
      const baseWinRate = winRateBasis * 0.9 + getStableRandom(idSum, i, seed) * 0.2;
      const winRate = Math.min(0.95, Math.max(0.65, baseWinRate));
      
      const trades = Math.floor(5 + getStableRandom(idSum, i, seed + 1) * 15);
      const wins = Math.floor(trades * winRate);
      const losses = trades - wins;
      
      // Генерируем прибыль на основе количества выигрышных сделок
      const profitBase = 20 + getStableRandom(idSum, i, seed + 2) * 30;
      const profit = Math.round(wins * profitBase);
      
      return {
        date,
        trades,
        wins,
        losses,
        winRate,
        profit
      };
    });
  };
  
  // Генерируем статистику для разных периодов с использованием ID трейдера
  const todayStats = selectedTrader ? 
    generateDailyStats(1, selectedTrader.id, selectedTrader.winRate)[0] : 
    { date: new Date(), trades: 7, wins: 5, losses: 2, winRate: 0.71, profit: 235 };
    
  const yesterdayStats = selectedTrader ? 
    generateDailyStats(1, selectedTrader.id + "_yesterday", selectedTrader.winRate)[0] : 
    { date: new Date(Date.now() - 86400000), trades: 9, wins: 6, losses: 3, winRate: 0.67, profit: 285 };
    
  const weekStats = selectedTrader ? 
    generateDailyStats(7, selectedTrader.id + "_week", selectedTrader.winRate) : 
    Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return { date, trades: 8, wins: 6, losses: 2, winRate: 0.75, profit: 270 };
    });
  
  if (!isOpen) return null;

  return (
    <Fragment>
      <div className="fixed inset-0 w-full h-full z-50 flex items-center justify-center">
        {/* Фон модального окна */}
        <div 
          ref={backdropRef}
          className="absolute inset-0 bg-black/30 backdrop-blur-sm"
          onClick={handleBackdropClick}
        ></div>
        
        {/* Содержимое модального окна */}
        <div 
          ref={modalRef}
          className="relative z-10 rounded-xl bg-[#172124] border border-[#252F33] shadow-lg max-h-[calc(100vh-40px)] w-full max-w-3xl flex flex-col overflow-hidden"
        >
          <div className="p-4 border-b border-[#252F33] flex items-center justify-between sticky top-0 bg-[#172124] z-10">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-xl bg-[#5B8FF9] bg-opacity-20 flex items-center justify-center mr-4">
                <Users className="w-5 h-5 text-[#5B8FF9]" />
              </div>
              <h2 className="text-xl font-bold">Социальная торговля</h2>
            </div>
            <div className="flex items-center space-x-2">
              <motion.button
                onClick={refreshAllData}
                disabled={isRefreshing}
                className={`w-8 h-8 rounded-lg ${isRefreshing 
                  ? 'bg-[#2E3A40] text-[#5B8FF9]' 
                  : 'bg-[#252F33] hover:bg-[#384145] text-[#6C7275] hover:text-white'
                } flex items-center justify-center transition-colors relative overflow-hidden`}
                whileTap={{ scale: 0.95 }}
                title={isRefreshing ? "Обновление..." : "Обновить данные"}
              >
                {isRefreshing && (
                  <motion.span 
                    className="absolute inset-0 bg-[#5B8FF9] opacity-10"
                    initial={{ x: "-100%" }}
                    animate={{ x: "100%" }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  />
                )}
                <motion.div
                  animate={{ 
                    rotate: isRefreshing ? 360 : 0,
                  }}
                  transition={{ 
                    repeat: isRefreshing ? Infinity : 0, 
                    duration: 1, 
                    ease: "linear"
                  }}
                >
                  <RefreshCw className="w-4 h-4" />
                </motion.div>
              </motion.button>
              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-lg bg-[#252F33] hover:bg-[#384145] flex items-center justify-center text-[#6C7275] hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-4 border-b border-[#252F33] bg-[#0F1518]">
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveTab('top')}
                className={`px-4 py-2 rounded-lg font-medium text-sm ${
                  activeTab === 'top'
                    ? 'bg-[#252F33] text-white'
                    : 'text-[#6C7275] hover:text-white hover:bg-[#1F272B] transition-colors'
                }`}
              >
                <span className="flex items-center">
                  <Award className="w-4 h-4 mr-2" />
                  ТОП-100
                </span>
              </button>
              <button
                onClick={() => setActiveTab('trades')}
                className={`px-4 py-2 rounded-lg font-medium text-sm ${
                  activeTab === 'trades'
                    ? 'bg-[#252F33] text-white'
                    : 'text-[#6C7275] hover:text-white hover:bg-[#1F272B] transition-colors'
                }`}
              >
                <span className="flex items-center">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Лучшие сделки
                </span>
              </button>
              <button
                onClick={() => setActiveTab('search')}
                className={`px-4 py-2 rounded-lg font-medium text-sm ${
                  activeTab === 'search'
                    ? 'bg-[#252F33] text-white'
                    : 'text-[#6C7275] hover:text-white hover:bg-[#1F272B] transition-colors'
                }`}
              >
                <span className="flex items-center">
                  <Search className="w-4 h-4 mr-2" />
                  Поиск по ID
                </span>
              </button>
              <button
                onClick={() => setActiveTab('subscriptions')}
                className={`px-4 py-2 rounded-lg font-medium text-sm ${
                  activeTab === 'subscriptions'
                    ? 'bg-[#252F33] text-white'
                    : 'text-[#6C7275] hover:text-white hover:bg-[#1F272B] transition-colors'
                }`}
              >
                <span className="flex items-center">
                  <Copy className="w-4 h-4 mr-2" />
                  Копируемые трейдеры
                  {subscriptions.length > 0 && (
                    <span className="ml-1.5 bg-[#36DE9A] text-black text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {subscriptions.length}
                    </span>
                  )}
                </span>
              </button>
            </div>
          </div>

          <div className="overflow-y-auto flex-grow history-scrollbar">
          {activeTab === 'top' && !selectedTraderId && (
            <div className="p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Лучшие трейдеры</h3>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => setIsFollowingList(false)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                      !isFollowingList ? 'bg-[#252F33] text-white' : 'text-[#6C7275]'
                    }`}
                  >
                    Все
                  </button>
                  <button 
                    onClick={() => setIsFollowingList(true)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                      isFollowingList ? 'bg-[#252F33] text-white' : 'text-[#6C7275]'
                    }`}
                  >
                    Подписки
                  </button>
                </div>
              </div>

              {/* Состояние загрузки для топ трейдеров */}
              {isLoading && topTraders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 animate-fadeIn">
                  <motion.div
                    animate={{ 
                      rotate: 360,
                      scale: [1, 1.1, 1],
                    }}
                    transition={{ 
                      rotate: { repeat: Infinity, duration: 1.5, ease: "linear" },
                      scale: { repeat: Infinity, duration: 1.5, ease: "easeInOut" }
                    }}
                    className="mb-4"
                  >
                    <div className="w-16 h-16 rounded-full bg-gradient-to-r from-[#5B8FF9] to-[#36DE9A] p-0.5">
                      <div className="w-full h-full rounded-full bg-[#0F1518] flex items-center justify-center">
                        <Users className="w-8 h-8 text-[#5B8FF9]" />
                      </div>
                    </div>
                  </motion.div>
                  <h3 className="text-lg font-medium text-white mb-2">Загрузка данных трейдеров</h3>
                  <p className="text-center text-[#6C7275] max-w-xs">
                    Получаем актуальные данные о лучших трейдерах системы. Пожалуйста, подождите...
                  </p>
                  <motion.div 
                    className="h-1 bg-[#252F33] rounded-full w-64 mt-6 overflow-hidden"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    <motion.div 
                      className="h-full bg-gradient-to-r from-[#5B8FF9] to-[#36DE9A]"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    />
                  </motion.div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 stagger-animation">
                  {(isFollowingList ? topTraders.filter(trader => followingIds.includes(trader.id)) : topTraders).map((trader, index) => (
                  <motion.div 
                    key={trader.id} 
                    className="bg-[#0F1518] rounded-xl p-4 flex items-center justify-between group transition-all hover:bg-[#1A2328] animate-fadeInUp"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="flex items-center">
                      <div className="relative">
                        <div className="w-12 h-12 rounded-full bg-[#252F33] flex items-center justify-center text-white overflow-hidden">
                          {trader.avatar ? (
                            <img src={trader.avatar} alt={trader.username} className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-6 h-6" />
                          )}
                        </div>
                        <div className="absolute -top-1 -left-1 bg-[#252F33] text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                          {index + 1}
                        </div>
                      </div>
                      
                      <div className="ml-3">
                        <div className="font-semibold">{trader.username}</div>
                        <div className="text-xs flex items-center mt-0.5 space-x-2">
                          <span className="bg-[#36DE9A]/10 text-[#36DE9A] px-1.5 py-0.5 rounded flex items-center">
                            <BarChart2 className="w-3 h-3 mr-1" />
                            {formatPercent(trader.winRate)}
                          </span>
                          <span className="bg-[#252F33] text-white px-1.5 py-0.5 rounded">
                            {trader.trades} сделок
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-[#36DE9A] font-medium flex items-center">
                        <span className="animate-pulse mr-1 w-1.5 h-1.5 rounded-full bg-[#36DE9A]"></span>
                        +{formatCurrency(trader.profit)}
                      </div>
                      <div className="text-xs bg-[#5B8FF9]/10 text-[#5B8FF9] px-1.5 py-0.5 rounded mt-0.5 flex items-center justify-center">
                        <Users className="w-3 h-3 mr-1" />
                        {trader.followers} подписчиков
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handleShowDetails(trader.id)}
                        className="ml-2 px-3 py-1.5 bg-[#252F33] text-white text-xs font-medium rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#5B8FF9]/20 hover:text-[#5B8FF9] hover:border-[#5B8FF9] border border-transparent"
                      >
                        Подробнее
                      </button>
                      <AnimatePresence mode="wait">
                        <motion.button
                          key={followingIds.includes(trader.id) ? "unfollow-" + trader.id : "follow-" + trader.id}
                          onClick={() => handleToggleFollow(trader.id)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg opacity-0 group-hover:opacity-100 transition-opacity border relative overflow-hidden ${
                            followingIds.includes(trader.id)
                              ? 'bg-[#FF4D4F]/10 text-[#FF4D4F] border-[#FF4D4F]/20 hover:bg-[#FF4D4F]/20'
                              : 'bg-[#252F33] text-white border-transparent hover:bg-[#36DE9A]/20 hover:text-[#36DE9A] hover:border-[#36DE9A]'
                          }`}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ 
                            opacity: pendingTraders[trader.id] ? 0.7 : 1, 
                            scale: animatingTraders[trader.id] ? 1.05 : 1 
                          }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          disabled={pendingTraders[trader.id]}
                        >
                          {pendingTraders[trader.id] ? (
                            <span className="flex items-center justify-center">
                              <Loader className="w-3 h-3 mr-1 animate-spin" />
                              ...
                            </span>
                          ) : followingIds.includes(trader.id) ? (
                            'Отписаться'
                          ) : (
                            'Подписаться'
                          )}
                          {animatingTraders[trader.id] && (
                            <motion.div 
                              className="absolute inset-0 bg-white opacity-20"
                              initial={{ scale: 0 }}
                              animate={{ scale: 2 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.5 }}
                            />
                          )}
                        </motion.button>
                      </AnimatePresence>
                    </div>
                  </motion.div>
                ))}
              </div>
              )}
            </div>
          )}
          
          {activeTab === 'top' && selectedTraderId && selectedTrader && (
            <div className="p-4">
              <button
                onClick={handleBackToList}
                className="flex items-center text-[#6C7275] hover:text-white text-sm mb-4"
              >
                <ChevronRight className="w-4 h-4 mr-1 transform rotate-180" />
                <span>Назад к списку</span>
              </button>
              
              <div className="bg-[#0F1518] rounded-xl p-4 mb-6">
                <div className="flex items-start">
                  <div className="w-16 h-16 rounded-full bg-[#252F33] flex items-center justify-center text-white overflow-hidden mr-4">
                    {selectedTrader.avatar ? (
                      <img src={selectedTrader.avatar} alt={selectedTrader.username} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold">{selectedTrader.username}</h3>
                      <div className="flex space-x-2">
                        <button 
                          onClick={handleOpenCopySettings}
                          className="px-3 py-1.5 bg-[#5B8FF9]/10 text-[#5B8FF9] text-xs font-medium rounded-lg border border-[#5B8FF9]/20 hover:bg-[#5B8FF9]/20 transition-colors flex items-center"
                        >
                          <Copy className="w-3.5 h-3.5 mr-1" />
                          Начать копировать
                        </button>
                        <AnimatePresence mode="wait">
                          <motion.button
                            key={followingIds.includes(selectedTrader.id) ? "unfollow" : "follow"}
                            onClick={() => handleToggleFollow(selectedTrader.id)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors relative overflow-hidden ${
                              followingIds.includes(selectedTrader.id)
                                ? 'bg-[#FF4D4F]/10 text-[#FF4D4F] border-[#FF4D4F]/20 hover:bg-[#FF4D4F]/20'
                                : 'bg-[#36DE9A]/10 text-[#36DE9A] border-[#36DE9A]/20 hover:bg-[#36DE9A]/20'
                            }`}
                            initial={{ opacity: 0.8, scale: 0.95 }}
                            animate={{ 
                              opacity: pendingTraders[selectedTrader.id] ? 0.7 : 1, 
                              scale: animatingTraders[selectedTrader.id] ? 1.05 : 1 
                            }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                            disabled={pendingTraders[selectedTrader.id]}
                          >
                            {pendingTraders[selectedTrader.id] ? (
                              <span className="flex items-center justify-center">
                                <Loader className="w-3 h-3 mr-1 animate-spin" />
                                Обработка...
                              </span>
                            ) : followingIds.includes(selectedTrader.id) ? (
                              'Отписаться'
                            ) : (
                              'Подписаться'
                            )}
                            {animatingTraders[selectedTrader.id] && (
                              <motion.div 
                                className="absolute inset-0 bg-white opacity-20"
                                initial={{ scale: 0 }}
                                animate={{ scale: 2 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.5 }}
                              />
                            )}
                          </motion.button>
                        </AnimatePresence>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 mt-4">
                      <div className="bg-[#172124] rounded-lg p-3">
                        <div className="text-xs text-[#6C7275]">Процент побед</div>
                        <div className="font-semibold text-[#36DE9A] mt-1">{formatPercent(selectedTrader.winRate)}</div>
                      </div>
                      <div className="bg-[#172124] rounded-lg p-3">
                        <div className="text-xs text-[#6C7275]">Общая прибыль</div>
                        <div className="font-semibold text-[#36DE9A] mt-1">+{formatCurrency(selectedTrader.profit)}</div>
                      </div>
                      <div className="bg-[#172124] rounded-lg p-3">
                        <div className="text-xs text-[#6C7275]">Всего сделок</div>
                        <div className="font-semibold text-white mt-1">{selectedTrader.trades}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold">Торговая статистика</h4>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setStatsPeriod('today')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                        statsPeriod === 'today' ? 'bg-[#252F33] text-white' : 'text-[#6C7275]'
                      }`}
                    >
                      Сегодня
                    </button>
                    <button
                      onClick={() => setStatsPeriod('yesterday')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                        statsPeriod === 'yesterday' ? 'bg-[#252F33] text-white' : 'text-[#6C7275]'
                      }`}
                    >
                      Вчера
                    </button>
                    <button
                      onClick={() => setStatsPeriod('custom')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                        statsPeriod === 'custom' ? 'bg-[#252F33] text-white' : 'text-[#6C7275]'
                      }`}
                    >
                      За период
                    </button>
                  </div>
                </div>
                
                {statsPeriod === 'custom' && (
                  <div className="bg-[#0F1518] rounded-xl p-4 mb-4 flex items-center justify-between">
                    <div className="flex items-center">
                      <Calendar className="text-[#6C7275] w-5 h-5 mr-2" />
                      <div>
                        <div className="text-xs text-[#6C7275]">Выбранный период</div>
                        <div className="text-sm font-medium">
                          {dateRange.start.toLocaleDateString('ru-RU')} - {dateRange.end.toLocaleDateString('ru-RU')}
                        </div>
                      </div>
                    </div>
                    <button className="px-3 py-1.5 bg-[#252F33] text-white text-xs font-medium rounded-lg hover:bg-[#323F43] transition-colors">
                      Изменить
                    </button>
                  </div>
                )}
                
                <div className="bg-[#0F1518] rounded-xl p-4">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-[#172124] rounded-lg p-4">
                      <div className="flex items-center text-[#6C7275] mb-2">
                        <BarChart2 className="w-4 h-4 mr-2" />
                        <span className="text-sm">Результаты сделок</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs text-[#6C7275]">Всего сделок</div>
                          <div className="font-semibold text-white text-lg">
                            {statsPeriod === 'today' 
                              ? todayStats.trades
                              : statsPeriod === 'yesterday'
                                ? yesterdayStats.trades
                                : weekStats.reduce((acc, day) => acc + day.trades, 0)
                            }
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-[#6C7275]">Процент побед</div>
                          <div className="font-semibold text-[#36DE9A] text-lg">
                            {formatPercent(statsPeriod === 'today' 
                              ? todayStats.winRate
                              : statsPeriod === 'yesterday'
                                ? yesterdayStats.winRate
                                : weekStats.reduce((acc, day) => acc + day.wins, 0) / 
                                  weekStats.reduce((acc, day) => acc + day.trades, 0)
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex mt-4">
                        <div className="flex-1 flex items-center">
                          <div className="w-3 h-3 rounded-full bg-[#36DE9A] mr-2"></div>
                          <div>
                            <div className="text-xs text-[#6C7275]">Выигрыши</div>
                            <div className="font-medium">
                              {statsPeriod === 'today' 
                                ? todayStats.wins
                                : statsPeriod === 'yesterday'
                                  ? yesterdayStats.wins
                                  : weekStats.reduce((acc, day) => acc + day.wins, 0)
                              }
                            </div>
                          </div>
                        </div>
                        <div className="flex-1 flex items-center">
                          <div className="w-3 h-3 rounded-full bg-[#FF5C5C] mr-2"></div>
                          <div>
                            <div className="text-xs text-[#6C7275]">Потери</div>
                            <div className="font-medium">
                              {statsPeriod === 'today' 
                                ? todayStats.losses
                                : statsPeriod === 'yesterday'
                                  ? yesterdayStats.losses
                                  : weekStats.reduce((acc, day) => acc + day.losses, 0)
                              }
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-[#172124] rounded-lg p-4">
                      <div className="flex items-center text-[#6C7275] mb-2">
                        <BarChart4 className="w-4 h-4 mr-2" />
                        <span className="text-sm">Финансовые показатели</span>
                      </div>
                      <div>
                        <div className="text-xs text-[#6C7275]">Прибыль за период</div>
                        <div className="font-semibold text-[#36DE9A] text-lg">+{formatCurrency(
                          statsPeriod === 'today' 
                            ? todayStats.profit
                            : statsPeriod === 'yesterday'
                              ? yesterdayStats.profit
                              : weekStats.reduce((acc, day) => acc + day.profit, 0)
                        )}</div>
                      </div>
                      
                      <div className="mt-4">
                        <div className="text-xs text-[#6C7275]">В среднем за сделку</div>
                        <div className="font-medium">+{formatCurrency(
                          statsPeriod === 'today' 
                            ? todayStats.profit / (todayStats.trades || 1)
                            : statsPeriod === 'yesterday'
                              ? yesterdayStats.profit / (yesterdayStats.trades || 1)
                              : weekStats.reduce((acc, day) => acc + day.profit, 0) / 
                                (weekStats.reduce((acc, day) => acc + day.trades, 0) || 1)
                        )}</div>
                      </div>
                    </div>
                  </div>
                  
                  {statsPeriod === 'custom' && (
                    <div>
                      <h5 className="text-sm font-medium mb-3">Активность по дням</h5>
                      <div className="grid grid-cols-7 gap-2">
                        {weekStats.map((day, i) => (
                          <div key={i} className="bg-[#0F1518] rounded-lg p-3 text-center">
                            <div className="text-xs text-[#6C7275]">{day.date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}</div>
                            <div className="font-medium mt-1">{day.trades}</div>
                            <div className="text-[9px] text-[#6C7275]">сделок</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {(statsPeriod === 'today' || statsPeriod === 'yesterday') && (
                    <div>
                      <h5 className="text-sm font-medium mb-3">Активность по часам</h5>
                      <div className="grid grid-cols-6 gap-2">
                        {Array.from({ length: 6 }, (_, i) => {
                          const activityValue = Math.floor(1 + getStableRandom(
                            selectedTrader ? selectedTrader.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) : 100, 
                            i, 
                            (statsPeriod === 'today' ? 1 : 2) * 100 + i
                          ) * 5);
                          
                          return (
                            <div key={i} className="bg-[#0F1518] rounded-lg p-3 text-center">
                              <div className="text-xs text-[#6C7275]">{`${i * 4}:00 - ${(i + 1) * 4}:00`}</div>
                              <div className="font-medium mt-1">{activityValue}</div>
                              <div className="text-[9px] text-[#6C7275]">сделок</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold mb-4">Последние сделки</h4>
                <div className="bg-[#0F1518] rounded-xl p-4">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="text-xs text-[#6C7275] border-b border-[#252F33]">
                          <th className="text-left pb-3">Актив</th>
                          <th className="text-left pb-3">Направление</th>
                          <th className="text-left pb-3">Сумма</th>
                          <th className="text-left pb-3">Прибыль</th>
                          <th className="text-left pb-3">Дата</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bestTrades.filter(trade => trade.traderId === selectedTraderId).slice(0, 5).map((trade) => (
                          <tr key={trade.id} className="border-b border-[#252F33] last:border-b-0">
                            <td className="py-3 pr-4">{trade.asset}</td>
                            <td className="py-3 pr-4">
                              <span className={`font-medium ${trade.direction === 'up' ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}`}>
                                {trade.direction === 'up' ? '↑ Вверх' : '↓ Вниз'}
                              </span>
                            </td>
                            <td className="py-3 pr-4">${trade.amount.toLocaleString()}</td>
                            <td className="py-3 pr-4 text-[#36DE9A] font-medium">+${trade.profit.toLocaleString()}</td>
                            <td className="py-3 pr-4 text-[#6C7275]">{trade.date.toLocaleDateString('ru-RU')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'trades' && (
            <div className="p-4">
              <h3 className="text-lg font-semibold mb-4">Лучшие сделки</h3>
              
              {/* Состояние загрузки для лучших сделок */}
              {isLoading && bestTrades.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 animate-fadeIn">
                  <motion.div
                    animate={{ 
                      rotate: 360,
                      scale: [1, 1.1, 1],
                    }}
                    transition={{ 
                      rotate: { repeat: Infinity, duration: 1.5, ease: "linear" },
                      scale: { repeat: Infinity, duration: 1.5, ease: "easeInOut" }
                    }}
                    className="mb-4"
                  >
                    <div className="w-16 h-16 rounded-full bg-gradient-to-r from-[#5B8FF9] to-[#36DE9A] p-0.5">
                      <div className="w-full h-full rounded-full bg-[#0F1518] flex items-center justify-center">
                        <TrendingUp className="w-8 h-8 text-[#36DE9A]" />
                      </div>
                    </div>
                  </motion.div>
                  <h3 className="text-lg font-medium text-white mb-2">Загрузка лучших сделок</h3>
                  <p className="text-center text-[#6C7275] max-w-xs">
                    Получаем информацию о самых прибыльных сделках трейдеров. Пожалуйста, подождите...
                  </p>
                  <motion.div 
                    className="h-1 bg-[#252F33] rounded-full w-64 mt-6 overflow-hidden"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    <motion.div 
                      className="h-full bg-gradient-to-r from-[#36DE9A] to-[#5B8FF9]"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    />
                  </motion.div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 stagger-animation">
                  {bestTrades.map((trade) => (
                  <motion.div 
                    key={trade.id} 
                    className="bg-[#0F1518] rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between transition-all hover:bg-[#1A2328]"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    <div className="flex-1 flex items-center mb-3 sm:mb-0">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 rounded-xl bg-[#252F33] flex items-center justify-center text-white overflow-hidden">
                          <User className="w-6 h-6" />
                        </div>
                      </div>
                      
                      <div className="ml-3">
                        <div className="font-semibold">{trade.traderName}</div>
                        <div className="text-xs text-[#6C7275] mt-0.5">
                          <span className={`${trade.direction === 'up' ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}`}>
                            {trade.direction === 'up' ? '↑' : '↓'}
                          </span> {trade.asset} | <span className="text-[#6C7275]">{trade.date.toLocaleDateString('ru-RU')}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between w-full sm:w-auto">
                      <div className="flex flex-col sm:items-end">
                        <div className="text-[#36DE9A] font-medium">+{formatCurrency(trade.profit)}</div>
                        <div className="text-xs text-[#6C7275] mt-0.5">{formatPercent(trade.profitPercent)} прибыли</div>
                      </div>
                      
                      <button 
                        onClick={() => handleShowDetails(trade.traderId)}
                        className="ml-8 px-3 py-1.5 bg-[#252F33] text-white text-xs font-medium rounded-lg hover:bg-[#5B8FF9]/20 hover:text-[#5B8FF9] hover:border-[#5B8FF9] border border-transparent transition-colors"
                      >
                        Профиль
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
              )}
            </div>
          )}
          
          {activeTab === 'search' && (
            <div className="p-4">
              <h3 className="text-lg font-semibold mb-4">Поиск трейдера по ID</h3>
              
              <div className="flex mb-6">
                <div className="relative flex-grow">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#6C7275]" />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearchTrader()}
                    placeholder="Введите ID трейдера" 
                    className="pl-9 pr-3 py-2 w-full rounded-lg bg-[#0F1518] border border-[#252F33] text-white placeholder:text-[#6C7275] outline-none focus:ring-2 focus:ring-[#5B8FF9]/30 focus:border-[#5B8FF9] transition-colors"
                  />
                </div>
                <button 
                  onClick={handleSearchTrader}
                  className="ml-2 px-4 py-2 bg-[#5B8FF9] text-white rounded-lg font-medium text-sm hover:bg-[#4A7AE0] transition-colors"
                >
                  Поиск
                </button>
              </div>
              
              {searchResult ? (
                <div className="mt-4">
                  <div className="bg-[#0F1518] rounded-xl p-4 flex items-center justify-between group transition-all">
                    <div className="flex items-center">
                      <div className="w-12 h-12 rounded-full bg-[#252F33] flex items-center justify-center text-white overflow-hidden">
                        {searchResult.avatar ? (
                          <img src={searchResult.avatar} alt={searchResult.username} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-6 h-6" />
                        )}
                      </div>
                      
                      <div className="ml-3">
                        <div className="font-semibold">{searchResult.username}</div>
                        <div className="text-xs text-[#6C7275] mt-0.5">
                          ID: {searchResult.id}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <div className="text-right mr-2">
                        <div className="text-sm font-semibold">{searchResult.winRate.toFixed(1)}%</div>
                        <div className="text-xs text-[#6C7275]">
                          {formatCurrency(searchResult.profit)} • {searchResult.trades} сделок
                        </div>
                      </div>
                      
                      <AnimatePresence mode="wait">
                        <motion.button
                          key={followingIds.includes(searchResult.id) ? "unfollow-search" : "follow-search"}
                          onClick={() => handleToggleFollow(searchResult.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium relative overflow-hidden ${
                            followingIds.includes(searchResult.id)
                              ? 'bg-[#FF4D4F]/10 text-[#FF4D4F] border border-[#FF4D4F]/20 hover:bg-[#FF4D4F]/20'
                              : 'bg-[#252F33] text-white hover:bg-[#36DE9A]/20 hover:text-[#36DE9A] hover:border-[#36DE9A] border border-transparent'
                          }`}
                          initial={{ opacity: 0.8, scale: 0.95 }}
                          animate={{ 
                            opacity: pendingTraders[searchResult.id] ? 0.7 : 1, 
                            scale: animatingTraders[searchResult.id] ? 1.05 : 1 
                          }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          disabled={pendingTraders[searchResult.id]}
                        >
                          {pendingTraders[searchResult.id] ? (
                            <span className="flex items-center justify-center">
                              <Loader className="w-3 h-3 mr-1 animate-spin" />
                              ...
                            </span>
                          ) : followingIds.includes(searchResult.id) ? (
                            'Отписаться'
                          ) : (
                            'Подписаться'
                          )}
                          {animatingTraders[searchResult.id] && (
                            <motion.div 
                              className="absolute inset-0 bg-white opacity-20"
                              initial={{ scale: 0 }}
                              animate={{ scale: 2 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.5 }}
                            />
                          )}
                        </motion.button>
                      </AnimatePresence>
                      
                      <button 
                        onClick={() => handleShowDetails(searchResult.id)}
                        className="px-3 py-1.5 bg-[#252F33] text-white rounded-lg text-xs font-medium hover:bg-[#5B8FF9]/20 hover:text-[#5B8FF9] transition-colors"
                      >
                        Детали
                      </button>
                    </div>
                  </div>
                </div>
              ) : searchError ? (
                <div className="flex flex-col items-center justify-center py-8 text-[#EC5252]">
                  <AlertTriangle className="w-16 h-16 mb-4 opacity-50" />
                  <p className="text-center">
                    {searchError}
                  </p>
                </div>
              ) : isSearching ? (
                <div className="flex flex-col items-center justify-center py-8 text-[#6C7275]">
                  <Loader className="w-16 h-16 mb-4 opacity-50 animate-spin" />
                  <p className="text-center">
                    Ищем трейдера...
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-[#6C7275]">
                  <Search className="w-16 h-16 mb-4 opacity-25" />
                  <p className="text-center">
                    Введите публичный ID трейдера и нажмите "Поиск"<br />
                    для поиска конкретного трейдера
                  </p>
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'subscriptions' && (
            <div className="p-4">
              <h3 className="text-lg font-semibold mb-4">Копируемые трейдеры</h3>
              
              {subscriptions.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 stagger-animation">
                  {subscriptions.map((subscription) => (
                    <motion.div 
                      key={subscription.id} 
                      className="bg-[#0F1518] rounded-xl p-4 animate-fadeInUp"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center">
                          <div className="w-12 h-12 rounded-full bg-[#252F33] flex items-center justify-center text-white overflow-hidden">
                            {subscription.avatar ? (
                              <img src={subscription.avatar} alt={subscription.traderName} className="w-full h-full object-cover" />
                            ) : (
                              <User className="w-6 h-6" />
                            )}
                          </div>
                          
                          <div className="ml-3">
                            <div className="font-semibold">{subscription.traderName}</div>
                            <div className="text-xs text-[#36DE9A] mt-0.5">
                              Активно с {subscription.startDate.toLocaleDateString('ru-RU')}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => handleShowDetails(subscription.traderId)}
                            className="px-3 py-1.5 bg-[#252F33] text-white text-xs font-medium rounded-lg hover:bg-[#5B8FF9]/20 hover:text-[#5B8FF9] hover:border-[#5B8FF9] border border-transparent transition-colors"
                          >
                            Статистика
                          </button>
                          <AnimatePresence mode="wait">
                            <motion.button
                              key={`unsubscribe-${subscription.traderId}`}
                              onClick={() => handleToggleFollow(subscription.traderId)}
                              className="px-3 py-1.5 bg-[#FF4D4F]/10 text-[#FF4D4F] text-xs font-medium rounded-lg border border-[#FF4D4F]/20 hover:bg-[#FF4D4F]/20 transition-colors relative overflow-hidden"
                              initial={{ opacity: 0.8, scale: 0.95 }}
                              animate={{ 
                                opacity: pendingTraders[subscription.traderId] ? 0.7 : 1, 
                                scale: animatingTraders[subscription.traderId] ? 1.05 : 1 
                              }}
                              exit={{ opacity: 0, scale: 0.95 }}
                              transition={{ duration: 0.2 }}
                              disabled={pendingTraders[subscription.traderId]}
                            >
                              {pendingTraders[subscription.traderId] ? (
                                <span className="flex items-center justify-center">
                                  <Loader className="w-3 h-3 mr-1 animate-spin" />
                                  ...
                                </span>
                              ) : (
                                'Отключить'
                              )}
                              {animatingTraders[subscription.traderId] && (
                                <motion.div 
                                  className="absolute inset-0 bg-white opacity-20"
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 2 }}
                                  exit={{ opacity: 0 }}
                                  transition={{ duration: 0.5 }}
                                />
                              )}
                            </motion.button>
                          </AnimatePresence>
                        </div>
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-[#252F33]">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <div className="bg-[#172124] rounded-lg p-3">
                            <div className="text-xs text-[#6C7275]">Копирование</div>
                            <div className="font-semibold text-white mt-1">{subscription.settings.proportionPercent}%</div>
                          </div>
                          <div className="bg-[#172124] rounded-lg p-3">
                            <div className="text-xs text-[#6C7275]">Стоп-баланс</div>
                            <div className="font-semibold text-white mt-1">${subscription.settings.stopBalance}</div>
                          </div>
                          <div className="bg-[#172124] rounded-lg p-3">
                            <div className="text-xs text-[#6C7275]">Мин. сделка</div>
                            <div className="font-semibold text-white mt-1">${subscription.settings.minTradeAmount}</div>
                          </div>
                          <div className="bg-[#172124] rounded-lg p-3">
                            <div className="text-xs text-[#6C7275]">Макс. сделка</div>
                            <div className="font-semibold text-white mt-1">
                              {subscription.settings.maxTradeAmount === null ? 'Без лимита' : `$${subscription.settings.maxTradeAmount}`}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="bg-[#0F1518] rounded-xl p-6 flex flex-col items-center justify-center">
                  <Copy className="w-10 h-10 text-[#4D5559] mb-2" />
                  <h4 className="text-lg font-medium mb-1">Нет копируемых трейдеров</h4>
                  <p className="text-center text-[#6C7275] text-sm max-w-md">
                    У вас пока нет копируемых трейдеров. Перейдите в раздел ТОП-100 чтобы начать копировать успешных трейдеров.
                  </p>
                  <button 
                    onClick={() => setActiveTab('top')}
                    className="mt-4 px-4 py-2 bg-[#252F33] text-white text-sm font-medium rounded-lg hover:bg-[#323F43] transition-colors"
                  >
                    Выбрать трейдера
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>

    {/* Модальное окно настроек копирования */}
    {isCopySettingsOpen && selectedTrader && (
      <CopySettingsModal
        isOpen={isCopySettingsOpen}
        onClose={() => setIsCopySettingsOpen(false)}
        onConfirm={handleConfirmCopySettings}
        traderName={selectedTrader.username}
      />
    )}
    </Fragment>
  );
}