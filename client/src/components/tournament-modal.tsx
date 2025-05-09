import React, { useState, useEffect, useRef } from 'react';
import { 
  Trophy, X, Users, Calendar, Coins, Clock, 
  Award, ArrowRight, ChevronUp, ChevronDown,
  TrendingUp, Zap, Check, Flag, Loader2
} from 'lucide-react';
import { useTradeStore } from '@/store/trade-store';
import { formatCurrency } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';

interface TournamentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Типизация для турнира
interface Tournament {
  id: number;
  name: string;
  description: string;
  startDate: Date | string;
  endDate: Date | string;
  prizePool: number | string;
  entryFee: number | string;
  maxParticipants: number | null;
  participantsCount?: number;
  status: 'upcoming' | 'active' | 'completed';
  createdAt?: Date | string;
}

// Типизация для участника турнира
interface TournamentParticipant {
  userId: number;
  username: string;
  profit: number | string;
  rank?: number;
  publicId?: string;
}



export default function TournamentModal({ isOpen, onClose }: TournamentModalProps) {
  const { currentUser } = useTradeStore();
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'details'>('list');
  const [activeTab, setActiveTab] = useState<'active' | 'upcoming' | 'completed'>('active');
  const [leaderboardExpanded, setLeaderboardExpanded] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  
  // Запрос на получение списка турниров с обработкой ошибок
  const { 
    data: tournaments = [], 
    isLoading: isLoadingTournaments,
    error: tournamentsError 
  } = useQuery({
    queryKey: ['/api/v2/tournaments/active'],
    enabled: isOpen, // Запрос выполняется только когда модальное окно открыто
    retry: 1,
    staleTime: 30000,
    refetchOnWindowFocus: false
  });
  
  // Запрос на получение списка участников для выбранного турнира
  const { 
    data: participants = [], 
    isLoading: isLoadingParticipants,
    error: participantsError,
    refetch: refetchParticipants
  } = useQuery({
    queryKey: ['/api/v2/tournaments', selectedTournament?.id, 'leaderboard'],
    enabled: isOpen && !!selectedTournament, // Запрос выполняется только когда выбран турнир
    retry: 1,
    staleTime: 30000,
    refetchOnWindowFocus: false
  });

  // Эффект для обработки нажатия Escape для закрытия модального окна
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  // Обработчик клика вне модального окна для закрытия
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Функция для фильтрации турниров по статусу
  const filterTournamentsByStatus = (status: 'active' | 'upcoming' | 'completed') => {
    return Array.isArray(tournaments) ? tournaments.filter((t: Tournament) => t.status === status) : [];
  };

  // Функция для форматирования даты
  const formatDate = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Функция для расчета оставшегося времени
  const getRemainingTime = (endDate: Date | string) => {
    const now = new Date();
    const endDateObj = typeof endDate === 'string' ? new Date(endDate) : endDate;
    const diff = endDateObj.getTime() - now.getTime();
    
    if (diff <= 0) return 'Завершен';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) {
      return `${days} д ${hours} ч`;
    } else if (hours > 0) {
      return `${hours} ч ${minutes} мин`;
    } else {
      return `${minutes} мин`;
    }
  };

  // Функция для отображения деталей турнира
  const viewTournamentDetails = (tournament: Tournament) => {
    setSelectedTournament(tournament);
    setViewMode('details');
  };

  // Функция для возврата к списку турниров
  const backToList = () => {
    setViewMode('list');
    setSelectedTournament(null);
    setLeaderboardExpanded(false);
  };

  // Мутация для присоединения к турниру
  const joinTournamentMutation = useMutation({
    mutationFn: async (tournamentId: number) => {
      const response = await fetch(`/api/v2/tournaments/${tournamentId}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userId: currentUser?.id })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Ошибка при присоединении к турниру');
      }
      
      return await response.json();
    },
    onSuccess: () => {
      // Обновляем список участников
      refetchParticipants();
      
      // Показываем анимацию конфетти
      setShowConfetti(true);
      setTimeout(() => {
        setShowConfetti(false);
      }, 3000);
    },
    onError: (error) => {
      console.error('Ошибка при присоединении к турниру:', error);
      alert(`Ошибка: ${error.message}`);
    },
    onSettled: () => {
      setIsJoining(false);
    }
  });
  
  // Функция для присоединения к турниру
  const joinTournament = async () => {
    if (!selectedTournament || !currentUser) return;
    
    // Проверяем, что у пользователя достаточно средств
    const entryFee = typeof selectedTournament.entryFee === 'string' 
      ? parseFloat(selectedTournament.entryFee) 
      : selectedTournament.entryFee;
      
    // Проверяем и получаем баланс пользователя
    if (!currentUser || currentUser.balance === undefined) {
      alert('Необходимо войти в систему для участия в турнире');
      return;
    }
    
    const userBalance = typeof currentUser.balance === 'string'
      ? parseFloat(currentUser.balance)
      : currentUser.balance;
    
    if (userBalance < entryFee) {
      alert('Недостаточно средств для участия в турнире');
      return;
    }
    
    setIsJoining(true);
    joinTournamentMutation.mutate(selectedTournament.id);
  };

  // Функция для определения, является ли пользователь участником турнира
  const isUserParticipant = () => {
    if (!selectedTournament || !currentUser) return false;
    return Array.isArray(participants) ? participants.some((p: TournamentParticipant) => p.userId === currentUser.id) : false;
  };

  // Функция для генерации списка призовых мест
  const getPrizeDistribution = (prizePool: number | string) => {
    const numPrizePool = typeof prizePool === 'string' ? parseFloat(prizePool) : prizePool;
    if (isNaN(numPrizePool)) return []; // Защита от некорректных значений
    
    return [
      { place: 1, amount: numPrizePool * 0.5, percent: '50%' },
      { place: 2, amount: numPrizePool * 0.25, percent: '25%' },
      { place: 3, amount: numPrizePool * 0.15, percent: '15%' },
      { place: 4, amount: numPrizePool * 0.07, percent: '7%' },
      { place: 5, amount: numPrizePool * 0.03, percent: '3%' },
    ];
  };

  if (!isOpen) return null;

  // Добавляем эффект задержки для решения проблемы скроллинга при первом открытии
  React.useEffect(() => {
    if (leaderboardExpanded) {
      const timer = setTimeout(() => {
        // Принудительно обновляем контейнер скролла через небольшую задержку
        const scrollContainer = document.querySelector('.tournament-leaderboard-container');
        if (scrollContainer) {
          scrollContainer.scrollTop = 0;
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [leaderboardExpanded]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden bg-gradient-to-br from-[#1E2628] to-[#0F1314] rounded-xl shadow-2xl"
            ref={modalRef}
          >
            {/* Декоративные элементы фона */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#36DE9A]/5 rounded-full -mt-20 -mr-20 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#FFD166]/5 rounded-full -mb-20 -ml-20 blur-3xl"></div>
            
            {/* Анимация конфетти */}
            {showConfetti && (
              <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
                <div className="confetti-container">
                  {Array.from({ length: 50 }).map((_, i) => {
                    const size = Math.random() * 10 + 5;
                    const color = ['#36DE9A', '#FFD166', '#5B8FF9', '#FF5C5C'][Math.floor(Math.random() * 4)];
                    const left = `${Math.random() * 100}%`;
                    const animationDuration = `${Math.random() * 3 + 2}s`;
                    const animationDelay = `${Math.random() * 0.5}s`;
                    
                    return (
                      <motion.div
                        key={i}
                        initial={{ top: '-10%', left, rotate: 0 }}
                        animate={{ top: '110%', rotate: 360 }}
                        transition={{ 
                          duration: parseFloat(animationDuration), 
                          delay: parseFloat(animationDelay),
                          ease: 'linear'
                        }}
                        style={{
                          position: 'absolute',
                          width: `${size}px`,
                          height: `${size}px`,
                          backgroundColor: color,
                          borderRadius: Math.random() > 0.5 ? '50%' : '0',
                          opacity: Math.random() * 0.7 + 0.3
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            )}
            
            {/* Заголовок модального окна */}
            <div className="flex items-center justify-between p-6 border-b border-[#252F33]">
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#FFD166]/30 to-[#EFB945]/10 flex items-center justify-center mr-4 border border-[#FFD166]/50 shadow-lg shadow-[#FFD166]/10 relative overflow-hidden">
                  <div className="absolute inset-0 opacity-20 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgZmlsbD0ibm9uZSI+PHBhdGggZD0iTTEyIDEuNWwtNC4yIDkuOEgyLjFsNy41IDYuMi0yLjcgMTAuMSA1LjEtNC4yIDQuMiA0LjItLjktMTAuMSA1LjEtNi4ySDE2LjJMMTIgMS41eiIgc3Ryb2tlPSIjRkZEMTY2IiBzdHJva2Utd2lkdGg9IjEuNSI+PC9wYXRoPjwvc3ZnPg==')]"></div>
                  <Trophy className="w-6 h-6 text-[#FFD166] drop-shadow-[0_2px_3px_rgba(255,209,102,0.4)]" />
                </div>
                <h2 className="text-xl font-bold text-white">
                  {viewMode === 'list' ? 'Турниры' : selectedTournament?.name}
                </h2>
              </div>
              <button 
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  onClose();
                }}
                className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#252F33]/60 transition-colors bg-[#1B2123]/80 border border-[#252F33] shadow-md z-20 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Содержимое модального окна */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
              {viewMode === 'list' ? (
                <div className="space-y-6">
                  {/* Вкладки для фильтрации турниров */}
                  <div className="flex space-x-2 border-b border-[#252F33] pb-4">
                    <button 
                      className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab === 'active' ? 'bg-[#36DE9A]/20 text-[#36DE9A]' : 'text-gray-300 hover:bg-[#252F33]/60'} transition-colors`}
                      onClick={() => setActiveTab('active')}
                    >
                      <Zap className="w-4 h-4 inline-block mr-2" />
                      Активные
                    </button>
                    <button 
                      className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab === 'upcoming' ? 'bg-[#5B8FF9]/20 text-[#5B8FF9]' : 'text-gray-300 hover:bg-[#252F33]/60'} transition-colors`}
                      onClick={() => setActiveTab('upcoming')}
                    >
                      <Calendar className="w-4 h-4 inline-block mr-2" />
                      Предстоящие
                    </button>
                    <button 
                      className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab === 'completed' ? 'bg-[#FFD166]/20 text-[#FFD166]' : 'text-gray-300 hover:bg-[#252F33]/60'} transition-colors`}
                      onClick={() => setActiveTab('completed')}
                    >
                      <Flag className="w-4 h-4 inline-block mr-2" />
                      Завершенные
                    </button>
                  </div>
                  
                  {/* Список турниров */}
                  <div className="space-y-4">
                    {isLoadingTournaments ? (
                      <div className="flex items-center justify-center py-10">
                        <Loader2 className="w-8 h-8 animate-spin text-[#36DE9A]" />
                        <span className="ml-2 text-white font-medium">Загрузка турниров...</span>
                      </div>
                    ) : tournamentsError ? (
                      <div className="rounded-lg bg-red-900/20 border border-red-900/30 p-5 text-center">
                        <p className="text-red-400">Ошибка при загрузке турниров. Пожалуйста, попробуйте позже.</p>
                      </div>
                    ) : filterTournamentsByStatus(activeTab).length > 0 ? (
                      filterTournamentsByStatus(activeTab).map((tournament: Tournament) => (
                        <motion.div 
                          key={tournament.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                          className="bg-gradient-to-br from-[#252F33]/80 to-[#1B2123]/80 p-5 rounded-xl border border-[#252F33]/60 hover:border-[#36DE9A]/40 transition-all cursor-pointer shadow-md group relative overflow-hidden"
                          onClick={() => viewTournamentDetails(tournament)}
                        >
                          {/* Иконка кубка в углу */}
                          <div className="absolute top-3 right-3 w-16 h-16 opacity-10 transform rotate-12 pointer-events-none">
                            <svg width="64" height="64" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-[#FFD166]">
                              <path d="M32 4l-8.4 19.6H4.2l15 12.4-5.4 20.2 18.2-12.4 17.2 12.4-5.4-20.2 15-12.4H40.4L32 4z" 
                                stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/>
                            </svg>
                          </div>
                          
                          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 relative overflow-hidden">
                            {/* Декоративный элемент */}
                            <div className="absolute -right-16 -top-16 w-32 h-32 rounded-full bg-[#36DE9A]/5 blur-2xl"></div>
                            
                            <div className="flex-1">
                              <div className="flex items-center mb-2">
                                <h3 className="text-lg font-bold text-white">{tournament.name}</h3>
                                <div className={`ml-3 px-2 py-0.5 text-xs font-medium rounded-md ${
                                  tournament.status === 'active' 
                                    ? 'bg-[#36DE9A]/20 text-[#36DE9A]' 
                                    : tournament.status === 'upcoming' 
                                      ? 'bg-[#5B8FF9]/20 text-[#5B8FF9]' 
                                      : 'bg-[#FFD166]/20 text-[#FFD166]'
                                }`}>
                                  {tournament.status === 'active' 
                                    ? 'Активный' 
                                    : tournament.status === 'upcoming' 
                                      ? 'Скоро начнется' 
                                      : 'Завершен'}
                                </div>
                              </div>
                              
                              <p className="text-gray-300 text-sm mb-4 line-clamp-2">
                                {tournament.description}
                              </p>
                              
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                                <div className="flex items-center">
                                  <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                                  <span className="text-gray-300">
                                    {formatDate(tournament.startDate)}
                                  </span>
                                </div>
                                
                                <div className="flex items-center">
                                  <Clock className="w-4 h-4 text-gray-400 mr-2" />
                                  <span className="text-gray-300">
                                    {getRemainingTime(tournament.endDate)}
                                  </span>
                                </div>
                                
                                <div className="flex items-center">
                                  <Users className="w-4 h-4 text-gray-400 mr-2" />
                                  <span className="text-gray-300">
                                    {Array.isArray(participants) ? participants.length : 0}/{tournament.maxParticipants || 'N/A'}
                                  </span>
                                </div>
                                
                                <div className="flex items-center">
                                  <Coins className="w-4 h-4 text-gray-400 mr-2" />
                                  <span className="text-gray-300">
                                    {formatCurrency(tournament.entryFee)}
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="md:w-40 flex flex-col items-center justify-center bg-gradient-to-br from-[#1B2123] to-[#13181A] p-3 rounded-lg border border-[#252F33] relative overflow-hidden">
                              {/* Декоративный фон */}
                              <div className="absolute inset-0 overflow-hidden opacity-10 pointer-events-none">
                                <div className="absolute top-0 left-0 transform -translate-x-1/2 -translate-y-1/2">
                                  <svg width="80" height="80" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-[#FFD166]">
                                    <circle cx="40" cy="40" r="38" stroke="currentColor" strokeWidth="4"/>
                                  </svg>
                                </div>
                                <div className="absolute bottom-0 right-0 transform translate-x-1/2 translate-y-1/2">
                                  <svg width="80" height="80" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-[#FFD166]">
                                    <circle cx="40" cy="40" r="38" stroke="currentColor" strokeWidth="4"/>
                                  </svg>
                                </div>
                              </div>
                              
                              <div className="text-gray-400 text-xs mb-1">Призовой фонд</div>
                              <div className="text-2xl font-bold text-[#FFD166]">
                                {formatCurrency(tournament.prizePool)}
                              </div>
                              <div className="mt-3 relative z-10">
                                <button 
                                  className="px-4 py-1.5 text-sm bg-gradient-to-r from-[#36DE9A] to-[#2dc987] text-black font-medium rounded-lg flex items-center hover:shadow-lg hover:shadow-[#36DE9A]/20 transition-all"
                                >
                                  <span>Подробнее</span>
                                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <div className="text-center py-12">
                        <Trophy className="w-12 h-12 text-gray-600 mx-auto mb-4 opacity-50" />
                        <h3 className="text-lg font-medium text-gray-400 mb-2">Нет доступных турниров</h3>
                        <p className="text-gray-500 text-sm max-w-md mx-auto">
                          {activeTab === 'active' 
                            ? 'В данный момент нет активных турниров. Проверьте предстоящие турниры или загляните позже.'
                            : activeTab === 'upcoming' 
                              ? 'Предстоящих турниров пока нет. Мы оповестим вас, когда появятся новые турниры.'
                              : 'У вас еще нет завершенных турниров. Примите участие в активных соревнованиях!'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                // Детальный просмотр турнира
                <div className="space-y-6">
                  {/* Кнопка назад */}
                  <button 
                    onClick={backToList}
                    className="flex items-center text-[#36DE9A] hover:bg-[#252F33]/60 mb-4 px-3 py-1.5 rounded-lg transition-all group"
                  >
                    <ArrowRight className="w-4 h-4 mr-2 transform rotate-180 group-hover:translate-x-[-2px] transition-transform" />
                    <span>Назад к списку</span>
                  </button>
                  
                  {selectedTournament && (
                    <>
                      {/* Информация о турнире */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Основная информация */}
                        <div className="md:col-span-2 bg-gradient-to-br from-[#252F33]/60 to-[#1B2123]/80 rounded-xl p-5 border border-[#252F33] relative overflow-hidden">
                          {/* Декоративный кубок в углу */}
                          <div className="absolute -top-4 -right-4 w-32 h-32 opacity-5 transform -rotate-12 pointer-events-none">
                            <svg width="128" height="128" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-[#FFD166]">
                              <path d="M64 12L38 56H10l36 26L32 120l32-24 32 24-14-38 36-26H90L64 12z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round"/>
                            </svg>
                          </div>
                          
                          <p className="text-gray-300 text-sm mb-5 bg-[#13181A]/50 p-4 rounded-lg border border-[#252F33]/50 shadow-inner relative z-10">
                            {selectedTournament.description}
                          </p>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div className="bg-[#13181A] p-3 rounded-lg">
                              <div className="flex items-center mb-1">
                                <Calendar className="w-4 h-4 text-[#36DE9A] mr-2" />
                                <span className="text-gray-400 text-sm">Начало</span>
                              </div>
                              <div className="text-gray-300 text-sm ml-6">
                                {formatDate(selectedTournament.startDate)}
                              </div>
                            </div>
                            
                            <div className="bg-[#13181A] p-3 rounded-lg">
                              <div className="flex items-center mb-1">
                                <Clock className="w-4 h-4 text-[#FF5C5C] mr-2" />
                                <span className="text-gray-400 text-sm">Завершение</span>
                              </div>
                              <div className="text-gray-300 text-sm ml-6">
                                {formatDate(selectedTournament.endDate)}
                              </div>
                            </div>
                            
                            <div className="bg-[#13181A] p-3 rounded-lg">
                              <div className="flex items-center mb-1">
                                <Users className="w-4 h-4 text-[#5B8FF9] mr-2" />
                                <span className="text-gray-400 text-sm">Участники</span>
                              </div>
                              <div className="text-gray-300 text-sm ml-6">
                                {Array.isArray(participants) ? participants.length : 0}/{selectedTournament.maxParticipants || 'N/A'}
                              </div>
                            </div>
                            
                            <div className="bg-[#13181A] p-3 rounded-lg">
                              <div className="flex items-center mb-1">
                                <Coins className="w-4 h-4 text-[#FFD166] mr-2" />
                                <span className="text-gray-400 text-sm">Взнос</span>
                              </div>
                              <div className="text-gray-300 text-sm ml-6">
                                {formatCurrency(selectedTournament.entryFee)}
                              </div>
                            </div>
                          </div>
                          
                          <div className="mt-5">
                            <h4 className="text-white text-base font-medium mb-3">Правила турнира</h4>
                            <ul className="list-disc pl-6 text-sm text-gray-300 space-y-2">
                              <li>Торгуйте любыми доступными активами на платформе</li>
                              <li>Победитель определяется по наибольшей прибыли в процентах</li>
                              <li>Минимальное количество сделок: 10</li>
                              <li>Минимальный размер сделки: {formatCurrency(
                                typeof selectedTournament.entryFee === 'string'
                                  ? parseFloat(selectedTournament.entryFee) / 10
                                  : selectedTournament.entryFee / 10
                              )}</li>
                              <li>В случае одинакового результата, победитель определяется по меньшему количеству убыточных сделок</li>
                            </ul>
                          </div>
                        </div>
                        
                        {/* Призовой фонд */}
                        <div className="bg-gradient-to-br from-[#252F33]/60 to-[#1B2123]/80 rounded-xl p-5 border border-[#252F33] relative overflow-hidden">
                          {/* Декоративные элементы */}
                          <div className="absolute -bottom-8 -left-8 w-32 h-32 opacity-5 pointer-events-none">
                            <svg width="128" height="128" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-[#FFD166]">
                              <circle cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="4"/>
                              <text x="64" y="80" textAnchor="middle" fill="currentColor" fontSize="80" fontWeight="bold">₽</text>
                            </svg>
                          </div>
                          
                          <h4 className="text-white text-base font-medium mb-3 flex items-center bg-gradient-to-r from-[#252F33] to-transparent p-2 rounded-lg relative z-10">
                            <Award className="w-5 h-5 text-[#FFD166] mr-2" />
                            Призовой фонд
                          </h4>
                          
                          <div className="flex items-center justify-center my-4">
                            <div className="text-3xl font-bold text-[#FFD166]">
                              {formatCurrency(selectedTournament.prizePool)}
                            </div>
                          </div>
                          
                          <div className="space-y-3 mt-5">
                            {getPrizeDistribution(
                              typeof selectedTournament.prizePool === 'string'
                                ? parseFloat(selectedTournament.prizePool)
                                : selectedTournament.prizePool
                            ).map((prize) => (
                              <div 
                                key={prize.place}
                                className={`flex items-center justify-between p-2 rounded-lg ${
                                  prize.place === 1 
                                    ? 'bg-gradient-to-r from-[#FFD166]/20 to-[#FFD166]/5 border border-[#FFD166]/30' 
                                    : prize.place === 2 
                                      ? 'bg-gradient-to-r from-[#E0E0E0]/20 to-[#E0E0E0]/5 border border-[#E0E0E0]/30' 
                                      : prize.place === 3 
                                        ? 'bg-gradient-to-r from-[#CD7F32]/20 to-[#CD7F32]/5 border border-[#CD7F32]/30' 
                                        : 'bg-[#13181A] border border-[#252F33]'
                                }`}
                              >
                                <div className="flex items-center">
                                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                                    prize.place === 1 
                                      ? 'bg-[#FFD166] text-black' 
                                      : prize.place === 2 
                                        ? 'bg-[#E0E0E0] text-black' 
                                        : prize.place === 3 
                                          ? 'bg-[#CD7F32] text-black' 
                                          : 'bg-[#252F33] text-white'
                                  }`}>
                                    {prize.place}
                                  </div>
                                  <span className="ml-2 text-gray-300">
                                    {prize.place === 1 
                                      ? '1 место' 
                                      : prize.place === 2 
                                        ? '2 место' 
                                        : prize.place === 3 
                                          ? '3 место' 
                                          : `${prize.place} место`}
                                  </span>
                                </div>
                                <div className="text-right">
                                  <div className="text-sm font-medium text-white">
                                    {formatCurrency(prize.amount)}
                                  </div>
                                  <div className="text-xs text-gray-400">
                                    {prize.percent}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          {/* Кнопка участия */}
                          {selectedTournament.status === 'active' && !isUserParticipant() && (
                            <div className="mt-6">
                              <button
                                onClick={joinTournament}
                                disabled={isJoining}
                                className={`w-full py-3 px-4 rounded-lg font-bold text-black ${
                                  isJoining 
                                    ? 'bg-gray-500 cursor-not-allowed' 
                                    : 'bg-gradient-to-r from-[#36DE9A] to-[#2dc987] hover:shadow-lg hover:shadow-[#36DE9A]/20 transition-all'
                                }`}
                              >
                                {isJoining ? (
                                  <span className="flex items-center justify-center">
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Регистрация...
                                  </span>
                                ) : (
                                  <span className="flex items-center justify-center">
                                    Участвовать за {formatCurrency(selectedTournament.entryFee)}
                                  </span>
                                )}
                              </button>
                              
                              <p className="text-xs text-gray-400 text-center mt-2">
                                Взнос будет списан с вашего баланса
                              </p>
                            </div>
                          )}
                          
                          {selectedTournament.status === 'active' && isUserParticipant() && (
                            <div className="mt-6 bg-[#36DE9A]/10 border border-[#36DE9A]/30 rounded-lg p-3 text-center">
                              <div className="flex items-center justify-center text-[#36DE9A] mb-1">
                                <Check className="w-5 h-5 mr-1" />
                                <span className="font-medium">Вы участвуете в турнире</span>
                              </div>
                              <p className="text-xs text-gray-300">
                                Торгуйте, чтобы повысить свой рейтинг
                              </p>
                            </div>
                          )}
                          
                          {selectedTournament.status === 'upcoming' && (
                            <div className="mt-6">
                              <button
                                className="w-full py-3 px-4 rounded-lg font-bold text-black bg-gradient-to-r from-[#5B8FF9] to-[#4A7DF7] hover:shadow-lg hover:shadow-[#5B8FF9]/20 transition-all"
                              >
                                <span className="flex items-center justify-center">
                                  Напомнить о начале
                                </span>
                              </button>
                              
                              <p className="text-xs text-gray-400 text-center mt-2">
                                Мы отправим уведомление, когда турнир начнется
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Таблица лидеров */}
                      <div className="mt-8">
                        <div 
                          className="flex items-center justify-between cursor-pointer bg-gradient-to-r from-[#252F33]/80 to-transparent p-3 rounded-lg"
                          onClick={() => setLeaderboardExpanded(!leaderboardExpanded)}
                        >
                          <h3 className="text-xl font-bold text-white flex items-center relative">
                            <TrendingUp className="w-5 h-5 text-[#36DE9A] mr-2" />
                            <span className="relative z-10">Таблица лидеров</span>
                            <div className="absolute -top-5 -left-7 h-10 w-10 bg-[#36DE9A]/10 rounded-full blur-md z-0"></div>
                          </h3>
                          <button className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#252F33]/60 transition-colors">
                            {leaderboardExpanded ? (
                              <ChevronUp className="w-5 h-5 text-gray-400" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-gray-400" />
                            )}
                          </button>
                        </div>
                        
                        <AnimatePresence>
                          {leaderboardExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.3 }}
                              className="mt-4"
                              style={{ overflow: 'visible' }}
                            >
                              <div className="tournament-leaderboard-container" style={{ overflow: 'auto', maxHeight: '400px' }}>
                                <table className="w-full border-collapse">
                                  <thead>
                                    <tr className="bg-gradient-to-r from-[#1B2123]/80 to-[#13181A]/80 border-b border-[#252F33]">
                                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Место</th>
                                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">Трейдер</th>
                                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-300">Прибыль</th>
                                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-300">Приз</th>
                                    </tr>
                                  </thead>
                                  <tbody className="relative">
                                    {/* Декоративный элемент для таблицы */}
                                    <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-transparent via-[#36DE9A]/02 to-transparent pointer-events-none"></div>
                                    
                                    {isLoadingParticipants ? (
                                      <tr>
                                        <td colSpan={4} className="px-4 py-8 text-center">
                                          <div className="flex items-center justify-center">
                                            <Loader2 className="w-6 h-6 animate-spin text-[#36DE9A]" />
                                            <span className="ml-2 text-gray-300">Загрузка участников...</span>
                                          </div>
                                        </td>
                                      </tr>
                                    ) : participantsError ? (
                                      <tr>
                                        <td colSpan={4} className="px-4 py-4 text-center">
                                          <div className="rounded-lg bg-red-900/20 border border-red-900/30 p-4">
                                            <p className="text-red-400 text-sm">Ошибка при загрузке участников. Пожалуйста, попробуйте позже.</p>
                                          </div>
                                        </td>
                                      </tr>
                                    ) : participants.length === 0 ? (
                                      <tr>
                                        <td colSpan={4} className="px-4 py-8 text-center">
                                          <p className="text-gray-400">В этом турнире еще нет участников. Станьте первым!</p>
                                        </td>
                                      </tr>
                                    ) : (
                                      participants.slice(0, 10).map((participant, index) => {
                                        const prize = index < 5 ? getPrizeDistribution(
                                          typeof selectedTournament.prizePool === 'string' 
                                            ? parseFloat(selectedTournament.prizePool)
                                            : selectedTournament.prizePool
                                        )[index] : null;
                                        
                                        return (
                                          <tr 
                                            key={participant.userId}
                                            className={`border-b border-[#252F33]/50 hover:bg-[#252F33]/30 transition-colors ${
                                              currentUser && participant.userId === currentUser.id 
                                                ? 'bg-[#36DE9A]/10' 
                                                : index === 0 ? 'bg-[#FFD166]/5'
                                                : index === 1 ? 'bg-[#E0E0E0]/5'
                                                : index === 2 ? 'bg-[#CD7F32]/5'
                                                : ''
                                            }`}
                                          >
                                            <td className="px-4 py-3">
                                              <div className="flex items-center">
                                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                                                  index === 0 
                                                    ? 'bg-[#FFD166] text-black' 
                                                    : index === 1 
                                                      ? 'bg-[#E0E0E0] text-black' 
                                                      : index === 2 
                                                        ? 'bg-[#CD7F32] text-black' 
                                                        : 'bg-[#252F33] text-white'
                                                }`}>
                                                  {index + 1}
                                                </div>
                                              </div>
                                            </td>
                                            <td className="px-4 py-3">
                                              <div className="flex items-center">
                                                <div className="w-8 h-8 rounded-full bg-[#252F33] flex items-center justify-center text-white text-xs font-medium mr-2">
                                                  {participant.username.substring(0, 2).toUpperCase()}
                                                </div>
                                                <span className="text-white">
                                                  {participant.username}
                                                  {currentUser && participant.userId === currentUser.id && (
                                                    <span className="text-xs text-[#36DE9A] ml-2">(Вы)</span>
                                                  )}
                                                </span>
                                              </div>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                              <span className={`font-medium ${
                                                (typeof participant.profit === 'string'
                                                  ? parseFloat(participant.profit) > 0 
                                                  : participant.profit > 0)
                                                  ? 'text-[#36DE9A]' 
                                                  : 'text-[#FF5C5C]'
                                              }`}>
                                                {formatCurrency(participant.profit)}
                                              </span>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                              {prize ? (
                                                <span className="text-[#FFD166] font-medium">
                                                  {formatCurrency(prize.amount)}
                                                </span>
                                              ) : (
                                                <span className="text-gray-500">—</span>
                                              )}
                                            </td>
                                          </tr>
                                        );
                                      })
                                    )}
                                  </tbody>
                                </table>
                              </div>
                              
                              {participants.length > 10 && (
                                <div className="mt-4 text-center">
                                  <button 
                                    className="px-4 py-2 bg-gradient-to-r from-[#252F33] to-[#1B2123] text-[#36DE9A] text-sm border border-[#252F33] rounded-lg hover:border-[#36DE9A]/30 hover:shadow-lg hover:shadow-[#36DE9A]/10 transition-all focus:outline-none"
                                  >
                                    <span className="flex items-center justify-center">
                                      <Users className="w-4 h-4 mr-2" />
                                      Показать всех участников
                                    </span>
                                  </button>
                                </div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}