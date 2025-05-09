import React from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useLocation } from 'wouter';
import Sidebar from '@/components/sidebar';
import TopTradersList from '@/components/statistics/top-traders-list';
import TournamentsCard from '@/components/statistics/tournaments-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, Award, BarChart2, PieChart as PieChartIcon } from 'lucide-react';

export default function StatisticsPage() {
  const { user, isAuthenticated } = useAuthStore();
  
  const [_, navigate] = useLocation();
  
  // Если пользователь не авторизован, показываем уведомление
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0B0F11] text-white flex flex-col">
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg bg-gradient-to-b from-[#0c1517] to-[#131a1c] border-[#1F2628]">
            <CardHeader>
              <CardTitle className="text-[#EDEDED]">Доступ ограничен</CardTitle>
              <CardDescription className="text-[#728C94]">
                Для просмотра статистики необходимо авторизоваться
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <Button 
                onClick={() => useAuthStore.getState().toggleAuthModal(true)}
                className="bg-gradient-to-r from-[#0BB767] to-[#223E77] hover:opacity-90"
              >
                Войти в аккаунт
              </Button>
              <Button 
                onClick={() => navigate("/ru")}
                variant="outline" 
                className="mt-2 text-[#728C94] border-[#1F2628] hover:bg-[#1F2628] hover:text-white"
              >
                Вернуться на главную
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Формируем данные для графика Win/Loss
  const winLossData = [
    { name: 'Выигрыш', value: user?.success_trades || 0, color: '#36DE9A' },
    { name: 'Проигрыш', value: (user?.total_trades || 0) - (user?.success_trades || 0), color: '#FF5C5C' },
  ];

  // Формируем данные для графика активности
  const activityData = [
    { name: 'Пн', trades: 5 },
    { name: 'Вт', trades: 8 },
    { name: 'Ср', trades: 3 },
    { name: 'Чт', trades: 7 },
    { name: 'Пт', trades: 12 },
    { name: 'Сб', trades: 4 },
    { name: 'Вс', trades: 2 },
  ];

  return (
    <div className="flex h-screen bg-[#0B0F11] text-white">
      {/* Боковая панель */}
      <Sidebar />
      
      {/* Основной контент */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-4 md:p-6 pb-20">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2 text-white">Статистика</h1>
            <p className="text-[#728C94]">Подробная информация о вашей торговой активности и рейтингах</p>
          </div>

          <Tabs defaultValue="personal" className="mb-8">
            <TabsList className="bg-[#0E1214] border border-[#1F2628] p-1">
              <TabsTrigger value="personal" className="data-[state=active]:bg-[#1F2628] data-[state=active]:text-white">
                Личная статистика
              </TabsTrigger>
              <TabsTrigger value="rating" className="data-[state=active]:bg-[#1F2628] data-[state=active]:text-white">
                Рейтинг трейдеров
              </TabsTrigger>
              <TabsTrigger value="tournaments" className="data-[state=active]:bg-[#1F2628] data-[state=active]:text-white">
                Турниры
              </TabsTrigger>
            </TabsList>

            <TabsContent value="personal" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Карточка с общей статистикой */}
                <Card className="bg-gradient-to-b from-[#0c1517] to-[#131a1c] border-[#1F2628]">
                  <CardHeader>
                    <CardTitle className="text-[#EDEDED] flex items-center gap-2">
                      <BarChart2 className="h-5 w-5 text-blue-500" />
                      Общая статистика
                    </CardTitle>
                    <CardDescription className="text-[#728C94]">
                      Результаты вашей торговли
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="text-[#A3B8BF]">Всего сделок:</span>
                        <span className="text-[#EDEDED] font-semibold">{user?.total_trades || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#A3B8BF]">Успешных сделок:</span>
                        <span className="text-green-500 font-semibold">{user?.success_trades || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#A3B8BF]">Неудачных сделок:</span>
                        <span className="text-red-500 font-semibold">{(user?.total_trades || 0) - (user?.success_trades || 0)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#A3B8BF]">Процент успеха:</span>
                        <span className="text-[#36DE9A] font-semibold">{user?.win_rate || 0}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#A3B8BF]">Общая прибыль:</span>
                        <span className={`font-semibold ${parseFloat(user?.total_profit?.toString() || "0") >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {user?.total_profit || 0}$
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* График Win/Loss */}
                <Card className="bg-gradient-to-b from-[#0c1517] to-[#131a1c] border-[#1F2628]">
                  <CardHeader>
                    <CardTitle className="text-[#EDEDED] flex items-center gap-2">
                      <PieChartIcon className="h-5 w-5 text-purple-500" />
                      Win/Loss Ratio
                    </CardTitle>
                    <CardDescription className="text-[#728C94]">
                      Соотношение выигрышных и проигрышных сделок
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={winLossData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          nameKey="name"
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        >
                          {winLossData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* График активности */}
                <Card className="bg-gradient-to-b from-[#0c1517] to-[#131a1c] border-[#1F2628]">
                  <CardHeader>
                    <CardTitle className="text-[#EDEDED] flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-green-500" />
                      Активность
                    </CardTitle>
                    <CardDescription className="text-[#728C94]">
                      Количество сделок по дням недели
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={activityData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1F2628" />
                        <XAxis dataKey="name" stroke="#728C94" />
                        <YAxis stroke="#728C94" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#131a1c', 
                            border: '1px solid #1F2628',
                            color: '#EDEDED' 
                          }} 
                        />
                        <Bar dataKey="trades" fill="#36DE9A" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="rating" className="mt-6">
              <TopTradersList />
            </TabsContent>
            
            <TabsContent value="tournaments" className="mt-6">
              <TournamentsCard />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}