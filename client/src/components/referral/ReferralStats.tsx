import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { ReferralStatistics, Referral, ReferralReward } from '../../types/referral';

interface ReferralStatsResponse {
  stats: ReferralStatistics;
  referrals: Referral[];
  rewards: ReferralReward[];
}

interface ReferralStatsProps {
  userId: number;
}

const ReferralStats: React.FC<ReferralStatsProps> = ({ userId }) => {
  const { data, isLoading, error } = useQuery<ReferralStatsResponse>({
    queryKey: ['/api/referral/stats', userId],
    enabled: !!userId
  });

  if (isLoading) {
    return <ReferralStatsSkeleton />;
  }

  if (error || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Статистика реферальной программы</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-500">Ошибка загрузки статистики</p>
        </CardContent>
      </Card>
    );
  }

  const { stats, referrals } = data;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Статистика реферальной программы</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatsCard 
              title="Всего рефералов" 
              value={stats.totalReferrals.toString()} 
              subtitle="Количество привлеченных пользователей" 
            />
            <StatsCard 
              title="Активные рефералы" 
              value={stats.activeReferrals.toString()} 
              subtitle="Активные пользователи" 
            />
            <StatsCard 
              title="Общий заработок" 
              value={`$${Number(stats.totalEarnings).toFixed(2)}`}
              subtitle="Сумма всех вознаграждений" 
            />
            <StatsCard 
              title="Ожидающие выплаты" 
              value={`$${Number(stats.pendingEarnings).toFixed(2)}`}
              subtitle="Ожидают обработки" 
            />
            <StatsCard 
              title="Заработок за месяц" 
              value={`$${Number(stats.monthlyEarnings).toFixed(2)}`}
              subtitle="За текущий месяц" 
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Приглашённые пользователи ({referrals.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {referrals.length === 0 ? (
            <p className="text-center text-gray-500 py-4">У вас пока нет рефералов</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">ID</th>
                    <th className="text-left p-2">Статус</th>
                    <th className="text-left p-2">Дата регистрации</th>
                  </tr>
                </thead>
                <tbody>
                  {referrals.map((referral) => (
                    <tr key={referral.id} className="border-b hover:bg-gray-50">
                      <td className="p-2">{referral.referralId}</td>
                      <td className="p-2">
                        <span className={`inline-block px-2 py-1 rounded-full text-xs ${
                          referral.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {referral.status === 'active' ? 'Активен' : 'Неактивен'}
                        </span>
                      </td>
                      <td className="p-2">{new Date(referral.registrationDate).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

interface StatsCardProps {
  title: string;
  value: string;
  subtitle: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, subtitle }) => {
  return (
    <div className="bg-gray-50 rounded-lg p-4">
      <h3 className="text-sm font-medium text-gray-500">{title}</h3>
      <div className="mt-1">
        <p className="text-2xl font-semibold">{value}</p>
        <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
      </div>
    </div>
  );
};

const ReferralStatsSkeleton: React.FC = () => {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Статистика реферальной программы</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-gray-50 rounded-lg p-4">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-28" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Приглашённые пользователи</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    </div>
  );
};

export default ReferralStats;