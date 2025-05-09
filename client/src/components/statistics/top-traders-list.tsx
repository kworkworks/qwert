import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TrendingUp, TrendingDown, Award } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface TopTrader {
  id: number;
  publicId: string;
  username: string;
  totalTrades: number;
  successTrades: number;
  totalProfit: string;
  winRate: number;
}

export default function TopTradersList() {
  const { data: traders, isLoading } = useQuery<TopTrader[]>({
    queryKey: ['/api/v2/statistics/top-traders'],
  });

  if (isLoading) {
    return (
      <Card className="col-span-3 bg-gradient-to-b from-[#0c1517] to-[#131a1c] border-[#1F2628]">
        <CardHeader>
          <CardTitle className="text-[#EDEDED] flex items-center gap-2">
            <Award className="h-5 w-5 text-yellow-500" />
            Топ трейдеры
          </CardTitle>
          <CardDescription className="text-[#728C94]">
            Рейтинг лучших трейдеров платформы
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-3 bg-gradient-to-b from-[#0c1517] to-[#131a1c] border-[#1F2628]">
      <CardHeader>
        <CardTitle className="text-[#EDEDED] flex items-center gap-2">
          <Award className="h-5 w-5 text-yellow-500" />
          Топ трейдеры
        </CardTitle>
        <CardDescription className="text-[#728C94]">
          Рейтинг лучших трейдеров платформы
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-[#A3B8BF]">Трейдер</TableHead>
              <TableHead className="text-[#A3B8BF]">ID</TableHead>
              <TableHead className="text-[#A3B8BF]">Сделок</TableHead>
              <TableHead className="text-[#A3B8BF]">Прибыль</TableHead>
              <TableHead className="text-[#A3B8BF]">Winrate</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {traders?.map((trader) => (
              <TableRow key={trader.id}>
                <TableCell className="font-medium text-[#EDEDED]">
                  {trader.username}
                </TableCell>
                <TableCell className="text-[#A3B8BF]">
                  {trader.publicId || 'Demo'}
                </TableCell>
                <TableCell className="text-[#A3B8BF]">{trader.totalTrades}</TableCell>
                <TableCell className={trader.totalProfit.startsWith('-') ? 'text-red-500' : 'text-green-500'}>
                  {trader.totalProfit.startsWith('-') ? (
                    <div className="flex items-center">
                      <TrendingDown className="mr-1 h-4 w-4" />
                      {trader.totalProfit}$
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <TrendingUp className="mr-1 h-4 w-4" />
                      {trader.totalProfit}$
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-[#A3B8BF]">{trader.winRate}%</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}