import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/sidebar';
import { useTradeStore } from '@/store/trade-store';
import { useAuthStore } from '@/store/auth-store';
import { 
  User, Edit, Shield, BarChart4, Gift, Globe, Languages, 
  Settings, LogOut, Copy, Camera, Calendar, Mail, Trophy,
  Wallet, Check, BellRing, Award, UserPlus, Users, TrendingUp, Star, Zap, Percent
} from 'lucide-react';


type ProfileTab = 'profile' | 'edit' | 'security' | 'history' | 'loyalty';

export default function CabinetPage() {
  const { currentUser } = useTradeStore();
  const { user, refreshUserData } = useAuthStore();
  const [activeTab, setActiveTab] = useState<ProfileTab>('profile');
  const [copySuccess, setCopySuccess] = useState<boolean>(false);
  
  useEffect(() => {
    // Загружаем актуальные данные пользователя при входе в личный кабинет
    refreshUserData();
  }, [refreshUserData]);
  
  // Используем данные из auth-store вместо trade-store
  const userData = user;
  
  const copyUserId = () => {
    if (userData?.publicId) {
      navigator.clipboard.writeText(userData.publicId);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };
  
  
  const ProfileTabContent = () => (
    <div className="flex-1 space-y-4">
      
      <div className="bg-gradient-to-br from-[#222B2D] to-[#1E2628] rounded-xl border border-[#2A3437]/70 p-6 shadow-lg relative overflow-hidden">
        {/* Декоративные элементы на фоне */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-[#36DE9A]/5 rounded-full -mt-10 -mr-10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#FFD166]/5 rounded-full -mb-10 -ml-10 blur-3xl"></div>
        
        <div className="flex flex-col md:flex-row gap-6 relative z-10">
          <div className="flex-shrink-0 relative group">
            <div className="w-[92px] h-[92px] rounded-full bg-gradient-to-br from-[#154033] to-[#0d2a20] shadow-lg border-2 border-[#36DE9A]/30 flex items-center justify-center text-white font-bold text-2xl transition-all duration-300 group-hover:border-[#36DE9A]/70">
              {userData?.username?.substring(0, 2).toUpperCase() || "DP"}
            </div>
            <div className="absolute inset-0 rounded-full bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300">
              <Camera size={24} className="text-white" />
            </div>
            
            <div className="absolute -right-1 -bottom-1 w-8 h-8 rounded-full bg-gradient-to-r from-[#36DE9A] to-[#2dc987] shadow-lg flex items-center justify-center transform transition-transform duration-300 hover:scale-110 hover:shadow-xl">
              <Camera size={16} className="text-black" />
            </div>
            
            {/* Индикатор онлайн-статуса */}
            <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#36DE9A] border-2 border-[#1E2628]"></div>
          </div>
          
          <div className="flex-1 space-y-4">
            <div>
              <div className="flex items-center">
                <h3 className="text-xl font-bold text-white">
                  {userData?.username || "user1@gmail.com"}
                </h3>
                <div className="ml-2 px-2 py-0.5 bg-[#36DE9A]/20 rounded-md text-xs text-[#36DE9A] font-medium">
                  Pro Trader
                </div>
              </div>
              
              <div className="flex items-center mt-1 text-sm text-gray-400">
                <span>ID: {userData?.publicId || "Н/Д"}</span>
                <button 
                  onClick={copyUserId} 
                  className="ml-2 text-[#36DE9A] hover:bg-[#36DE9A]/10 p-1 rounded-md transition-colors group relative"
                >
                  {copySuccess ? (
                    <Check size={14} className="text-[#36DE9A]" />
                  ) : (
                    <>
                      <Copy size={14} />
                      <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-[#13181A] text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
                        Копировать ID
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-y-2 gap-x-4 text-sm">
              <div className="flex items-center px-3 py-1.5 bg-[#13181A]/60 rounded-lg backdrop-blur-sm">
                <Calendar size={16} className="text-[#36DE9A] mr-2" />
                <span className="text-white">Регистрация: {userData?.created_at ? new Date(userData.created_at).toLocaleDateString('ru-RU') : 'Н/Д'}</span>
              </div>
              <div className="flex items-center px-3 py-1.5 bg-[#13181A]/60 rounded-lg backdrop-blur-sm">
                <Mail size={16} className="text-[#36DE9A] mr-2" />
                <span className="text-white">{userData?.email || 'Н/Д'}</span>
              </div>
              <div className="flex items-center px-3 py-1.5 bg-[#13181A]/60 rounded-lg backdrop-blur-sm">
                <Trophy size={16} className="text-[#FFD166] mr-2" />
                <span className="text-white">Турниров: {userData?.is_in_tournament ? 1 : 0}</span>
              </div>
            </div>
          </div>
          
          <div className="md:hidden space-y-3">
            <div className="bg-gradient-to-r from-[#13181A] to-[#151c1f] p-4 rounded-lg shadow-inner">
              <div className="flex justify-between items-center mb-1">
                <span className="text-gray-400 text-sm">Баланс:</span>
                <span className="text-[#36DE9A] font-medium">
                  ${userData?.real_balance?.toLocaleString() || "0.00"}
                </span>
              </div>
              <div className="w-full h-1 bg-[#252F33] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#36DE9A]/80 to-[#36DE9A]" style={{ width: "35%" }}></div>
              </div>
              <div className="text-xs text-gray-400 mt-1">
                До уровня VIP 2: $5,000
              </div>
            </div>
            <div className="bg-gradient-to-r from-[#13181A] to-[#151c1f] p-4 rounded-lg shadow-inner">
              <div className="flex justify-between items-center mb-1">
                <span className="text-gray-400 text-sm">Бонусы:</span>
                <span className="text-[#FFD166] font-medium">$50.00</span>
              </div>
              <button className="w-full mt-2 text-[#FFD166] border border-[#FFD166] rounded-lg px-3 py-1 text-xs hover:bg-[#FFD166]/10 transition-colors">
                Активировать
              </button>
            </div>
          </div>
        </div>
      </div>
      
      
      <div className="hidden md:flex gap-4">
        <div className="flex-1 bg-gradient-to-br from-[#222B2D] to-[#1E2628] rounded-xl border border-[#2A3437]/70 p-5 shadow-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 w-32 h-32 bg-[#36DE9A]/5 rounded-full -mt-10 -mr-10 blur-2xl"></div>
          
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center">
              <div className="w-12 h-12 rounded-lg bg-[#36DE9A]/20 flex items-center justify-center mr-4 border border-[#36DE9A]/30">
                <Wallet size={22} className="text-[#36DE9A]" />
              </div>
              <div>
                <div className="text-sm text-gray-400 mb-1">Торговый баланс</div>
                <div className="text-xl font-bold text-white">${userData?.real_balance?.toLocaleString() || "0.00"}</div>
                
                <div className="mt-2 w-full bg-[#13181A] h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#36DE9A]/80 to-[#36DE9A]" 
                    style={{ width: "35%" }}
                  ></div>
                </div>
                <div className="text-xs text-gray-400 mt-1.5">
                  До уровня VIP 2: $5,000
                </div>
              </div>
            </div>
            <div className="flex flex-col space-y-2">
              <button className="bg-gradient-to-r from-[#36DE9A] to-[#2dc987] text-black rounded-lg px-4 py-2 text-sm font-medium hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5">
                Пополнить
              </button>
              <button className="text-white bg-[#13181A]/60 border border-[#2A3437]/70 rounded-lg px-4 py-1.5 text-sm hover:bg-[#13181A] transition-colors text-center">
                История
              </button>
            </div>
          </div>
        </div>
        
        <div className="flex-1 bg-gradient-to-br from-[#222B2D] to-[#1E2628] rounded-xl border border-[#2A3437]/70 p-5 shadow-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 w-32 h-32 bg-[#FFD166]/5 rounded-full -mt-10 -mr-10 blur-2xl"></div>
          
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center">
              <div className="w-12 h-12 rounded-lg bg-[#FFD166]/20 flex items-center justify-center mr-4 border border-[#FFD166]/30">
                <Gift size={22} className="text-[#FFD166]" />
              </div>
              <div>
                <div className="text-sm text-gray-400 mb-1">Бонусный счет</div>
                <div className="text-xl font-bold text-white">$0.00</div>
                
                <div className="mt-3">
                  <div className="text-xs text-gray-400">Бонусная программа станет доступна после пополнения счета</div>
                </div>
              </div>
            </div>
            <div className="flex flex-col space-y-2">
              <button className="bg-gradient-to-r from-[#FFD166] to-[#E8BE54] text-black rounded-lg px-4 py-2 text-sm font-medium hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5">
                Активировать
              </button>
              <button className="text-white bg-[#13181A]/60 border border-[#2A3437]/70 rounded-lg px-4 py-1.5 text-sm hover:bg-[#13181A] transition-colors text-center">
                Условия
              </button>
            </div>
          </div>
        </div>
      </div>
      
      
      <div className="bg-[#222B2D] rounded-lg border border-[#2A3437] p-4">
        <h3 className="text-base font-medium text-white mb-4">Личная информация</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="text-sm text-gray-400">ID пользователя</div>
            <div className="text-sm text-white">{userData?.publicId || "Н/Д"}</div>
          </div>
          
          <div className="space-y-1">
            <div className="text-sm text-gray-400">Имя пользователя</div>
            <div className="text-sm text-white">{userData?.username || "Н/Д"}</div>
          </div>
          
          <div className="space-y-1">
            <div className="text-sm text-gray-400">Email</div>
            <div className="text-sm text-white">{userData?.email || "Н/Д"}</div>
          </div>
          
          <div className="space-y-1">
            <div className="text-sm text-gray-400">Дата регистрации</div>
            <div className="text-sm text-white">{userData?.created_at ? new Date(userData.created_at).toLocaleDateString() : 'Н/Д'}</div>
          </div>
        </div>
      </div>
      
      
      <div className="bg-[#222B2D] rounded-lg border border-[#2A3437] p-4">
        <h3 className="text-base font-medium text-white mb-4">Статистика торговли</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#13181A] p-3 rounded-lg border border-[#2A3437]">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-400">Всего сделок</span>
              <TrendingUp className="text-[#36DE9A]" size={16} />
            </div>
            <div className="text-lg font-medium text-white">{userData?.total_trades || "0"}</div>
          </div>
          
          <div className="bg-[#13181A] p-3 rounded-lg border border-[#2A3437]">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-400">Успешные</span>
              <Award className="text-[#36DE9A]" size={16} />
            </div>
            <div className="text-lg font-medium text-white">{userData?.success_trades || "0"}</div>
          </div>
          
          <div className="bg-[#13181A] p-3 rounded-lg border border-[#2A3437]">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-400">Прибыль</span>
              <Zap className="text-[#36DE9A]" size={16} />
            </div>
            <div className="text-lg font-medium text-[#36DE9A]">${userData?.total_profit?.toLocaleString() || "0.00"}</div>
          </div>
          
          <div className="bg-[#13181A] p-3 rounded-lg border border-[#2A3437]">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-400">Винрейт</span>
              <Star className="text-[#FFD166]" size={16} />
            </div>
            <div className="text-lg font-medium text-white">{userData?.win_rate || "0"}%</div>
          </div>
        </div>
      </div>
    </div>
  );
  
  
  const EditTabContent = () => {
    const { user, updateUserProfile } = useAuthStore();
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const [email, setEmail] = useState(user?.email || "");
    const [timezone, setTimezone] = useState("Europe/Moscow");
    
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      setError(null);
      
      try {
        // Вызываем функцию обновления профиля
        const response = await fetch('/api/user/profile', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            timezone,
          }),
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Произошла ошибка при сохранении данных');
        }
        
        const data = await response.json();
        
        // Обновляем данные пользователя после успешного запроса
        if (updateUserProfile) {
          updateUserProfile({
            ...user,
            email,
            timezone,
          });
        }
        
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
        }, 3000);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Произошла ошибка при сохранении данных');
      } finally {
        setIsLoading(false);
      }
    };
    
    return (
      <div className="flex-1 space-y-4">
        <div className="bg-[#222B2D] rounded-lg border border-[#2A3437] p-4">
          <h3 className="text-base font-medium text-white mb-4">Редактирование профиля</h3>
          
          {success && (
            <div className="mb-4 p-3 bg-green-500/20 border border-green-500/30 rounded-lg">
              <p className="text-green-400 text-sm">Данные профиля успешно обновлены</p>
            </div>
          )}
          
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Имя пользователя</label>
                <input 
                  type="text" 
                  value={user?.username || ""}
                  className="w-full bg-[#13181A] border border-[#2A3437] rounded-lg px-4 py-2.5 text-white focus:border-[#36DE9A] focus:outline-none"
                  disabled // Имя пользователя изменить нельзя после регистрации
                />
                <p className="text-xs text-gray-500">Имя пользователя нельзя изменить после регистрации</p>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Email</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#13181A] border border-[#2A3437] rounded-lg px-4 py-2.5 text-white focus:border-[#36DE9A] focus:outline-none"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm text-gray-400">ID пользователя</label>
                <input 
                  type="text" 
                  value={user?.publicId || ""}
                  className="w-full bg-[#13181A] border border-[#2A3437] rounded-lg px-4 py-2.5 text-white focus:border-[#36DE9A] focus:outline-none"
                  disabled
                />
                <p className="text-xs text-gray-500">ID пользователя используется для идентификации вашего аккаунта</p>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Часовой пояс</label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full bg-[#13181A] border border-[#2A3437] rounded-lg px-4 py-2.5 text-white focus:border-[#36DE9A] focus:outline-none"
                >
                  <option value="Europe/Moscow">Москва (GMT+3)</option>
                  <option value="Europe/Kaliningrad">Калининград (GMT+2)</option>
                  <option value="Asia/Yekaterinburg">Екатеринбург (GMT+5)</option>
                  <option value="Asia/Novosibirsk">Новосибирск (GMT+7)</option>
                </select>
              </div>
            </div>
            
            <div className="pt-4 flex justify-end">
              <button 
                type="submit"
                disabled={isLoading}
                className={`px-6 py-2.5 font-medium rounded-lg transition-colors ${
                  isLoading 
                    ? 'bg-gray-500 text-gray-300 cursor-not-allowed' 
                    : 'bg-[#36DE9A] text-black hover:bg-[#2dc987]'
                }`}
              >
                {isLoading ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          </form>
        </div>
      
      <div className="bg-[#222B2D] rounded-lg border border-[#2A3437] p-4">
        <h3 className="text-base font-medium text-white mb-4">Настройки уведомлений</h3>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 border border-[#2A3437] rounded-lg">
            <div className="flex items-center">
              <BellRing className="text-[#36DE9A] mr-3" size={20} />
              <div>
                <h4 className="text-sm font-medium text-white">Уведомления о торговле</h4>
                <p className="text-xs text-gray-400">Получать уведомления о новых сделках</p>
              </div>
            </div>
            <div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 bg-[#13181A] peer-focus:outline-none rounded-full peer 
                              peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full 
                              peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] 
                              after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 
                              after:transition-all peer-checked:bg-[#36DE9A]"></div>
              </label>
            </div>
          </div>
          
          <div className="flex items-center justify-between p-3 border border-[#2A3437] rounded-lg">
            <div className="flex items-center">
              <BellRing className="text-[#36DE9A] mr-3" size={20} />
              <div>
                <h4 className="text-sm font-medium text-white">Уведомления о финансах</h4>
                <p className="text-xs text-gray-400">Получать уведомления о пополнениях и выводах</p>
              </div>
            </div>
            <div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 bg-[#13181A] peer-focus:outline-none rounded-full peer 
                              peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full 
                              peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] 
                              after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 
                              after:transition-all peer-checked:bg-[#36DE9A]"></div>
              </label>
            </div>
          </div>
          
          <div className="flex items-center justify-between p-3 border border-[#2A3437] rounded-lg">
            <div className="flex items-center">
              <Trophy className="text-[#36DE9A] mr-3" size={20} />
              <div>
                <h4 className="text-sm font-medium text-white">Уведомления о турнирах</h4>
                <p className="text-xs text-gray-400">Получать уведомления о начале и окончании турниров</p>
              </div>
            </div>
            <div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 bg-[#13181A] peer-focus:outline-none rounded-full peer 
                              peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full 
                              peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] 
                              after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 
                              after:transition-all peer-checked:bg-[#36DE9A]"></div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
  };
  
  
  const SecurityTabContent = () => (
    <div className="flex-1 space-y-4">
      <div className="bg-[#222B2D] rounded-lg border border-[#2A3437] p-4">
        <h3 className="text-base font-medium text-white mb-4">Безопасность аккаунта</h3>
        
        <div className="space-y-6">
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-400">Уровень безопасности</span>
              <span className="text-sm text-[#FF5C5C]">Средний</span>
            </div>
            <div className="h-1.5 bg-[#13181A] rounded-full">
              <div className="h-full w-1/2 bg-[#FF5C5C] rounded-full"></div>
            </div>
          </div>
          
          
          <div className="pt-2 space-y-4">
            <h4 className="text-sm font-medium text-white">Изменение пароля</h4>
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Текущий пароль</label>
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="w-full bg-[#13181A] border border-[#2A3437] rounded-lg px-4 py-2.5 text-white focus:border-[#36DE9A] focus:outline-none"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Новый пароль</label>
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="w-full bg-[#13181A] border border-[#2A3437] rounded-lg px-4 py-2.5 text-white focus:border-[#36DE9A] focus:outline-none"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Подтверждение пароля</label>
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="w-full bg-[#13181A] border border-[#2A3437] rounded-lg px-4 py-2.5 text-white focus:border-[#36DE9A] focus:outline-none"
                />
              </div>
              
              <div className="pt-2">
                <button className="bg-[#36DE9A] text-black rounded-lg px-6 py-2.5 font-medium hover:bg-[#2dc987] transition-colors">
                  Изменить пароль
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="bg-[#222B2D] rounded-lg border border-[#2A3437] p-4">
        <h3 className="text-base font-medium text-white mb-4">Двухфакторная аутентификация</h3>
        
        <div className="flex items-center justify-between p-3 border border-[#2A3437] rounded-lg mb-4">
          <div className="flex items-center">
            <Shield className="text-[#36DE9A] mr-3" size={20} />
            <div>
              <h4 className="text-sm font-medium text-white">Google Authenticator</h4>
              <p className="text-xs text-gray-400">Защитите аккаунт с помощью кодов из приложения</p>
            </div>
          </div>
          <div className="flex items-center">
            <span className="text-xs text-[#FF5C5C] mr-2">Выключено</span>
            <button className="bg-[#36DE9A] text-xs text-black rounded-lg px-3 py-1.5 font-medium hover:bg-[#2dc987] transition-colors">
              Включить
            </button>
          </div>
        </div>
        
        <div className="flex items-center justify-between p-3 border border-[#2A3437] rounded-lg">
          <div className="flex items-center">
            <Shield className="text-[#36DE9A] mr-3" size={20} />
            <div>
              <h4 className="text-sm font-medium text-white">SMS-аутентификация</h4>
              <p className="text-xs text-gray-400">Использовать одноразовые коды из SMS</p>
            </div>
          </div>
          <div className="flex items-center">
            <span className="text-xs text-[#36DE9A] mr-2">Включено</span>
            <button className="bg-[#13181A] text-xs text-white rounded-lg px-3 py-1.5 font-medium hover:bg-[#222B2D] transition-colors">
              Выключить
            </button>
          </div>
        </div>
      </div>
    </div>
  );
  
  
  const LoyaltyTabContent = () => {
    const { user } = useAuthStore();
    
    return (
      <div className="flex-1 space-y-4">
        <div className="bg-[#222B2D] rounded-lg border border-[#2A3437] p-4">
          <h3 className="text-base font-medium text-white mb-4">Программа лояльности</h3>
          
          <div className="text-center py-8">
            <Gift size={48} className="text-[#FFD166] mx-auto mb-3" />
            <h4 className="text-lg font-medium text-white mb-2">Скоро открытие программы лояльности</h4>
            <p className="text-sm text-gray-400 max-w-lg mx-auto mb-6">
              В данный момент мы работаем над созданием новой системы лояльности. Она позволит получать бонусы и эксклюзивные возможности за активную торговлю.
            </p>
            
            <button className="bg-gradient-to-r from-[#FFD166] to-[#E8BE54] text-black rounded-lg px-6 py-2.5 font-medium hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 mx-auto">
              Подписаться на обновления
            </button>
          </div>
        </div>
        
        <div className="bg-[#222B2D] rounded-lg border border-[#2A3437] p-4">
          <h3 className="text-base font-medium text-white mb-4">Доступные преимущества</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start p-3 border border-[#2A3437] rounded-lg">
              <div className="w-10 h-10 rounded-lg bg-[#FFD166]/20 flex items-center justify-center mr-4 border border-[#FFD166]/30">
                <Percent size={20} className="text-[#FFD166]" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-white">Сниженные комиссии</h4>
                <p className="text-xs text-gray-400 mb-1">Торгуйте с меньшими комиссиями при достижении определенных объемов</p>
                <span className="text-xs text-[#FFD166]">Скоро будет доступно</span>
              </div>
            </div>
            
            <div className="flex items-start p-3 border border-[#2A3437] rounded-lg">
              <div className="w-10 h-10 rounded-lg bg-[#FFD166]/20 flex items-center justify-center mr-4 border border-[#FFD166]/30">
                <Award size={20} className="text-[#FFD166]" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-white">VIP-статус</h4>
                <p className="text-xs text-gray-400 mb-1">Получите особый статус и эксклюзивные предложения</p>
                <span className="text-xs text-[#FFD166]">Скоро будет доступно</span>
              </div>
            </div>
            
            <div className="flex items-start p-3 border border-[#2A3437] rounded-lg">
              <div className="w-10 h-10 rounded-lg bg-[#FFD166]/20 flex items-center justify-center mr-4 border border-[#FFD166]/30">
                <Gift size={20} className="text-[#FFD166]" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-white">Бонусы за пополнение</h4>
                <p className="text-xs text-gray-400 mb-1">Получайте бонусы при каждом пополнении счета</p>
                <span className="text-xs text-[#FFD166]">Скоро будет доступно</span>
              </div>
            </div>
            
            <div className="flex items-start p-3 border border-[#2A3437] rounded-lg">
              <div className="w-10 h-10 rounded-lg bg-[#FFD166]/20 flex items-center justify-center mr-4 border border-[#FFD166]/30">
                <Users size={20} className="text-[#FFD166]" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-white">Реферальная программа</h4>
                <p className="text-xs text-gray-400 mb-1">Приглашайте друзей и получайте бонусы</p>
                <span className="text-xs text-[#FFD166]">Скоро будет доступно</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  
  const TradeHistoryTabContent = () => {
    const { tradeHistory } = useTradeStore();
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    
    
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = tradeHistory.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(tradeHistory.length / itemsPerPage);
    
    const paginate = (pageNumber: number) => setCurrentPage(pageNumber);
    
    
    const getStatusColor = (status: string) => {
      switch(status) {
        case 'win': return 'text-[#36DE9A]';
        case 'loss': return 'text-[#FF5C5C]';
        case 'active': return 'text-[#FFD166]';
        default: return 'text-white';
      }
    };
    
    
    const formatProfit = (profit: number | null) => {
      if (profit === null) return '-';
      return profit >= 0 
        ? <span className="text-[#36DE9A]">+${profit.toLocaleString()}</span>
        : <span className="text-[#FF5C5C]">-${Math.abs(profit).toLocaleString()}</span>;
    };
    
    return (
      <div className="flex-1 space-y-4">
        <div className="bg-[#222B2D] rounded-lg border border-[#2A3437] p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-medium text-white">История сделок</h3>
            <div className="flex items-center gap-2">
              <select 
                className="bg-[#13181A] border border-[#2A3437] rounded-lg px-2 py-1 text-sm text-white"
                defaultValue="all"
              >
                <option value="all">Все сделки</option>
                <option value="win">Успешные</option>
                <option value="loss">Убыточные</option>
                <option value="active">Активные</option>
              </select>
              <button className="bg-[#13181A] border border-[#2A3437] rounded-lg p-1">
                <Calendar size={16} className="text-[#36DE9A]" />
              </button>
            </div>
          </div>
          
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2A3437]">
                  <th className="py-2 px-4 text-left text-xs font-medium text-gray-400 uppercase">Актив</th>
                  <th className="py-2 px-4 text-left text-xs font-medium text-gray-400 uppercase">Направление</th>
                  <th className="py-2 px-4 text-left text-xs font-medium text-gray-400 uppercase">Сумма</th>
                  <th className="py-2 px-4 text-left text-xs font-medium text-gray-400 uppercase">Цена откр.</th>
                  <th className="py-2 px-4 text-left text-xs font-medium text-gray-400 uppercase">Цена закр.</th>
                  <th className="py-2 px-4 text-left text-xs font-medium text-gray-400 uppercase">Время</th>
                  <th className="py-2 px-4 text-left text-xs font-medium text-gray-400 uppercase">Прибыль</th>
                  <th className="py-2 px-4 text-left text-xs font-medium text-gray-400 uppercase">Статус</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.length > 0 ? (
                  currentItems.map((trade, index) => (
                    <tr key={index} className="border-b border-[#2A3437] hover:bg-[#13181A]">
                      <td className="py-3 px-4 text-sm text-white">{trade.assetName}</td>
                      <td className="py-3 px-4 text-sm">
                        <span className={trade.direction === 'up' ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}>
                          {trade.direction === 'up' ? '▲ Вверх' : '▼ Вниз'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-white">${trade.amount.toLocaleString()}</td>
                      <td className="py-3 px-4 text-sm text-white">${trade.openPrice ? trade.openPrice.toLocaleString() : '-'}</td>
                      <td className="py-3 px-4 text-sm text-white">${trade.closePrice ? trade.closePrice.toLocaleString() : '-'}</td>
                      <td className="py-3 px-4 text-sm text-gray-400">{
                        new Date(trade.createdAt).toLocaleDateString() + ' ' + 
                        new Date(trade.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
                      }</td>
                      <td className="py-3 px-4 text-sm">{formatProfit(trade.profit)}</td>
                      <td className="py-3 px-4 text-sm">
                        <span className={`px-2 py-1 rounded-md text-xs font-medium ${getStatusColor(trade.status)} bg-[#13181A]`}>
                          {trade.status === 'win' && 'Выигрыш'}
                          {trade.status === 'loss' && 'Проигрыш'}
                          {trade.status === 'active' && 'Активна'}
                          {trade.status === 'pending' && 'Ожидает'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="py-4 text-center text-gray-400">Нет данных для отображения</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          
          {totalPages > 1 && (
            <div className="flex justify-center mt-4">
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => paginate(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className={`px-3 py-1 rounded-md ${
                    currentPage === 1 
                      ? 'bg-[#13181A] text-gray-500 cursor-not-allowed' 
                      : 'bg-[#13181A] text-white hover:bg-[#1A2023]'
                  }`}
                >
                  &lt;
                </button>
                
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button 
                    key={i}
                    onClick={() => paginate(i + 1)}
                    className={`px-3 py-1 rounded-md ${
                      currentPage === i + 1 
                        ? 'bg-[#36DE9A] text-black' 
                        : 'bg-[#13181A] text-white hover:bg-[#1A2023]'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                
                <button 
                  onClick={() => paginate(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1 rounded-md ${
                    currentPage === totalPages 
                      ? 'bg-[#13181A] text-gray-500 cursor-not-allowed' 
                      : 'bg-[#13181A] text-white hover:bg-[#1A2023]'
                  }`}
                >
                  &gt;
                </button>
              </div>
            </div>
          )}
        </div>
        
        
        <div className="bg-[#222B2D] rounded-lg border border-[#2A3437] p-4">
          <h3 className="text-base font-medium text-white mb-4">Эффективность по активам</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#13181A] rounded-lg border border-[#2A3437] p-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-white">BTC/USD</span>
                <span className="text-xs text-[#36DE9A]">+78%</span>
              </div>
              <div className="w-full h-1.5 bg-[#222B2D] rounded-full overflow-hidden">
                <div className="h-full bg-[#36DE9A]" style={{ width: '78%' }}></div>
              </div>
              <div className="flex justify-between text-xs mt-2">
                <span className="text-gray-400">Сделок: 12</span>
                <span className="text-gray-400">Прибыль: $567.40</span>
              </div>
            </div>
            
            <div className="bg-[#13181A] rounded-lg border border-[#2A3437] p-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-white">ETH/USD</span>
                <span className="text-xs text-[#36DE9A]">+65%</span>
              </div>
              <div className="w-full h-1.5 bg-[#222B2D] rounded-full overflow-hidden">
                <div className="h-full bg-[#36DE9A]" style={{ width: '65%' }}></div>
              </div>
              <div className="flex justify-between text-xs mt-2">
                <span className="text-gray-400">Сделок: 8</span>
                <span className="text-gray-400">Прибыль: $423.10</span>
              </div>
            </div>
            
            <div className="bg-[#13181A] rounded-lg border border-[#2A3437] p-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-white">EUR/USD</span>
                <span className="text-xs text-[#FF5C5C]">-15%</span>
              </div>
              <div className="w-full h-1.5 bg-[#222B2D] rounded-full overflow-hidden">
                <div className="h-full bg-[#FF5C5C]" style={{ width: '15%' }}></div>
              </div>
              <div className="flex justify-between text-xs mt-2">
                <span className="text-gray-400">Сделок: 5</span>
                <span className="text-gray-400">Прибыль: -$87.20</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  
  return (
    <div className="flex h-screen bg-[#0e1315]">
      <Sidebar />
      
      <main className="flex-1 flex flex-col overflow-auto pb-8">
        <div className="p-6 max-w-7xl mx-auto w-full">
          <div className="flex flex-col md:flex-row gap-5">
            <div className="bg-[#13181A] p-2 rounded-lg flex flex-row md:flex-col mb-4 md:mb-0 overflow-x-auto md:overflow-visible">
              <button 
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-2 py-2.5 px-4 rounded-lg ${
                  activeTab === 'profile' 
                    ? 'bg-[#222B2D] text-white'
                    : 'text-[#728C94] hover:text-white'
                }`}
              >
                <User size={16} />
                <span className="text-sm whitespace-nowrap">Профиль</span>
              </button>
              
              <button 
                onClick={() => setActiveTab('edit')}
                className={`flex items-center gap-2 py-2.5 px-4 rounded-lg ${
                  activeTab === 'edit' 
                    ? 'bg-[#222B2D] text-white'
                    : 'text-[#728C94] hover:text-white'
                }`}
              >
                <Edit size={16} />
                <span className="text-sm whitespace-nowrap">Редактирование</span>
              </button>
              
              <button 
                onClick={() => setActiveTab('security')}
                className={`flex items-center gap-2 py-2.5 px-4 rounded-lg ${
                  activeTab === 'security' 
                    ? 'bg-[#222B2D] text-white'
                    : 'text-[#728C94] hover:text-white'
                }`}
              >
                <Shield size={16} />
                <span className="text-sm whitespace-nowrap">Безопасность</span>
              </button>
              
              <button 
                onClick={() => setActiveTab('history')}
                className={`flex items-center gap-2 py-2.5 px-4 rounded-lg ${
                  activeTab === 'history' 
                    ? 'bg-[#222B2D] text-white'
                    : 'text-[#728C94] hover:text-white'
                }`}
              >
                <BarChart4 size={16} />
                <span className="text-sm whitespace-nowrap">История торговли</span>
              </button>
              
              <button 
                onClick={() => setActiveTab('loyalty')}
                className={`flex items-center gap-2 py-2.5 px-4 rounded-lg ${
                  activeTab === 'loyalty' 
                    ? 'bg-[#222B2D] text-white'
                    : 'text-[#728C94] hover:text-white'
                }`}
              >
                <Gift size={16} />
                <span className="text-sm whitespace-nowrap">Программа лояльности</span>
              </button>
            </div>
            
            
            <div className="flex flex-col">
              {activeTab === 'profile' && <ProfileTabContent />}
              {activeTab === 'edit' && <EditTabContent />}
              {activeTab === 'security' && <SecurityTabContent />}
              {activeTab === 'history' && <TradeHistoryTabContent />}
              {activeTab === 'loyalty' && <LoyaltyTabContent />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}