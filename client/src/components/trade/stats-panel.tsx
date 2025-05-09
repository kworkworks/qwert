import { useTradeStore } from "@/store/trade-store";
import { formatCurrency, formatPercent } from "@/lib/utils";

export default function StatsPanel() {
  const { currentUser } = useTradeStore();
  
  if (!currentUser) return null;
  
  const { totalTrades, successTrades, totalProfit, winRate } = currentUser;
  const failedTrades = totalTrades - successTrades;
  
  return (
    <div className="bg-[#172124] rounded-xl overflow-hidden">
      <div className="border-b border-[#252F33] p-4 flex justify-between items-center">
        <h2 className="font-medium">Ваша статистика</h2>
        <button className="text-sm text-[#4D5559] hover:text-white">Подробнее</button>
      </div>
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <div className="text-center">
            <div className="text-2xl font-semibold">{totalTrades}</div>
            <div className="text-xs text-[#4D5559]">Всего сделок</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-semibold text-[#36DE9A]">{formatPercent(winRate)}</div>
            <div className="text-xs text-[#4D5559]">Успешных</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-semibold">{formatCurrency(totalProfit)}</div>
            <div className="text-xs text-[#4D5559]">Общий доход</div>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm">Успешно ({successTrades})</span>
            <div className="flex-1 mx-3 bg-[#252F33] h-2 rounded-full overflow-hidden">
              <div 
                className="bg-[#36DE9A] h-full" 
                style={{ width: `${winRate}%` }}
              ></div>
            </div>
            <span className="text-sm text-[#36DE9A]">{formatPercent(winRate)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm">Неудачно ({failedTrades})</span>
            <div className="flex-1 mx-3 bg-[#252F33] h-2 rounded-full overflow-hidden">
              <div 
                className="bg-[#FF5C5C] h-full" 
                style={{ width: `${100 - winRate}%` }}
              ></div>
            </div>
            <span className="text-sm text-[#FF5C5C]">{formatPercent(100 - winRate)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
