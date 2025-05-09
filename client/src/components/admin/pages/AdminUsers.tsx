import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { apiRequest } from '@/lib/queryClient';
import { formatCurrency } from '@/lib/utils';

// Типы для пользователей
type User = {
  id: number;
  publicId: string;
  username: string;
  email?: string | null;
  balance: string;
  real_balance: string;
  demo_balance: string;
  safe_balance: string;
  kycStatus?: 'verified' | 'pending' | 'rejected' | 'none';
  status?: 'active' | 'blocked' | 'suspended';
  last_login?: string;
  created_at: string;
};

/**
 * Страница управления пользователями - точно соответствует макету из Figma
 */
const AdminUsers: React.FC = () => {
  // Состояние для пользователей
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Загрузка реальных данных из базы
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);

        // В первую очередь пробуем использовать отладочный маршрут
        console.log('Используем отладочный маршрут для списка пользователей');
        const debugResponse = await apiRequest('GET', '/api/admin/debug/users');
        
        if (debugResponse.ok) {
          const debugData = await debugResponse.json();
          console.log('Получены данные пользователей через отладочный маршрут:', debugData);
          
          // Преобразуем данные из БД в соответствии с интерфейсом
          const formattedUsers = debugData.map((user: any) => ({
            id: user.id,
            publicId: user.publicId || user.public_id || `ID${user.id}`,
            username: user.username,
            email: user.email,
            balance: formatCurrency(parseFloat(user.real_balance || 0)),
            real_balance: user.real_balance || '0',
            demo_balance: user.demo_balance || '0',
            safe_balance: user.safe_balance || '0',
            kycStatus: user.is_verified ? 'verified' : 'none',
            status: user.active_tournament_id ? 'active' : (user.is_system_account ? 'blocked' : 'active'),
            created_at: user.created_at || new Date().toISOString()
          }));
          
          console.log('Отформатированные пользователи:', formattedUsers);
          setUsers(formattedUsers);
          return;
        }
        
        // Если отладочный маршрут не сработал, пробуем обычный с параметром
        console.log('Отладочный маршрут не сработал, пробуем стандартный с отладочным параметром');
        const useDebugMode = window.location.search.includes('adminDebug=true');
        let apiUrl = '/api/admin/users';
        
        if (useDebugMode) {
          console.log('Используем отладочный параметр для получения списка пользователей');
          apiUrl += '?adminDebug=true';
        }
        
        // Добавляем повторные попытки запроса
        let attempts = 0;
        let response;
        
        while (attempts < 3) {
          try {
            console.log(`Запрос пользователей: попытка ${attempts + 1}, URL: ${apiUrl}`);
            response = await apiRequest('GET', apiUrl);
            if (response.ok) break;
            attempts++;
            console.log(`Попытка ${attempts} не удалась, повторяем...`);
            await new Promise(resolve => setTimeout(resolve, 1000));
          } catch (e) {
            attempts++;
            console.error(`Ошибка запроса пользователей (попытка ${attempts}):`, e);
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
        
        if (!response || !response.ok) {
          throw new Error(`Не удалось загрузить список пользователей после ${attempts} попыток`);
        }
        
        const data = await response.json();
        console.log('Получены данные пользователей:', data);
        
        // Преобразуем данные из БД в соответствии с интерфейсом
        const formattedUsers = data.map((user: any) => ({
          id: user.id,
          publicId: user.publicId || user.public_id || `ID${user.id}`,
          username: user.username,
          email: user.email,
          balance: formatCurrency(parseFloat(user.real_balance || 0)),
          real_balance: user.real_balance || '0',
          demo_balance: user.demo_balance || '0',
          safe_balance: user.safe_balance || '0',
          kycStatus: user.is_verified ? 'verified' : 'none',
          status: user.active_tournament_id ? 'active' : (user.is_system_account ? 'blocked' : 'active'),
          created_at: user.created_at || new Date().toISOString()
        }));
        
        console.log('Отформатированные пользователи:', formattedUsers);
        setUsers(formattedUsers);
      } catch (err) {
        console.error('Error fetching users:', err);
        setError('Не удалось загрузить пользователей. Попробуйте обновить страницу.');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Состояние фильтрации и поиска
  const [search, setSearch] = useState('');

  // Функция для отображения статуса KYC
  const renderKycStatus = (status: string | undefined) => {
    switch(status) {
      case 'verified':
        return <div className="text-[#658EDF]">\u041f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434.</div>;
      case 'pending':
        return <div className="text-yellow-400">\u041e\u0436\u0438\u0434\u0430\u043d\u0438\u0435</div>;
      case 'rejected':
        return <div className="text-red-400">\u041e\u0442\u043a\u043b\u043e\u043d\u0435\u043d\u043e</div>;
      default:
        return <div className="text-[#90B2BB]">\u041d\u0435\u0442</div>;
    }
  };

  // Фильтрация пользователей по поиску
  const filteredUsers = users.filter(user => {
    if (!search) return true;
    
    return (
      (user.username?.toLowerCase().includes(search.toLowerCase())) || 
      (user.email?.toLowerCase().includes(search.toLowerCase())) || 
      (user.publicId?.includes(search))
    );
  });

  // Анимация для списка пользователей
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        when: "beforeChildren",
        staggerChildren: 0.05
      } 
    }
  };

  const rowVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } }
  };

  // Форматирование даты в формат день.месяц.год
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.getDate().toString().padStart(2, '0')}.${(date.getMonth() + 1).toString().padStart(2, '0')}.${date.getFullYear()}`;
  };

  // Обработчик для формы поиска
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };
  
  // Показываем индикатор загрузки, если данные ещё не получены
  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="w-12 h-12 border-t-2 border-b-2 border-blue-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Если есть ошибка, показываем её
  if (error) {
    return (
      <div className="flex justify-center items-center h-full text-red-500">
        <p>{error}</p>
      </div>
    );
  }

  // Рендеринг страницы с реальными данными
  return (
    <div className="text-white">
      {/* Поисковая строка как в макете */}
      <div className="w-full px-3 py-2 rounded-lg flex items-center gap-2 bg-transparent mb-6 border border-[#172124]">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14 14L11.1333 11.1333M12.6667 7.33333C12.6667 10.2789 10.2789 12.6667 7.33333 12.6667C4.38781 12.6667 2 10.2789 2 7.33333C2 4.38781 4.38781 2 7.33333 2C10.2789 2 12.6667 4.38781 12.6667 7.33333Z" stroke="#637A80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <input 
          placeholder="Никнейм или UID" 
          value={search} 
          onChange={handleSearchChange} 
          className="flex-1 bg-transparent outline-none text-[#637A80] text-sm"
        />
      </div>

      {/* Таблица пользователей как в макете */}
      <motion.div 
        className="bg-[#1E2225] rounded-lg overflow-hidden border border-[#172124] w-full"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {filteredUsers.map((user, index) => (
          <motion.div 
            key={user.id} 
            className={`w-full px-[18px] py-3 border-b ${index % 2 === 0 ? 'bg-[#222B2D]' : 'bg-[#2A3437]'} border-[#2A3437] grid grid-cols-9 gap-2 hover:bg-[#354246] cursor-pointer transition-colors`}
            variants={rowVariants}
          >
            {/* Email */}
            <div className="col-span-2 text-white text-xs">{user.email}</div>
            
            {/* KYC */}
            <div className="text-xs">{renderKycStatus(user.kycStatus)}</div>
            
            {/* Username */}
            <div className="text-[#819FA7] text-xs">{user.username}</div>
            
            {/* Баланс */}
            <div className="col-span-1 text-[#68E6B3] text-xs font-medium">{user.balance}</div>
            
            {/* Статус турнира */}
            <div className="text-[#90B2BB] text-xs">Нет</div>
            
            {/* Дата регистрации */}
            <div className="text-[#90B2BB] text-xs">{formatDate(user.created_at)}</div>
            
            {/* Демо баланс */}
            <div className="text-[#C5F3FF] text-xs font-medium">{formatCurrency(parseFloat(user.demo_balance || '0'))}</div>
            
            {/* Сейф баланс */}
            <div className="text-[#C5F3FF] text-xs font-medium">{formatCurrency(parseFloat(user.safe_balance || '0'))}</div>
          </motion.div>
        ))}

        {filteredUsers.length === 0 && !loading && (
          <div className="p-6 text-center text-gray-400">
            {search ? "Пользователи не найдены" : "Пользователи отсутствуют"}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default AdminUsers;
