import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Calendar, Users, Calendar as CalendarIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useAuthStore } from '@/store/auth-store';

interface Tournament {
  id: number;
  name: string;
  description: string;
  status: string;
  startDate: string;
  endDate: string;
  prizePool: string;
  entryFee: string;
  maxParticipants: number | null;
  participantsCount: number;
}

export default function TournamentsCard() {
  const { user } = useAuthStore();
  const { data: tournaments, isLoading } = useQuery<Tournament[]>({
    queryKey: ['/api/v2/tournaments/active'],
  });

  if (isLoading) {
    return (
      <Card className="col-span-3 bg-gradient-to-b from-[#0c1517] to-[#131a1c] border-[#1F2628]">
        <CardHeader>
          <CardTitle className="text-[#EDEDED] flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Активные турниры
          </CardTitle>
          <CardDescription className="text-[#728C94]">
            Участвуйте в турнирах и выигрывайте призы
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="flex p-4 border border-[#1F2628] rounded-lg">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-5/6" />
                  <div className="flex gap-4 mt-3">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
                <div className="ml-4 self-center">
                  <Skeleton className="h-9 w-24" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!tournaments || tournaments.length === 0) {
    return (
      <Card className="col-span-3 bg-gradient-to-b from-[#0c1517] to-[#131a1c] border-[#1F2628]">
        <CardHeader>
          <CardTitle className="text-[#EDEDED] flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Активные турниры
          </CardTitle>
          <CardDescription className="text-[#728C94]">
            Участвуйте в турнирах и выигрывайте призы
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-[#A3B8BF]">
            <p>В настоящее время нет активных турниров</p>
            <p className="text-sm mt-2">Следите за обновлениями, скоро появятся новые турниры</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const joinTournament = async (tournamentId: number) => {
    try {
      const response = await fetch(`/api/v2/tournaments/${tournamentId}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: user?.id }),
      });
      
      if (!response.ok) {
        throw new Error('Не удалось присоединиться к турниру');
      }
      
      // Инвалидируем кеш, чтобы получить обновленные данные
      queryClient.invalidateQueries({ queryKey: ['/api/v2/tournaments/active'] });
      
    } catch (error) {
      console.error('Ошибка при присоединении к турниру:', error);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, 'dd MMM yyyy', { locale: ru });
    } catch (error) {
      return dateString;
    }
  };

  return (
    <Card className="col-span-3 bg-gradient-to-b from-[#0c1517] to-[#131a1c] border-[#1F2628]">
      <CardHeader>
        <CardTitle className="text-[#EDEDED] flex items-center gap-2">
          <Trophy className="h-5 w-5 text-yellow-500" />
          Активные турниры
        </CardTitle>
        <CardDescription className="text-[#728C94]">
          Участвуйте в турнирах и выигрывайте призы
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {tournaments.map((tournament) => (
            <div key={tournament.id} className="flex flex-col md:flex-row p-4 border border-[#1F2628] rounded-lg bg-[#131a1c]/50 hover:bg-[#131a1c]">
              <div className="flex-1">
                <h3 className="text-[#EDEDED] font-medium text-lg">{tournament.name}</h3>
                <p className="text-[#A3B8BF] text-sm mt-1">{tournament.description}</p>
                <div className="flex flex-wrap gap-4 mt-3 text-xs text-[#728C94]">
                  <div className="flex items-center">
                    <CalendarIcon className="h-3 w-3 mr-1" />
                    {formatDate(tournament.startDate)} - {formatDate(tournament.endDate)}
                  </div>
                  <div className="flex items-center">
                    <Users className="h-3 w-3 mr-1" />
                    {tournament.participantsCount} участников
                    {tournament.maxParticipants && ` / ${tournament.maxParticipants} макс.`}
                  </div>
                  <div className="font-medium text-yellow-500">
                    Призовой фонд: {tournament.prizePool}$
                  </div>
                  {parseFloat(tournament.entryFee) > 0 && (
                    <div className="text-[#A3B8BF]">
                      Вход: {tournament.entryFee}$
                    </div>
                  )}
                </div>
              </div>
              <div className="ml-0 md:ml-4 mt-3 md:mt-0 self-center">
                <Button 
                  onClick={() => joinTournament(tournament.id)}
                  className="bg-gradient-to-r from-[#0BB767] to-[#223E77] hover:opacity-90 text-sm"
                >
                  Участвовать
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}