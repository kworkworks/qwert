import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Trophy, TrendingUp, Award, DollarSign, Timer, Star, Gem, 
  LineChart, BarChart, Crown, Lightbulb, Shield, ArrowDownUp
} from 'lucide-react';
import { useTradeStore } from '@/store/trade-store';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AchievementsModal({ isOpen, onClose }: AchievementsModalProps) {
  const [selectedTab, setSelectedTab] = useState<'all' | 'completed' | 'progress'>('all');
  
  // Используем данные из хранилища для отслеживания прогресса достижений
  const tradeStore = useTradeStore();
  const { currentUser, trades } = tradeStore;
  const getTotalProfit = () => {
    if (!currentUser) return 0;
    return currentUser.totalProfit || 0;
  };
  const getWinRate = () => {
    if (!currentUser) return 0;
    return currentUser.totalTrades > 0 ? 
      currentUser.successTrades / currentUser.totalTrades : 0;
  };
  
  // Функция для расчета процента выполнения достижения
  const calculateProgress = (current: number, target: number): number => {
    return Math.min(100, Math.round((current / target) * 100));
  };
  
  // Подсчет числа сделок по разным валютным парам
  const getUniqueAssetCount = () => {
    const uniqueAssets = new Set(trades.map((trade: any) => trade.assetSymbol));
    return uniqueAssets.size;
  };
  
  // Подсчет числа успешных сделок подряд
  const getConsecutiveWins = () => {
    let maxStreak = 0;
    let currentStreak = 0;
    
    const sortedTrades = [...trades].sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    
    for (const trade of sortedTrades) {
      if (trade.profit > 0) {
        currentStreak++;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    }
    
    return maxStreak;
  };
  
  // Подсчет среднего процента прибыли по сделкам
  const getAverageProfitPercentage = () => {
    if (trades.length === 0) return 0;
    
    const profitPercentages = trades.map(trade => 
      (trade.profit / trade.amount) * 100
    );
    
    return profitPercentages.reduce((sum, p) => sum + p, 0) / trades.length;
  };
  
  // Получение максимального периода положительной прибыли (в днях)
  const getMaxProfitableDays = () => {
    if (trades.length === 0) return 0;
    
    // Группировка сделок по дням
    const tradesByDay = trades.reduce((acc, trade) => {
      const date = new Date(trade.createdAt).toISOString().split('T')[0];
      if (!acc[date]) acc[date] = [];
      acc[date].push(trade);
      return acc;
    }, {} as Record<string, any[]>);
    
    // Определение прибыльных дней
    const profitableDays = Object.entries(tradesByDay).map(([date, dayTrades]) => {
      const dayProfit = dayTrades.reduce((sum, trade) => sum + trade.profit, 0);
      return { date, isProfit: dayProfit > 0 };
    }).sort((a, b) => a.date.localeCompare(b.date));
    
    // Подсчет максимального периода прибыльных дней подряд
    let maxProfitDays = 0;
    let currentProfitDays = 0;
    
    for (const day of profitableDays) {
      if (day.isProfit) {
        currentProfitDays++;
        maxProfitDays = Math.max(maxProfitDays, currentProfitDays);
      } else {
        currentProfitDays = 0;
      }
    }
    
    return maxProfitDays;
  };
  
  // Определение, восстановился ли пользователь после убытков
  const hasRecoveredFromLosses = () => {
    if (trades.length < 5) return false;
    
    const sortedTrades = [...trades].sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    
    for (let i = 0; i <= sortedTrades.length - 5; i++) {
      const consecutiveLosses = sortedTrades.slice(i, i + 4).every(t => t.profit < 0);
      if (consecutiveLosses && i + 4 < sortedTrades.length) {
        // Проверяем, была ли положительная прибыль после серии убытков
        const subsequentTrades = sortedTrades.slice(i + 4);
        const totalProfit = subsequentTrades.reduce((sum, t) => sum + t.profit, 0);
        if (totalProfit > 0) return true;
      }
    }
    
    return false;
  };
  
  // Максимальная просадка в процентах
  const getMaxDrawdown = () => {
    if (trades.length === 0) return 0;
    
    const sortedTrades = [...trades].sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    
    let peak = 0;
    let maxDrawdown = 0;
    let cumulativeProfit = 0;
    
    for (const trade of sortedTrades) {
      cumulativeProfit += trade.profit;
      
      if (cumulativeProfit > peak) {
        peak = cumulativeProfit;
      }
      
      const drawdown = ((peak - cumulativeProfit) / peak) * 100;
      maxDrawdown = Math.max(maxDrawdown, drawdown || 0);
    }
    
    return maxDrawdown;
  };
  
  // Определение значений для каждого достижения
  const totalProfit = getTotalProfit() || 0;
  const winRate = getWinRate() || 0;
  const totalTrades = trades.length;
  const uniqueAssetCount = getUniqueAssetCount();
  const consecutiveWins = getConsecutiveWins();
  const averageProfitPercent = getAverageProfitPercentage();
  const maxProfitableDays = getMaxProfitableDays();
  const maxDrawdown = getMaxDrawdown();
  const hasRecovered = hasRecoveredFromLosses();
  
  // Создаем список достижений с реальными данными
  const achievements = [
    {
      id: 1,
      name: 'Стабильный рост',
      description: 'Достигните доходности +10% от начального депозита',
      icon: <LineChart className="w-6 h-6 text-[#36DE9A]" />,
      progress: calculateProgress(totalProfit, 100), // Предполагаем, что начальный депозит $1000
      completed: totalProfit >= 100,
      reward: '+100 XP',
      level: 1,
      category: 'beginner',
      current: `$${totalProfit.toFixed(2)}`,
      target: '$100.00'
    },
    {
      id: 2,
      name: 'Последовательность',
      description: 'Достигните соотношения выигрышей к убыткам 1.5:1 после 20+ сделок',
      icon: <TrendingUp className="w-6 h-6 text-[#36DE9A]" />,
      progress: totalTrades >= 20 ? calculateProgress(winRate * 100, 60) : calculateProgress(totalTrades, 20), // 60% винрейт = 1.5:1
      completed: totalTrades >= 20 && winRate >= 0.6,
      reward: '+175 XP',
      level: 2,
      category: 'intermediate',
      current: totalTrades >= 20 ? `${(winRate * 100).toFixed(1)}%` : `${totalTrades}/20 сделок`,
      target: totalTrades >= 20 ? '60.0%' : '20 сделок'
    },
    {
      id: 3,
      name: 'Стратегический подход',
      description: 'Заключите 50 сделок со средним процентом прибыли от 15%',
      icon: <Trophy className="w-6 h-6 text-[#36DE9A]" />,
      progress: totalTrades >= 50 ? calculateProgress(averageProfitPercent, 15) : calculateProgress(totalTrades, 50),
      completed: totalTrades >= 50 && averageProfitPercent >= 15,
      reward: '+300 XP',
      level: 3,
      category: 'advanced',
      current: totalTrades >= 50 ? `${averageProfitPercent.toFixed(1)}%` : `${totalTrades}/50 сделок`,
      target: totalTrades >= 50 ? '15.0%' : '50 сделок'
    },
    {
      id: 4,
      name: 'Серия побед',
      description: 'Выиграйте 5 сделок подряд',
      icon: <BarChart className="w-6 h-6 text-[#36DE9A]" />,
      progress: calculateProgress(consecutiveWins, 5),
      completed: consecutiveWins >= 5,
      reward: '+125 XP',
      level: 1,
      category: 'beginner',
      current: `${consecutiveWins}`,
      target: '5'
    },
    {
      id: 5,
      name: 'Управление рисками',
      description: 'Поддерживайте просадку не более 20% при общей прибыли от $1000',
      icon: <Shield className="w-6 h-6 text-[#36DE9A]" />,
      progress: totalProfit >= 1000 ? calculateProgress(20 - maxDrawdown, 20) : calculateProgress(totalProfit, 1000),
      completed: totalProfit >= 1000 && maxDrawdown <= 20,
      reward: '+250 XP',
      level: 2,
      category: 'intermediate',
      current: totalProfit >= 1000 ? `${maxDrawdown.toFixed(1)}%` : `$${totalProfit.toFixed(2)}`,
      target: totalProfit >= 1000 ? '20.0%' : '$1000.00'
    },
    {
      id: 6,
      name: 'Профессионал рынка',
      description: 'Достигните общей прибыли $5,000 при просадке не более 15%',
      icon: <Award className="w-6 h-6 text-[#36DE9A]" />,
      progress: calculateProgress(totalProfit, 5000),
      completed: totalProfit >= 5000 && maxDrawdown <= 15,
      reward: '+400 XP',
      level: 4,
      category: 'advanced',
      current: `$${totalProfit.toFixed(2)} / ${maxDrawdown.toFixed(1)}%`,
      target: '$5000.00 / 15.0%'
    },
    {
      id: 7,
      name: 'Объем торгов',
      description: 'Совершите 100 сделок с общим профитом',
      icon: <LineChart className="w-6 h-6 text-[#36DE9A]" />,
      progress: calculateProgress(totalTrades, 100),
      completed: totalTrades >= 100 && totalProfit > 0,
      reward: '+150 XP',
      level: 2,
      category: 'intermediate',
      current: `${totalTrades}${totalProfit > 0 ? ' с профитом' : ''}`,
      target: '100 сделок с профитом'
    },
    {
      id: 8,
      name: 'Мультирыночный аналитик',
      description: 'Получите прибыль на 4 разных рынках с разными характеристиками волатильности',
      icon: <BarChart className="w-6 h-6 text-[#36DE9A]" />,
      progress: calculateProgress(uniqueAssetCount, 4),
      completed: uniqueAssetCount >= 4,
      reward: '+225 XP',
      level: 3,
      category: 'intermediate',
      current: `${uniqueAssetCount}`,
      target: '4'
    },
    {
      id: 9,
      name: 'Психологическая устойчивость',
      description: 'Восстановитесь после 4 убыточных сделок подряд и выйдите в плюс',
      icon: <Award className="w-6 h-6 text-[#36DE9A]" />,
      progress: hasRecovered ? 100 : 0,
      completed: hasRecovered,
      reward: '+200 XP',
      level: 2,
      category: 'intermediate',
      current: hasRecovered ? 'Выполнено' : 'Не выполнено',
      target: 'Восстановление после убытков'
    },
    {
      id: 10,
      name: 'Долгосрочная стратегия',
      description: 'Поддерживайте положительную прибыль в течение 10 дней подряд',
      icon: <Timer className="w-6 h-6 text-[#36DE9A]" />,
      progress: calculateProgress(maxProfitableDays, 10),
      completed: maxProfitableDays >= 10,
      reward: '+275 XP',
      level: 3,
      category: 'advanced',
      current: `${maxProfitableDays} дней`,
      target: '10 дней'
    },
    {
      id: 11,
      name: 'Крупные сделки',
      description: 'Заключите 5 успешных сделок с суммой от $1000 каждая',
      icon: <Star className="w-6 h-6 text-[#36DE9A]" />,
      progress: calculateProgress(trades.filter(t => t.amount >= 1000 && t.profit > 0).length, 5),
      completed: trades.filter(t => t.amount >= 1000 && t.profit > 0).length >= 5,
      reward: '+350 XP',
      level: 4,
      category: 'advanced',
      current: `${trades.filter(t => t.amount >= 1000 && t.profit > 0).length}`,
      target: '5'
    },
    {
      id: 12,
      name: 'Мастер диверсификации',
      description: 'Создайте прибыльный портфель из 5+ активов одновременно',
      icon: <Gem className="w-6 h-6 text-[#36DE9A]" />,
      progress: calculateProgress(uniqueAssetCount, 5),
      completed: uniqueAssetCount >= 5 && totalProfit > 0,
      reward: '+275 XP',
      level: 3,
      category: 'advanced',
      current: `${uniqueAssetCount} активов`,
      target: '5 активов'
    },
    {
      id: 13,
      name: 'Стабильный трейдер',
      description: 'Удерживайте винрейт не менее 55% на 50+ сделках',
      icon: <ArrowDownUp className="w-6 h-6 text-[#36DE9A]" />,
      progress: totalTrades >= 50 ? calculateProgress(winRate * 100, 55) : calculateProgress(totalTrades, 50),
      completed: totalTrades >= 50 && winRate >= 0.55,
      reward: '+225 XP',
      level: 3,
      category: 'advanced',
      current: totalTrades >= 50 ? `${(winRate * 100).toFixed(1)}%` : `${totalTrades}/50 сделок`,
      target: totalTrades >= 50 ? '55.0%' : '50 сделок'
    },
    {
      id: 14,
      name: 'Высшая лига',
      description: 'Войдите в ТОП-10 трейдеров по прибыльности на платформе',
      icon: <Crown className="w-6 h-6 text-[#36DE9A]" />,
      progress: 0, // Этот параметр будет приходить с сервера
      completed: false, // Этот параметр будет приходить с сервера
      reward: '+500 XP',
      level: 5,
      category: 'advanced',
      current: 'В процессе',
      target: 'ТОП-10'
    },
    {
      id: 15,
      name: 'Шаблоны прибыли',
      description: 'Выявите 3 успешных паттерна торговли, использующихся в вашей стратегии',
      icon: <Lightbulb className="w-6 h-6 text-[#36DE9A]" />,
      progress: totalTrades >= 100 && winRate >= 0.6 ? 100 : calculateProgress(totalTrades, 100),
      completed: totalTrades >= 100 && winRate >= 0.6,
      reward: '+350 XP',
      level: 4,
      category: 'advanced',
      current: totalTrades >= 100 ? `${(winRate * 100).toFixed(1)}%` : `${totalTrades}/100 сделок`,
      target: '100 сделок с 60% винрейтом'
    }
  ];

  // Фильтрация достижений в зависимости от выбранной вкладки
  const filteredAchievements = selectedTab === 'all' 
    ? achievements 
    : selectedTab === 'completed' 
      ? achievements.filter(a => a.completed) 
      : achievements.filter(a => !a.completed);

  // Расчет прогресса уровня
  const totalXP = achievements
    .filter(a => a.completed)
    .reduce((sum, a) => {
      // Извлекаем числовое значение XP из строки вида "+100 XP"
      const xpMatch = a.reward.match(/\+(\d+)\s*XP/);
      return sum + (xpMatch ? parseInt(xpMatch[1]) : 0);
    }, 0);
    
  // Уровни и их пороговые значения XP
  const levelThresholds = [
    { level: 1, threshold: 0, bonus: '+1%' },
    { level: 2, threshold: 500, bonus: '+2%' },
    { level: 3, threshold: 750, bonus: '+3%' },
    { level: 4, threshold: 1200, bonus: '+4%' },
    { level: 5, threshold: 2000, bonus: '+5%' },
    { level: 6, threshold: 3000, bonus: '+6%' },
    { level: 7, threshold: 4500, bonus: '+7%' },
    { level: 8, threshold: 6000, bonus: '+8%' },
    { level: 9, threshold: 8000, bonus: '+9%' },
    { level: 10, threshold: 10000, bonus: '+10%' }
  ];
  
  // Определение текущего уровня и прогресса к следующему
  const currentLevelInfo = levelThresholds.reduce((result, levelInfo, index) => {
    if (totalXP >= levelInfo.threshold) {
      result.currentLevel = levelInfo.level;
      result.currentBonus = levelInfo.bonus;
      
      // Расчет прогресса к следующему уровню
      if (index < levelThresholds.length - 1) {
        const nextLevel = levelThresholds[index + 1];
        const xpForCurrentLevel = levelInfo.threshold;
        const xpForNextLevel = nextLevel.threshold;
        const xpNeeded = xpForNextLevel - xpForCurrentLevel;
        const xpProgress = totalXP - xpForCurrentLevel;
        result.progressToNextLevel = Math.min(100, (xpProgress / xpNeeded) * 100);
        result.nextLevel = nextLevel.level;
        result.xpToNextLevel = xpForNextLevel - totalXP;
      } else {
        result.progressToNextLevel = 100;
        result.nextLevel = levelInfo.level;
        result.xpToNextLevel = 0;
      }
    }
    return result;
  }, { 
    currentLevel: 0, 
    currentBonus: '+0%', 
    progressToNextLevel: 0, 
    nextLevel: 1, 
    xpToNextLevel: levelThresholds[0].threshold 
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          className="fixed inset-0 z-50 bg-black bg-opacity-60 flex items-center justify-center overflow-y-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div 
            className="bg-[#101518] border border-[#1D292D] rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto py-6 px-5 m-4"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: "spring", damping: 15 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Заголовок и кнопка закрытия */}
            <div className="flex items-center justify-between mb-6 px-1">
              <div className="flex items-center">
                <Award className="w-7 h-7 text-[#36DE9A] mr-3" />
                <h2 className="text-2xl font-bold text-white">Достижения и бонусы</h2>
              </div>
              <button 
                onClick={onClose} 
                className="p-2 rounded-full bg-[#172124] hover:bg-[#243238] text-gray-400 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Информация о текущем уровне и бонусе */}
            <div className="bg-gradient-to-r from-[#172A24] to-[#1A2428] border border-[#36DE9A]/30 p-5 rounded-lg mb-6">
              <div className="flex flex-col md:flex-row justify-between mb-4">
                <div>
                  <h3 className="text-white text-lg font-medium mb-2 flex items-center">
                    <Crown className="w-5 h-5 text-[#FFD700] mr-2" />
                    Уровень {currentLevelInfo.currentLevel}
                  </h3>
                  <p className="text-gray-300 mb-3">
                    Выполняйте достижения для получения опыта и увеличения уровня.
                    Каждый уровень дает процентный бонус к прибыли.
                  </p>
                </div>
                <div className="flex items-center mt-3 md:mt-0">
                  <div className="bg-[#1A2428] rounded-lg p-3 flex flex-col items-center border border-[#36DE9A]/20">
                    <span className="text-gray-400 text-sm">Бонус к прибыли</span>
                    <span className="text-3xl font-bold text-[#36DE9A]">{currentLevelInfo.currentBonus}</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-2">
                <div className="flex justify-between mb-2">
                  <div className="flex items-center">
                    <span className="text-sm text-gray-400 mr-2">Прогресс к уровню {currentLevelInfo.nextLevel}</span>
                    <span className="text-sm text-[#36DE9A]">{totalXP} / {totalXP + currentLevelInfo.xpToNextLevel} XP</span>
                  </div>
                  <span className="text-sm text-gray-300">{Math.round(currentLevelInfo.progressToNextLevel)}%</span>
                </div>
                <div className="w-full bg-[#1A2428] rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-[#36DE9A] to-[#00BFA5] h-3 rounded-full" 
                    style={{ width: `${currentLevelInfo.progressToNextLevel}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-400 mt-2">
                  {currentLevelInfo.xpToNextLevel > 0 ? 
                    `Осталось ${currentLevelInfo.xpToNextLevel} XP до следующего уровня` : 
                    'Максимальный уровень достигнут!'
                  }
                </div>
              </div>
            </div>

            {/* Вкладки для фильтрации достижений */}
            <div className="flex mb-5 bg-[#172124] rounded-lg border border-[#1D292D] p-1">
              <button 
                onClick={() => setSelectedTab('all')} 
                className={`flex-1 py-2 rounded-md font-medium text-sm flex items-center justify-center gap-2 transition-all duration-300 ${selectedTab === 'all' ? 'bg-[#243238] text-[#36DE9A]' : 'text-gray-400 hover:text-white'}`}
              >
                <Trophy size={16} />
                <span>Все достижения</span>
              </button>
              <button 
                onClick={() => setSelectedTab('completed')} 
                className={`flex-1 py-2 rounded-md font-medium text-sm flex items-center justify-center gap-2 transition-all duration-300 ${selectedTab === 'completed' ? 'bg-[#243238] text-[#36DE9A]' : 'text-gray-400 hover:text-white'}`}
              >
                <Award size={16} />
                <span>Выполненные</span>
              </button>
              <button 
                onClick={() => setSelectedTab('progress')} 
                className={`flex-1 py-2 rounded-md font-medium text-sm flex items-center justify-center gap-2 transition-all duration-300 ${selectedTab === 'progress' ? 'bg-[#243238] text-[#36DE9A]' : 'text-gray-400 hover:text-white'}`}
              >
                <TrendingUp size={16} />
                <span>В процессе</span>
              </button>
            </div>

            {/* Таблица порогов уровней */}
            <div className="bg-[#172124] border border-[#1D292D] p-4 rounded-lg mb-6">
              <h3 className="text-white text-lg font-medium mb-3">Таблица уровней и бонусов</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#243238]">
                      <th className="text-left px-3 py-2 text-gray-400">Уровень</th>
                      <th className="text-left px-3 py-2 text-gray-400">Требуемый XP</th>
                      <th className="text-left px-3 py-2 text-gray-400">Бонус к прибыли</th>
                    </tr>
                  </thead>
                  <tbody>
                    {levelThresholds.map((level, index) => (
                      <tr 
                        key={level.level} 
                        className={`border-b border-[#243238]/50 ${level.level === currentLevelInfo.currentLevel ? 'bg-[#243238]/40' : ''}`}
                      >
                        <td className="px-3 py-2 text-sm">
                          <span className={`${level.level === currentLevelInfo.currentLevel ? 'text-[#36DE9A]' : 'text-white'} font-medium`}>
                            {level.level}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-sm text-gray-300">{level.threshold} XP</td>
                        <td className="px-3 py-2 text-sm">
                          <span className={`${level.level === currentLevelInfo.currentLevel ? 'text-[#36DE9A]' : 'text-[#3387FF]'} font-medium`}>
                            {level.bonus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Список достижений */}
            <h3 className="text-white text-lg font-medium mb-4 px-1 flex items-center">
              <Star className="text-[#FFD700] w-5 h-5 mr-2" />
              {selectedTab === 'all' ? 'Все достижения' : 
               selectedTab === 'completed' ? 'Выполненные достижения' : 'Достижения в процессе'} 
              <span className="text-gray-400 text-sm ml-2">({filteredAchievements.length})</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredAchievements.map((achievement) => (
                <motion.div
                  key={achievement.id}
                  className={`${achievement.completed 
                    ? 'bg-[#172A24] border-[#36DE9A]/30' 
                    : 'bg-[#172124] border-[#1D292D]'} 
                    p-4 rounded-lg border`}
                  whileHover={{ y: -5, boxShadow: "0 5px 15px rgba(0,0,0,0.1)" }}
                  transition={{ type: "spring", stiffness: 300, damping: 15 }}
                >
                  <div className="flex mb-3">
                    <div className={`${achievement.completed 
                      ? 'bg-[#36DE9A]/20' 
                      : 'bg-[#1A2428]'} 
                      p-3 rounded-md mr-4 flex-shrink-0`}>
                      {achievement.icon}
                    </div>
                    <div>
                      <h3 className="text-white font-medium">{achievement.name}</h3>
                      <p className="text-gray-400 text-sm mt-1">{achievement.description}</p>
                      <div className="text-xs text-gray-500 mt-1">
                        Категория: <span className={`
                          ${achievement.category === 'beginner' ? 'text-green-400' : 
                            achievement.category === 'intermediate' ? 'text-blue-400' : 
                            'text-purple-400'}
                        `}>
                          {achievement.category === 'beginner' ? 'Начальный' : 
                           achievement.category === 'intermediate' ? 'Продвинутый' : 
                           'Эксперт'}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-3">
                    <div className="flex justify-between mb-1">
                      <span className="text-xs text-gray-400">Прогресс</span>
                      <span className="text-xs text-gray-300">{achievement.progress}%</span>
                    </div>
                    <div className="w-full bg-[#1A2428] rounded-full h-2">
                      <div 
                        className={`${achievement.completed ? 'bg-[#36DE9A]' : 'bg-[#3387FF]'} h-2 rounded-full`} 
                        style={{ width: `${achievement.progress}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="mt-3 flex items-center justify-between">
                    <div className="text-xs text-gray-400">
                      Награда: <span className="text-[#FFD700] font-medium">{achievement.reward}</span>
                    </div>
                    {achievement.completed ? (
                      <div className="text-xs text-white bg-[#36DE9A] px-2 py-1 rounded-full">
                        Выполнено
                      </div>
                    ) : (
                      <div className="text-xs text-white bg-[#3387FF]/80 px-2 py-1 rounded-full">
                        В процессе
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}