import { useState } from 'react';
import { Gift, Star, Clock, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function PromoPage() {
  const [promoCode, setPromoCode] = useState('');
  const { toast } = useToast();

  const handleActivatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    // В будущем здесь будет API-запрос для активации промокода
    toast({
      title: "Промокод активирован",
      description: `Промокод ${promoCode} успешно применен к вашему аккаунту`,
      variant: "default",
    });
    setPromoCode('');
  };

  // Примеры активных бонусов (для демонстрации)
  const activeBonus = [
    {
      id: 1,
      title: "Приветственный бонус",
      description: "100% на первый депозит",
      amount: "до $1000",
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      icon: Gift,
    }
  ];

  // Примеры истории бонусов (для демонстрации)
  const bonusHistory = [
    {
      id: 101,
      title: "Бонус за регистрацию",
      amount: "$10",
      date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      status: "Использован",
      statusIcon: CheckCircle,
    },
    {
      id: 102,
      title: "Праздничный бонус",
      amount: "$25",
      date: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
      status: "Истек",
      statusIcon: XCircle,
    }
  ];

  return (
    <div className="min-h-screen bg-[#13181A] text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-8">Промокоды и бонусы</h1>
        
        {/* Форма ввода промокода */}
        <div className="bg-[#1A2023] rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Активировать промокод</h2>
          <form onSubmit={handleActivatePromo} className="flex flex-col md:flex-row gap-3">
            <input
              type="text"
              placeholder="Введите промокод"
              className="flex-1 bg-[#13181A] text-white border border-[#2A3136] rounded px-4 py-2 focus:outline-none focus:border-[#36DE9A]"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              required
            />
            <button
              type="submit"
              className="bg-[#36DE9A] hover:bg-[#2DBF83] text-black font-medium px-6 py-2 rounded transition-colors"
            >
              Активировать
            </button>
          </form>
        </div>
        
        {/* Активные бонусы */}
        <div className="bg-[#1A2023] rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Активные бонусы</h2>
          {activeBonus.length > 0 ? (
            <div className="space-y-4">
              {activeBonus.map((bonus) => (
                <div key={bonus.id} className="bg-[#1F2628] rounded-lg p-4 flex items-center">
                  <div className="mr-4 bg-[#36DE9A]/10 text-[#36DE9A] p-2 rounded-lg">
                    <bonus.icon size={24} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">{bonus.title}</h3>
                        <p className="text-sm text-gray-400">{bonus.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[#36DE9A] font-semibold">{bonus.amount}</p>
                        <div className="flex items-center text-xs text-gray-400 mt-1">
                          <Clock size={12} className="mr-1" />
                          <span>
                            Истекает {bonus.expiresAt.toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <Gift size={48} className="mx-auto mb-3 opacity-50" />
              <p>У вас пока нет активных бонусов</p>
            </div>
          )}
        </div>
        
        {/* История бонусов */}
        <div className="bg-[#1A2023] rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">История бонусов</h2>
          {bonusHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-gray-400">
                    <th className="pb-3 pr-4">Название</th>
                    <th className="pb-3 pr-4">Сумма</th>
                    <th className="pb-3 pr-4">Дата</th>
                    <th className="pb-3">Статус</th>
                  </tr>
                </thead>
                <tbody>
                  {bonusHistory.map((bonus) => (
                    <tr key={bonus.id} className="border-t border-[#2A3136]">
                      <td className="py-3 pr-4">{bonus.title}</td>
                      <td className="py-3 pr-4">{bonus.amount}</td>
                      <td className="py-3 pr-4">{bonus.date.toLocaleDateString()}</td>
                      <td className="py-3">
                        <div className="flex items-center">
                          <bonus.statusIcon 
                            size={16} 
                            className={bonus.status === "Использован" ? "text-[#36DE9A] mr-2" : "text-red-500 mr-2"} 
                          />
                          <span>{bonus.status}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <Star size={48} className="mx-auto mb-3 opacity-50" />
              <p>История бонусов пуста</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PromoPage;