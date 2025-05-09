import { useEffect } from "react";
import Sidebar from "@/components/sidebar";
import ActiveTrades from "@/components/trade/active-trades";
import { useTradeStore } from "@/store/trade-store";
import { BarChart, ArrowUp, ArrowDown, Wallet } from "lucide-react";

export default function ActiveTradesPage() {
  const { currentUser, activeTrades, updateActiveTrades } = useTradeStore();

  useEffect(() => {
    
    updateActiveTrades();
    
    
    const intervalId = setInterval(() => {
      updateActiveTrades();
    }, 5000);
    
    return () => clearInterval(intervalId);
  }, [updateActiveTrades]);

  return (
    <div className="flex min-h-screen bg-[#080A0B] text-white">
      <Sidebar />
      
      <div className="flex-1 p-6">
        <div className="flex items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-[#36DE9A] bg-opacity-20 flex items-center justify-center mr-4">
            <Wallet className="w-6 h-6 text-[#36DE9A]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Активные сделки</h1>
            <p className="text-[#6C7275]">Управление и мониторинг всех ваших активных позиций</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-[#172124] rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[#6C7275]">Активные сделки</h3>
              <div className="w-8 h-8 rounded-lg bg-[#36DE9A] bg-opacity-10 flex items-center justify-center">
                <BarChart className="w-4 h-4 text-[#36DE9A]" />
              </div>
            </div>
            <div className="text-2xl font-bold">{activeTrades.length}</div>
          </div>
          
          <div className="bg-[#172124] rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[#6C7275]">Покупки</h3>
              <div className="w-8 h-8 rounded-lg bg-[#36DE9A] bg-opacity-10 flex items-center justify-center">
                <ArrowUp className="w-4 h-4 text-[#36DE9A]" />
              </div>
            </div>
            <div className="text-2xl font-bold">
              {activeTrades.filter(trade => trade.direction === "up").length}
            </div>
          </div>
          
          <div className="bg-[#172124] rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[#6C7275]">Продажи</h3>
              <div className="w-8 h-8 rounded-lg bg-[#FF5C5C] bg-opacity-10 flex items-center justify-center">
                <ArrowDown className="w-4 h-4 text-[#FF5C5C]" />
              </div>
            </div>
            <div className="text-2xl font-bold">
              {activeTrades.filter(trade => trade.direction === "down").length}
            </div>
          </div>
        </div>

        <div className="bg-[#172124] rounded-xl p-6">
          <h2 className="text-xl font-bold mb-6">Все активные сделки</h2>
          <ActiveTrades />
        </div>
      </div>
    </div>
  );
}