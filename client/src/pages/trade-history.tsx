import { useEffect, useState } from "react";
import Sidebar from "@/components/sidebar";
import { useTradeStore } from "@/store/trade-store";
import { History, Calendar, Filter, ArrowUpRight, ArrowDownRight, Clock } from "lucide-react";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { Trade, TradeDirection } from "@/lib/types";

export default function TradeHistoryPage() {
  const { currentUser, trades } = useTradeStore();
  const [filteredTrades, setFilteredTrades] = useState<Trade[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'win' | 'loss'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');

  useEffect(() => {
    
    let filtered = trades.filter(trade => trade.status !== 'active' && trade.status !== 'pending');
    
    
    if (activeFilter === 'win') {
      filtered = filtered.filter(trade => trade.status === 'win');
    } else if (activeFilter === 'loss') {
      filtered = filtered.filter(trade => trade.status === 'loss');
    }
    
    
    const now = new Date();
    if (dateFilter === 'today') {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      filtered = filtered.filter(trade => new Date(trade.createdAt) >= today);
    } else if (dateFilter === 'week') {
      const lastWeek = new Date(now);
      lastWeek.setDate(now.getDate() - 7);
      filtered = filtered.filter(trade => new Date(trade.createdAt) >= lastWeek);
    } else if (dateFilter === 'month') {
      const lastMonth = new Date(now);
      lastMonth.setMonth(now.getMonth() - 1);
      filtered = filtered.filter(trade => new Date(trade.createdAt) >= lastMonth);
    }
    
    
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    setFilteredTrades(filtered);
  }, [trades, activeFilter, dateFilter]);

  
  const totalProfit = filteredTrades.reduce((sum, trade) => sum + (trade.profit || 0), 0);
  
  
  const winTrades = filteredTrades.filter(trade => trade.status === 'win').length;
  const winRate = filteredTrades.length > 0 ? (winTrades / filteredTrades.length) * 100 : 0;

  return (
    <div className="flex min-h-screen bg-[#080A0B] text-white">
      <Sidebar />
      
      <div className="flex-1 p-6">
        <div className="flex items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-[#36DE9A] bg-opacity-20 flex items-center justify-center mr-4">
            <History className="w-6 h-6 text-[#36DE9A]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">История сделок</h1>
            <p className="text-[#6C7275]">Анализ завершенных сделок и результатов торговли</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-[#172124] rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[#6C7275]">Всего сделок</h3>
              <div className="w-8 h-8 rounded-lg bg-[#36DE9A] bg-opacity-10 flex items-center justify-center">
                <History className="w-4 h-4 text-[#36DE9A]" />
              </div>
            </div>
            <div className="text-2xl font-bold">{filteredTrades.length}</div>
          </div>
          
          <div className="bg-[#172124] rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[#6C7275]">Процент выигрышей</h3>
              <div className="w-8 h-8 rounded-lg bg-[#36DE9A] bg-opacity-10 flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4 text-[#36DE9A]" />
              </div>
            </div>
            <div className="text-2xl font-bold">{winRate.toFixed(2)}%</div>
          </div>
          
          <div className="bg-[#172124] rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[#6C7275]">Прибыль / Убыток</h3>
              <div className={`w-8 h-8 rounded-lg ${totalProfit >= 0 ? 'bg-[#36DE9A] bg-opacity-10' : 'bg-[#FF5C5C] bg-opacity-10'} flex items-center justify-center`}>
                {totalProfit >= 0 ? (
                  <ArrowUpRight className="w-4 h-4 text-[#36DE9A]" />
                ) : (
                  <ArrowDownRight className="w-4 h-4 text-[#FF5C5C]" />
                )}
              </div>
            </div>
            <div className={`text-2xl font-bold ${totalProfit >= 0 ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}`}>
              {formatCurrency(totalProfit)}
            </div>
          </div>
          
          <div className="bg-[#172124] rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[#6C7275]">Средняя продолжительность</h3>
              <div className="w-8 h-8 rounded-lg bg-[#FFD166] bg-opacity-10 flex items-center justify-center">
                <Clock className="w-4 h-4 text-[#FFD166]" />
              </div>
            </div>
            <div className="text-2xl font-bold">
              {filteredTrades.length > 0 ? calculateAverageDuration(filteredTrades) : '--:--'}
            </div>
          </div>
        </div>
        
        <div className="bg-[#172124] rounded-xl p-6 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Фильтры</h2>
          </div>
          <div className="flex flex-wrap gap-4">
            <div className="space-y-2">
              <h3 className="text-sm text-[#6C7275] flex items-center">
                <Filter className="w-4 h-4 mr-1" /> Результат
              </h3>
              <div className="flex gap-2">
                <button 
                  className={`px-4 py-2 rounded-lg text-sm ${activeFilter === 'all' ? 'bg-[#36DE9A] bg-opacity-20 text-[#36DE9A]' : 'bg-[#252F33] hover:bg-[#384145]'}`}
                  onClick={() => setActiveFilter('all')}
                >
                  Все
                </button>
                <button 
                  className={`px-4 py-2 rounded-lg text-sm ${activeFilter === 'win' ? 'bg-[#36DE9A] bg-opacity-20 text-[#36DE9A]' : 'bg-[#252F33] hover:bg-[#384145]'}`}
                  onClick={() => setActiveFilter('win')}
                >
                  Выигрыши
                </button>
                <button 
                  className={`px-4 py-2 rounded-lg text-sm ${activeFilter === 'loss' ? 'bg-[#FF5C5C] bg-opacity-20 text-[#FF5C5C]' : 'bg-[#252F33] hover:bg-[#384145]'}`}
                  onClick={() => setActiveFilter('loss')}
                >
                  Проигрыши
                </button>
              </div>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-sm text-[#6C7275] flex items-center">
                <Calendar className="w-4 h-4 mr-1" /> Период
              </h3>
              <div className="flex gap-2">
                <button 
                  className={`px-4 py-2 rounded-lg text-sm ${dateFilter === 'all' ? 'bg-[#36DE9A] bg-opacity-20 text-[#36DE9A]' : 'bg-[#252F33] hover:bg-[#384145]'}`}
                  onClick={() => setDateFilter('all')}
                >
                  Все время
                </button>
                <button 
                  className={`px-4 py-2 rounded-lg text-sm ${dateFilter === 'today' ? 'bg-[#36DE9A] bg-opacity-20 text-[#36DE9A]' : 'bg-[#252F33] hover:bg-[#384145]'}`}
                  onClick={() => setDateFilter('today')}
                >
                  Сегодня
                </button>
                <button 
                  className={`px-4 py-2 rounded-lg text-sm ${dateFilter === 'week' ? 'bg-[#36DE9A] bg-opacity-20 text-[#36DE9A]' : 'bg-[#252F33] hover:bg-[#384145]'}`}
                  onClick={() => setDateFilter('week')}
                >
                  Неделя
                </button>
                <button 
                  className={`px-4 py-2 rounded-lg text-sm ${dateFilter === 'month' ? 'bg-[#36DE9A] bg-opacity-20 text-[#36DE9A]' : 'bg-[#252F33] hover:bg-[#384145]'}`}
                  onClick={() => setDateFilter('month')}
                >
                  Месяц
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#172124] rounded-xl overflow-hidden">
          <div className="p-6 border-b border-[#252F33]">
            <h2 className="text-xl font-bold">История сделок</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#252F33]">
                  <th className="py-3 px-4 text-left text-sm text-[#6C7275] font-medium">ID</th>
                  <th className="py-3 px-4 text-left text-sm text-[#6C7275] font-medium">Актив</th>
                  <th className="py-3 px-4 text-left text-sm text-[#6C7275] font-medium">Тип</th>
                  <th className="py-3 px-4 text-left text-sm text-[#6C7275] font-medium">Сумма</th>
                  <th className="py-3 px-4 text-left text-sm text-[#6C7275] font-medium">Цена открытия</th>
                  <th className="py-3 px-4 text-left text-sm text-[#6C7275] font-medium">Цена закрытия</th>
                  <th className="py-3 px-4 text-left text-sm text-[#6C7275] font-medium">Прибыль</th>
                  <th className="py-3 px-4 text-left text-sm text-[#6C7275] font-medium">Дата</th>
                </tr>
              </thead>
              <tbody>
                {filteredTrades.length > 0 ? (
                  filteredTrades.map((trade) => (
                    <tr key={trade.id} className="border-b border-[#252F33]">
                      <td className="py-4 px-4 text-[#d1d4dc]">#{trade.id.slice(0, 8)}</td>
                      <td className="py-4 px-4">
                        <div className="flex items-center">
                          <span className="font-medium">{trade.assetName}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className={`px-3 py-1 rounded-full inline-flex items-center text-xs ${
                          trade.direction === "up" ? "bg-[#36DE9A] bg-opacity-10 text-[#36DE9A]" : "bg-[#FF5C5C] bg-opacity-10 text-[#FF5C5C]"
                        }`}>
                          {trade.direction === "up" ? (
                            <>
                              <ArrowUpRight className="w-3 h-3 mr-1" /> 
                              Покупка
                            </>
                          ) : (
                            <>
                              <ArrowDownRight className="w-3 h-3 mr-1" />
                              Продажа
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4">{formatCurrency(trade.amount)}</td>
                      <td className="py-4 px-4">{trade.openPrice.toFixed(4)}</td>
                      <td className="py-4 px-4">{trade.closePrice ? trade.closePrice.toFixed(4) : "-"}</td>
                      <td className={`py-4 px-4 font-medium ${
                        trade.profit && trade.profit > 0 ? "text-[#36DE9A]" : trade.profit && trade.profit < 0 ? "text-[#FF5C5C]" : ""
                      }`}>
                        {trade.profit ? formatCurrency(trade.profit) : "-"}
                      </td>
                      <td className="py-4 px-4 text-sm text-[#6C7275]">{formatDateTime(trade.createdAt)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-[#6C7275]">
                      Нет данных по заданным фильтрам
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}


function calculateAverageDuration(trades: Trade[]): string {
  if (trades.length === 0) return '--:--';
  
  let totalSeconds = 0;
  
  trades.forEach(trade => {
    const start = new Date(trade.createdAt).getTime();
    const end = new Date(trade.expiryTime).getTime();
    const durationInSeconds = (end - start) / 1000;
    totalSeconds += durationInSeconds;
  });
  
  const avgSeconds = Math.floor(totalSeconds / trades.length);
  const minutes = Math.floor(avgSeconds / 60);
  const seconds = avgSeconds % 60;
  
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}