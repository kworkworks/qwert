import { useState } from "react";
import { useTradeStore } from "@/store/trade-store";
import { formatCurrency, formatDateTime, formatPrice } from "@/lib/utils";
import { Filter } from "lucide-react";

export default function TradeHistory() {
  const { tradeHistory, currentUser } = useTradeStore();
  const [currentPage, setCurrentPage] = useState(1);
  
  const itemsPerPage = 5;
  const totalPages = Math.ceil(tradeHistory.length / itemsPerPage);
  const paginatedHistory = tradeHistory.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  
  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };
  
  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };
  
  return (
    <div className="col-span-12 bg-[#172124] rounded-xl overflow-hidden">
      <div className="border-b border-[#252F33] p-4 flex justify-between items-center">
        <h2 className="font-medium">История сделок</h2>
        <div className="flex items-center space-x-3">
          <div className="text-sm text-[#4D5559]">
            <span className="text-white">{currentUser?.totalTrades || 0}</span> сделок за все время
          </div>
          <button className="text-sm text-[#4D5559] hover:text-white flex items-center">
            <span>Фильтры</span>
            <Filter className="ml-1 w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-full">
          <thead className="border-b border-[#252F33] text-sm">
            <tr>
              <th className="py-3 px-4 text-left text-[#4D5559] font-medium">Дата</th>
              <th className="py-3 px-4 text-left text-[#4D5559] font-medium">Актив</th>
              <th className="py-3 px-4 text-left text-[#4D5559] font-medium">Направление</th>
              <th className="py-3 px-4 text-left text-[#4D5559] font-medium">Сумма</th>
              <th className="py-3 px-4 text-left text-[#4D5559] font-medium">Котировка (откр.)</th>
              <th className="py-3 px-4 text-left text-[#4D5559] font-medium">Котировка (закр.)</th>
              <th className="py-3 px-4 text-left text-[#4D5559] font-medium">Время (мин)</th>
              <th className="py-3 px-4 text-left text-[#4D5559] font-medium">Статус</th>
              <th className="py-3 px-4 text-left text-[#4D5559] font-medium">Прибыль</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {paginatedHistory.map((trade) => {
              
              let timeInMinutes: string;
              switch (trade.timeFrame) {
                case '30s': timeInMinutes = '0.5'; break;
                case '1m': timeInMinutes = '1'; break;
                case '5m': timeInMinutes = '5'; break;
                case '15m': timeInMinutes = '15'; break;
                case '1h': timeInMinutes = '60'; break;
                case '1d': timeInMinutes = '1440'; break;
                default: timeInMinutes = '1';
              }
              
              return (
                <tr key={trade.id} className="border-b border-[#252F33] hover:bg-[#252F33]/50">
                  <td className="py-3 px-4">{formatDateTime(trade.createdAt)}</td>
                  <td className="py-3 px-4">{trade.assetName}</td>
                  <td className="py-3 px-4">
                    <span className={trade.direction === 'up' ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}>
                      {trade.direction === 'up' ? 'Вверх' : 'Вниз'}
                    </span>
                  </td>
                  <td className="py-3 px-4">{formatCurrency(trade.amount)}</td>
                  <td className="py-3 px-4">{formatPrice(trade.openPrice)}</td>
                  <td className="py-3 px-4">{trade.closePrice ? formatPrice(trade.closePrice) : '-'}</td>
                  <td className="py-3 px-4">{timeInMinutes}</td>
                  <td className="py-3 px-4">
                    {trade.status === 'win' ? (
                      <span className="bg-[#36DE9A]/20 text-[#36DE9A] text-xs px-2 py-1 rounded-full">Успешно</span>
                    ) : (
                      <span className="bg-[#FF5C5C]/20 text-[#FF5C5C] text-xs px-2 py-1 rounded-full">Убыток</span>
                    )}
                  </td>
                  <td className={`py-3 px-4 ${trade.profit && trade.profit >= 0 ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}`}>
                    {trade.profit ? (trade.profit > 0 ? `+${formatCurrency(trade.profit)}` : formatCurrency(trade.profit)) : '-'}
                  </td>
                </tr>
              );
            })}
            
            {paginatedHistory.length === 0 && (
              <tr>
                <td colSpan={9} className="py-10 text-center text-[#4D5559]">
                  История сделок пуста
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {totalPages > 0 && (
        <div className="p-4 flex justify-between items-center border-t border-[#252F33]">
          <button 
            className={`bg-[#252F33] hover:bg-[#384145] px-3 py-1.5 text-sm rounded-lg ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={handlePrevPage}
            disabled={currentPage === 1}
          >
            Предыдущая
          </button>
          
          <div className="flex items-center space-x-2">
            {Array.from({ length: Math.min(totalPages, 5) }).map((_, idx) => {
              const pageNumber = idx + 1;
              return (
                <button 
                  key={pageNumber}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg ${
                    currentPage === pageNumber ? 'bg-[#36DE9A]/20 text-[#36DE9A]' : 'bg-[#252F33] hover:bg-[#384145]'
                  }`}
                  onClick={() => setCurrentPage(pageNumber)}
                >
                  {pageNumber}
                </button>
              );
            })}
            
            {totalPages > 5 && (
              <>
                <span className="mx-1">...</span>
                <button 
                  className={`w-8 h-8 flex items-center justify-center rounded-lg ${
                    currentPage === totalPages ? 'bg-[#36DE9A]/20 text-[#36DE9A]' : 'bg-[#252F33] hover:bg-[#384145]'
                  }`}
                  onClick={() => setCurrentPage(totalPages)}
                >
                  {totalPages}
                </button>
              </>
            )}
          </div>
          
          <button 
            className={`bg-[#252F33] hover:bg-[#384145] px-3 py-1.5 text-sm rounded-lg ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
          >
            Следующая
          </button>
        </div>
      )}
    </div>
  );
}
