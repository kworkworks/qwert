import React, { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { 
  Trophy, 
  X, 
  Calendar, 
  Clock, 
  Users, 
  Coins, 
  TrendingUp, 
  ArrowRight, 
  Award, 
  Zap, 
  Flag, 
  Check, 
  ChevronUp, 
  ChevronDown, 
  User,
  Loader2,
  CreditCard
} from 'lucide-react';
import { useTradeStore } from '@/store/trade-store';
import { formatCurrency } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";

interface TournamentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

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

interface TournamentParticipant {
  userId: number;
  username: string;
  profit: number | string;
  rank?: number;
  publicId?: string;
}

export default function TournamentModalNew({ isOpen, onClose }: TournamentModalProps) {
  const { currentUser } = useTradeStore();
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<'list' | 'details'>('list');
  const [activeTab, setActiveTab] = useState<'active' | 'upcoming' | 'completed'>('active');
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  
  // Запрос на получение списка турниров
  const { 
    data: tournaments = [], 
    isLoading: isLoadingTournaments,
    error: tournamentsError 
  } = useQuery({
    queryKey: ['/api/v2/tournaments/active'],
    enabled: isOpen, // Запрос выполняется только когда модальное окно открыто
    refetchOnWindowFocus: false
  });
  
  // Запрос на получение списка участников для выбранного турнира
  const { 
    data: participants = [], 
    isLoading: isLoadingParticipants,
    error: participantsError,
    refetch: refetchParticipants
  } = useQuery({
    queryKey: ['/api/v2/tournaments/participants', selectedTournament?.id],
    enabled: isOpen && !!selectedTournament, // Запрос выполняется только когда выбран турнир
    refetchOnWindowFocus: false
  });

  // Эффект для закрытия модального окна по нажатию Escape
  useEffect(() => {
    if (!isOpen) return;
    
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Эффект для закрытия модального окна при клике вне него
  useEffect(() => {
    if (!isOpen) return;
    
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  // Функция для фильтрации турниров по статусу
  const filterTournamentsByStatus = (status: 'active' | 'upcoming' | 'completed') => {
    return tournaments.filter(t => t.status === status);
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

  // Кэшируем результаты расчета оставшегося времени
  const [remainingTimeCache] = useState<Map<string, { value: string, lastUpdate: number }>>(new Map());
  
  // Функция для расчета оставшегося времени с кэшированием
  const getRemainingTime = (endDate: Date | string) => {
    const endDateStr = typeof endDate === 'string' ? endDate : endDate.toISOString();
    const now = Date.now();
    
    // Проверяем кэш и возвращаем значение, если прошло менее 3 секунд
    const cacheEntry = remainingTimeCache.get(endDateStr);
    if (cacheEntry && now - cacheEntry.lastUpdate < 3000) {
      return cacheEntry.value;
    }
    
    // Рассчитываем новое значение
    const endDateObj = typeof endDate === 'string' ? new Date(endDate) : endDate;
    const diff = endDateObj.getTime() - now;
    
    if (diff <= 0) {
      const result = 'Завершен';
      remainingTimeCache.set(endDateStr, { value: result, lastUpdate: now });
      return result;
    }
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    let result;
    if (days > 0) {
      result = `${days} д ${hours} ч ${minutes} мин ${seconds} сек`;
    } else if (hours > 0) {
      result = `${hours} ч ${minutes} мин ${seconds} сек`;
    } else if (minutes > 0) {
      result = `${minutes} мин ${seconds} сек`;
    } else {
      result = `${seconds} сек`;
    }
    
    // Сохраняем результат в кэш
    remainingTimeCache.set(endDateStr, { value: result, lastUpdate: now });
    return result;
  };

  // Функция для просмотра деталей турнира
  const viewTournamentDetails = (tournament: Tournament) => {
    setSelectedTournament(tournament);
    setViewMode('details');
  };

  // Функция для возврата к списку турниров
  const backToList = () => {
    setViewMode('list');
    setSelectedTournament(null);
  };

  // Функция для распределения призового фонда
  const getPrizeDistribution = (prizePool: number | string, tournamentType: string = 'standard') => {
    const poolAmount = typeof prizePool === 'string' ? parseFloat(prizePool) : prizePool;
    if (isNaN(poolAmount)) return [];
    
    // Определяем тип турнира по имени
    const isFreeDaily = selectedTournament && selectedTournament.name && 
                       selectedTournament.name.includes('ежедневный');
    const isHourly = selectedTournament && selectedTournament.name && 
                    selectedTournament.name.includes('ежечасный');
    
    // Распределение для ежедневного бесплатного турнира (3 призовых места)
    if (isFreeDaily) {
      return [
        { place: 1, amount: poolAmount * 0.5, percent: '50%' },
        { place: 2, amount: poolAmount * 0.3, percent: '30%' },
        { place: 3, amount: poolAmount * 0.2, percent: '20%' }
      ];
    } 
    // Распределение для ежечасного турнира (10 призовых мест)
    else if (isHourly) {
      return [
        { place: 1, amount: poolAmount * 0.25, percent: '25%' },
        { place: 2, amount: poolAmount * 0.15, percent: '15%' },
        { place: 3, amount: poolAmount * 0.12, percent: '12%' },
        { place: 4, amount: poolAmount * 0.10, percent: '10%' },
        { place: 5, amount: poolAmount * 0.08, percent: '8%' },
        { place: 6, amount: poolAmount * 0.08, percent: '8%' },
        { place: 7, amount: poolAmount * 0.07, percent: '7%' },
        { place: 8, amount: poolAmount * 0.06, percent: '6%' },
        { place: 9, amount: poolAmount * 0.05, percent: '5%' },
        { place: 10, amount: poolAmount * 0.04, percent: '4%' },
      ];
    } 
    // Стандартное распределение для остальных турниров (5 призовых мест)
    else {
      return [
        { place: 1, amount: poolAmount * 0.5, percent: '50%' },
        { place: 2, amount: poolAmount * 0.25, percent: '25%' },
        { place: 3, amount: poolAmount * 0.15, percent: '15%' },
        { place: 4, amount: poolAmount * 0.07, percent: '7%' },
        { place: 5, amount: poolAmount * 0.03, percent: '3%' },
      ];
    }
  };
  
  // Проверяем, является ли пользователь участником турнира
  const isUserParticipant = () => {
    if (!selectedTournament || !currentUser) return false;
    return participants.some(p => p.userId === currentUser.id);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div 
        className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden bg-gradient-to-br from-[#1E2628] to-[#0F1314] rounded-xl shadow-2xl"
        ref={modalRef}
      >
        {/* Шапка модального окна */}
        <div className="flex items-center justify-between p-6 border-b border-[#252F33]">
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#FFD166]/30 to-[#EFB945]/10 flex items-center justify-center mr-4 border border-[#FFD166]/50 shadow-lg shadow-[#FFD166]/10">
              <Trophy className="w-6 h-6 text-[#FFD166]" />
            </div>
            <h2 className="text-xl font-bold text-white">
              {viewMode === 'list' ? 'Турниры' : selectedTournament?.name}
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#252F33]/60 transition-colors"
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
                {filterTournamentsByStatus(activeTab).map((tournament) => (
                  <div 
                    key={tournament.id}
                    onClick={() => viewTournamentDetails(tournament)}
                    className="bg-gradient-to-br from-[#252F33]/80 to-[#1B2123]/80 p-5 rounded-xl border border-[#252F33]/60 hover:border-[#36DE9A]/40 transition-all cursor-pointer shadow-md group"
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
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
                        
                        <p className="text-gray-300 text-sm mb-4">{tournament.description}</p>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                            <span className="text-gray-300">{formatDate(tournament.startDate)}</span>
                          </div>
                          
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 text-gray-400 mr-2" />
                            <span className="text-gray-300">{getRemainingTime(tournament.endDate)}</span>
                          </div>
                          
                          <div className="flex items-center">
                            <Users className="w-4 h-4 text-gray-400 mr-2" />
                            <span className="text-gray-300">
                              {tournament.participantsCount || 0}/{tournament.maxParticipants || 'N/A'}
                            </span>
                          </div>
                          
                          <div className="flex items-center">
                            <Coins className="w-4 h-4 text-gray-400 mr-2" />
                            <span className="text-gray-300">{formatCurrency(tournament.entryFee)}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="md:w-40 flex flex-col items-center justify-center bg-gradient-to-br from-[#1B2123] to-[#13181A] p-3 rounded-lg border border-[#252F33]">
                        <div className="text-gray-400 text-xs mb-1">Призовой фонд</div>
                        <div className="text-2xl font-bold text-[#FFD166]">
                          {formatCurrency(tournament.prizePool)}
                        </div>
                        <div className="mt-3">
                          <button className="px-4 py-1.5 text-sm bg-gradient-to-r from-[#36DE9A] to-[#2dc987] text-black font-medium rounded-lg flex items-center">
                            <span>Подробнее</span>
                            <ArrowRight className="w-4 h-4 ml-1" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {filterTournamentsByStatus(activeTab).length === 0 && (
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
            <div className="space-y-6">
              {selectedTournament && (
                <>
                  {/* Кнопка назад */}
                  <button 
                    onClick={backToList}
                    className="flex items-center text-[#36DE9A] hover:bg-[#252F33]/60 mb-4 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <ArrowRight className="w-4 h-4 mr-2 transform rotate-180" />
                    <span>Назад к списку</span>
                  </button>
                  
                  {/* Информация о турнире */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Основная информация */}
                    <div className="md:col-span-2 bg-gradient-to-br from-[#252F33]/60 to-[#1B2123]/80 rounded-xl p-5 border border-[#252F33]">
                      <p className="text-gray-300 text-sm mb-5 bg-[#13181A]/50 p-4 rounded-lg border border-[#252F33]/50">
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
                            {selectedTournament.participantsCount || participants.length}/{selectedTournament.maxParticipants || 'N/A'}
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
                          <li>В случае одинакового результата, победитель определяется по меньшему количеству убыточных сделок</li>
                          {selectedTournament.name.includes('ежедневный') && (
                            <li className="text-[#36DE9A]">Ежедневный бесплатный турнир с 3 призовыми местами</li>
                          )}
                          {selectedTournament.name.includes('ежечасный') && (
                            <li className="text-[#5B8FF9]">Ежечасный турнир с 10 призовыми местами</li>
                          )}
                          {currentUser && currentUser.demo_balance === "0" && (
                            <li className="text-amber-400">При нулевом балансе вы можете докупить турнирный баланс</li>
                          )}
                        </ul>
                      </div>
                    </div>
                    
                    {/* Призовой фонд */}
                    <div className="bg-gradient-to-br from-[#252F33]/60 to-[#1B2123]/80 rounded-xl p-5 border border-[#252F33]">
                      <h4 className="text-white text-base font-medium mb-3 flex items-center">
                        <Award className="w-5 h-5 text-[#FFD166] mr-2" />
                        Призовой фонд
                      </h4>
                      
                      <div className="flex items-center justify-center my-4">
                        <div className="text-3xl font-bold text-[#FFD166]">
                          {formatCurrency(selectedTournament.prizePool)}
                        </div>
                      </div>
                      
                      <div className="space-y-3 mt-5">
                        {getPrizeDistribution(selectedTournament.prizePool).map((prize) => (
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
                            className="w-full py-3 px-4 rounded-lg font-bold text-black bg-gradient-to-r from-[#36DE9A] to-[#2dc987]"
                            onClick={() => {
                              if (currentUser) {
                                // Отправляем запрос на регистрацию в турнире
                                fetch(`/api/v2/tournaments/${selectedTournament.id}/join`, {
                                  method: 'POST',
                                  headers: {
                                    'Content-Type': 'application/json'
                                  },
                                  body: JSON.stringify({ userId: currentUser.id })
                                })
                                .then(response => response.json())
                                .then(data => {
                                  if (data.success) {
                                    // Обновляем данные после успешной регистрации
                                    refetchParticipants();
                                    toast({
                                      title: "Успешно!",
                                      description: "Вы зарегистрированы в турнире",
                                      variant: "success"
                                    });
                                  } else {
                                    toast({
                                      title: "Ошибка",
                                      description: data.error || "Не удалось зарегистрироваться в турнире",
                                      variant: "destructive"
                                    });
                                  }
                                })
                                .catch(error => {
                                  toast({
                                    title: "Ошибка",
                                    description: "Не удалось отправить запрос на регистрацию",
                                    variant: "destructive"
                                  });
                                });
                              }
                            }}
                          >
                            <span className="flex items-center justify-center">
                              Участвовать за {formatCurrency(selectedTournament.entryFee)}
                            </span>
                          </button>
                          
                          <p className="text-xs text-gray-400 text-center mt-2">
                            Взнос будет списан с вашего баланса
                          </p>
                        </div>
                      )}
                      
                      {selectedTournament.status === 'active' && isUserParticipant() && (
                        <div className="mt-6">
                          <div className="bg-[#36DE9A]/10 border border-[#36DE9A]/30 rounded-lg p-3 text-center mb-3">
                            <div className="flex items-center justify-center text-[#36DE9A] mb-1">
                              <Check className="w-5 h-5 mr-1" />
                              <span className="font-medium">Вы участвуете в турнире</span>
                            </div>
                            <p className="text-xs text-gray-300">
                              Торгуйте, чтобы повысить свой рейтинг
                            </p>
                          </div>
                          
                          {/* Кнопка докупки баланса, если баланс равен 0 */}
                          {currentUser && currentUser.demo_balance === "0" && (
                            <button
                              className="w-full py-3 px-4 rounded-lg font-bold text-black bg-gradient-to-r from-[#FFD166] to-[#EFB945]"
                              onClick={() => {
                                if (currentUser) {
                                  // Отправляем запрос на пополнение баланса
                                  fetch(`/api/v2/tournaments/${selectedTournament.id}/refill`, {
                                    method: 'POST',
                                    headers: {
                                      'Content-Type': 'application/json'
                                    },
                                    body: JSON.stringify({ 
                                      userId: currentUser.id,
                                      amount: 10 // Фиксированная сумма пополнения
                                    })
                                  })
                                  .then(response => response.json())
                                  .then(data => {
                                    if (data.success) {
                                      toast({
                                        title: "Успешно!",
                                        description: "Турнирный баланс пополнен на $10",
                                        variant: "success"
                                      });
                                    } else {
                                      toast({
                                        title: "Ошибка",
                                        description: data.error || "Не удалось пополнить баланс",
                                        variant: "destructive"
                                      });
                                    }
                                  })
                                  .catch(error => {
                                    toast({
                                      title: "Ошибка",
                                      description: "Не удалось отправить запрос на пополнение",
                                      variant: "destructive"
                                    });
                                  });
                                }
                              }}
                            >
                              <span className="flex items-center justify-center">
                                <CreditCard className="w-4 h-4 mr-2" />
                                Докупить баланс за $10
                              </span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Таблица лидеров */}
                  <div className="mt-8">
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                      <TrendingUp className="w-5 h-5 text-[#36DE9A] mr-2" />
                      <span>Таблица лидеров</span>
                    </h3>
                    
                    <div className="rounded-lg bg-[#13181A] border border-[#252F33] overflow-hidden">
                      <div className="grid grid-cols-12 gap-2 py-3 px-4 bg-[#1B2123] border-b border-[#252F33] text-gray-400 text-sm">
                        <div className="col-span-1 text-center">#</div>
                        <div className="col-span-8">Трейдер</div>
                        <div className="col-span-3 text-right">Прибыль</div>
                      </div>
                      
                      <div className="max-h-96 overflow-y-auto py-2 px-4 space-y-2">
                        {isLoadingParticipants ? (
                          <div className="flex items-center justify-center py-10">
                            <Loader2 className="w-6 h-6 animate-spin text-[#36DE9A]" />
                            <span className="ml-2 text-white font-medium">Загрузка участников...</span>
                          </div>
                        ) : participantsError ? (
                          <div className="rounded-lg bg-red-900/20 border border-red-900/30 p-5 text-center">
                            <p className="text-red-400">Ошибка при загрузке участников. Пожалуйста, попробуйте позже.</p>
                          </div>
                        ) : Array.isArray(participants) && participants.length > 0 ? (
                          participants.map((participant, index) => (
                            <div 
                              key={participant.userId} 
                              className={`grid grid-cols-12 gap-2 py-2 px-3 rounded-lg ${
                                currentUser && participant.userId === currentUser.id
                                  ? 'bg-[#36DE9A]/10 border border-[#36DE9A]/30'
                                  : 'hover:bg-[#252F33]/60 transition-colors'
                              }`}
                            >
                              <div className="col-span-1 text-center">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mx-auto ${
                                  index === 0
                                    ? 'bg-[#FFD166] text-black' 
                                    : index === 1
                                      ? 'bg-[#E0E0E0] text-black' 
                                      : index === 2
                                        ? 'bg-[#CD7F32] text-black' 
                                        : 'bg-[#252F33] text-white'
                                }`}>
                                  {participant.rank || index + 1}
                                </div>
                              </div>
                              <div className="col-span-8 flex items-center">
                                <div className="w-8 h-8 rounded-full bg-[#252F33] flex items-center justify-center mr-2 text-white">
                                  <User className="w-4 h-4" />
                                </div>
                                <div>
                                  <div className="text-white text-sm font-medium">{participant.username}</div>
                                  <div className="text-gray-400 text-xs">ID: {participant.publicId || 'N/A'}</div>
                                </div>
                              </div>
                              <div className="col-span-3 text-right">
                                <div className={`text-sm font-medium ${
                                  typeof participant.profit === 'number'
                                    ? participant.profit > 0
                                      ? 'text-[#36DE9A]'
                                      : 'text-[#FF5C5C]'
                                    : typeof participant.profit === 'string' && parseFloat(participant.profit.toString()) > 0
                                      ? 'text-[#36DE9A]'
                                      : 'text-[#FF5C5C]'
                                }`}>
                                  {typeof participant.profit === 'number'
                                    ? participant.profit > 0
                                      ? `+${formatCurrency(participant.profit)}`
                                      : formatCurrency(participant.profit)
                                    : formatCurrency(participant.profit)}
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-10">
                            <Users className="w-12 h-12 text-gray-600 mx-auto mb-4 opacity-50" />
                            <h3 className="text-lg font-medium text-gray-400 mb-2">Нет участников</h3>
                            <p className="text-gray-500 text-sm max-w-md mx-auto">
                              {selectedTournament?.status === 'active' 
                                ? 'Станьте первым участником этого турнира!'
                                : selectedTournament?.status === 'upcoming'
                                  ? 'Регистрация участников еще не началась.'
                                  : 'Турнир завершен без участников.'}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}