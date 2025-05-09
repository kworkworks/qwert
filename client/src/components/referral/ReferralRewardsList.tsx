import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ReferralReward } from '../../types/referral';

interface ReferralRewardsListProps {
  userId: number;
}

const ReferralRewardsList: React.FC<ReferralRewardsListProps> = ({ userId }) => {
  const { data: rewards, isLoading, error } = useQuery<ReferralReward[]>({
    queryKey: ['/api/referral/rewards', userId],
    enabled: !!userId
  });

  // Функция для получения названия типа вознаграждения
  const getRewardTypeName = (type: string) => {
    switch (type) {
      case 'registration':
        return 'Регистрация';
      case 'deposit':
        return 'Депозит';
      case 'trade':
        return 'Сделка';
      default:
        return type;
    }
  };

  if (isLoading) {
    return <RewardsListSkeleton />;
  }

  if (error || !rewards) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>История вознаграждений</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-500">Ошибка загрузки истории вознаграждений</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>История вознаграждений</CardTitle>
      </CardHeader>
      <CardContent>
        {rewards.length === 0 ? (
          <p className="text-center text-gray-500 py-4">У вас пока нет вознаграждений</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Дата</th>
                  <th className="text-left p-2">Реферал</th>
                  <th className="text-left p-2">Тип</th>
                  <th className="text-left p-2">Сумма</th>
                  <th className="text-left p-2">Статус</th>
                </tr>
              </thead>
              <tbody>
                {rewards.map((reward) => (
                  <tr key={reward.id} className="border-b hover:bg-gray-50">
                    <td className="p-2 whitespace-nowrap">
                      {new Date(reward.createdAt).toLocaleDateString()} 
                      <div className="text-xs text-gray-500">
                        {new Date(reward.createdAt).toLocaleTimeString()}
                      </div>
                    </td>
                    <td className="p-2">{reward.referralId}</td>
                    <td className="p-2">
                      <Badge variant="outline">{getRewardTypeName(reward.type)}</Badge>
                    </td>
                    <td className="p-2 font-medium">${Number(reward.amount).toFixed(2)}</td>
                    <td className="p-2">
                      {reward.isProcessed ? (
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-200 hover:text-green-900">
                          Обработано {reward.processedAt && new Date(reward.processedAt).toLocaleDateString()}
                        </Badge>
                      ) : (
                        <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 hover:text-yellow-900">
                          Ожидает обработки
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const RewardsListSkeleton: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>История вознаграждений</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <Skeleton className="h-8 w-full" />
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default ReferralRewardsList;