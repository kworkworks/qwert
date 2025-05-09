import { create } from 'zustand';
import { User } from '@/lib/types';
import { apiRequest } from '@/lib/queryClient';

// Расширяем тип User для ответа с токенами
interface AuthResponse extends User {
  accessToken?: string;
  refreshToken?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isAuthModalOpen: boolean;
  
  init: () => void;
  login: (userData: AuthResponse) => void;
  logout: () => void;
  toggleAuthModal: (isOpen?: boolean) => void;
  
  getBalance: () => number;
  getUsername: () => string | null;
  isAdmin: () => boolean;
  
  updateBalance: (amount: number) => Promise<void>;
  refreshUserData: () => Promise<void>;
  updateUserProfile: (userData: User) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isAuthModalOpen: false,
  
  init: () => {
    console.log('Инициализация useAuthStore...');
    
    // Проверяем, нужно ли очистить старые данные
    if (localStorage.getItem('clearOnNextInit') === 'true') {
      console.log('Обнаружен флаг очистки, очищаем все данные пользователя');
      // Очищаем все данные, связанные с пользователями
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('user_')) {
          console.log('Удаляем данные пользователя:', key);
          localStorage.removeItem(key);
        }
      });
      
      // Очищаем другие данные
      localStorage.removeItem('currentUserId');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      localStorage.removeItem('trades');
      localStorage.removeItem('activeAsset');
      localStorage.removeItem('tradeHistory');
      localStorage.removeItem('currentAccountType');
      
      // Убираем флаг очистки
      localStorage.removeItem('clearOnNextInit');
      return;
    }
    
    // Получаем ID текущего пользователя
    const currentUserId = localStorage.getItem('currentUserId');
    console.log('Текущий ID пользователя из localStorage:', currentUserId);
    
    if (currentUserId) {
      // Используем уникальный ключ хранилища для пользователя
      const userStorageKey = `user_${currentUserId}`;
      const savedUser = localStorage.getItem(userStorageKey);
      console.log('Найдены сохраненные данные пользователя:', Boolean(savedUser));
      
      if (savedUser) {
        try {
          const userData = JSON.parse(savedUser);
          console.log('Данные пользователя успешно загружены, publicId:', userData.publicId);
          set({ user: userData, isAuthenticated: true });
          
          // Обновляем данные пользователя с сервера при инициализации
          setTimeout(() => {
            console.log('Запрос обновления данных пользователя после инициализации...');
            get().refreshUserData();
          }, 1000);
        } catch (error) {
          console.error('Ошибка при парсинге данных пользователя:', error);
          localStorage.removeItem(userStorageKey);
          localStorage.removeItem('currentUserId');
        }
        return;
      }
    }
    
    // Для обратной совместимости также проверяем старый ключ 'user'
    const legacyUser = localStorage.getItem('user');
    if (legacyUser) {
      try {
        const userData = JSON.parse(legacyUser);
        
        // Если в старых данных есть ID, то обновляем хранилище по новому формату
        if (userData.id) {
          const userStorageKey = `user_${userData.id}`;
          localStorage.setItem(userStorageKey, legacyUser);
          localStorage.setItem('currentUserId', String(userData.id));
          
          // И удаляем устаревшие данные
          localStorage.removeItem('user');
        }
        
        set({ user: userData, isAuthenticated: true });
      } catch (error) {
        localStorage.removeItem('user');
      }
    }
  },
  
  login: (userData: AuthResponse) => {
    console.log('Вход в аккаунт, полная очистка предыдущих данных');
    
    // Очищаем все данные, связанные с пользователями 
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('user_')) {
        console.log('Удаляем данные пользователя:', key);
        localStorage.removeItem(key);
      }
    });
    
    // Очищаем все другие возможные данные предыдущего пользователя
    localStorage.removeItem('user');
    localStorage.removeItem('trades');
    localStorage.removeItem('activeAsset');
    localStorage.removeItem('tradeHistory');
    localStorage.removeItem('currentAccountType');
    
    // Добавляем алиасы для обратной совместимости
    const transformedUser = {
      ...userData,
      // Добавляем алиасы для существующего кода
      balance: userData.real_balance,
      demoBalance: userData.demo_balance,
      safeBalance: userData.safe_balance,
      tournamentBalance: userData.tournament_balance,
      currentAccountType: userData.current_account_type,
      isInTournament: userData.is_in_tournament,
      totalTrades: userData.total_trades,
      successTrades: userData.success_trades,
      totalProfit: userData.total_profit,
      winRate: userData.win_rate,
      isAdmin: userData.publicId === '65310495' // Устанавливаем права администратора для пользователя с publicId 65310495
    };
    
    // Проверяем, что ID пользователя существует
    if (!transformedUser.id) {
      console.error('Ошибка: ID пользователя отсутствует в данных аутентификации', userData);
      // Если нет ID, прерываем вход
      return;
    }
    
    // Если есть токены доступа, сохраняем их
    if (userData.accessToken) {
      localStorage.setItem('accessToken', userData.accessToken);
    }
    if (userData.refreshToken) {
      localStorage.setItem('refreshToken', userData.refreshToken);
    }
    
    console.log('Выполнен вход для пользователя:', transformedUser.username, 'ID:', transformedUser.id);
    
    // Используем уникальный ключ хранилища для каждого пользователя
    const userStorageKey = `user_${transformedUser.id}`;
    localStorage.setItem(userStorageKey, JSON.stringify(transformedUser));
    localStorage.setItem('currentUserId', String(transformedUser.id));
    
    set({ user: transformedUser, isAuthenticated: true });
    
    // Перенаправляем на страницу торговли после успешного входа
    window.location.href = '/ru/trade';
  },
  
  logout: () => {
    console.log('Выполняется полная очистка данных пользователя...');
    
    // Получаем ID текущего пользователя
    const currentUserId = localStorage.getItem('currentUserId');
    
    // Очищаем все данные, связанные с пользователями
    // 1. Находим все ключи, которые начинаются с 'user_'
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('user_')) {
        console.log('Удаляем данные пользователя:', key);
        localStorage.removeItem(key);
      }
    });
    
    // 2. Очищаем другие данные пользователя
    localStorage.removeItem('currentUserId');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    
    // 3. Очищаем данные, связанные с торговлей
    localStorage.removeItem('trades');
    localStorage.removeItem('activeAsset');
    localStorage.removeItem('tradeHistory');
    localStorage.removeItem('currentAccountType');
    
    // 3.1 Очищаем данные платежей
    localStorage.removeItem('lastPaymentData');
    localStorage.removeItem('lastPaymentTimestamp');
    localStorage.removeItem('userId');
    
    // 4. Полная очистка сессионного хранилища
    sessionStorage.clear();
    
    // 5. Очистка состояния в хранилище
    set({ user: null, isAuthenticated: false });
    
    // 6. Устанавливаем флаг для очистки данных при следующей инициализации
    // Это необходимо, потому что после редиректа данные могут быть загружены из localStorage 
    // до того, как произойдет полная очистка
    localStorage.setItem('clearOnNextInit', 'true');
    
    // 7. Сообщаем серверу о выходе пользователя
    console.log('Отправка запроса на выход на сервер...');
    apiRequest('POST', '/api/v2/logout')
      .catch(error => console.error('Ошибка при выходе из системы:', error));
    
    console.log('Процесс выхода завершен, перенаправление на главную страницу');
    // Перенаправляем на главную страницу
    window.location.href = '/ru';
  },
  
  toggleAuthModal: (isOpen?: boolean) => 
    set(state => ({ isAuthModalOpen: isOpen !== undefined ? isOpen : !state.isAuthModalOpen })),
  
  // Получение баланса в зависимости от текущего типа аккаунта
  getBalance: () => {
    const user = get().user;
    if (!user) return 0;
    
    // Возвращаем баланс в зависимости от выбранного типа аккаунта
    switch (user.current_account_type) {
      case 'real':
        return user.real_balance;
      case 'demo':
        return user.demo_balance;
      case 'tournament':
        return user.tournament_balance;
      default:
        return user.real_balance;
    }
  },
  
  getUsername: () => get().user?.username || null,
  
  // Проверка прав администратора
  isAdmin: () => {
    const user = get().user;
    // Проверяем наличие флага isAdmin или проверяем ID пользователя
    return Boolean(user?.isAdmin || user?.publicId === '36059226');
  },
  
  // Обновление баланса в зависимости от типа аккаунта
  updateBalance: async (amount: number) => {
    const { user } = get();
    if (!user) return;
    
    try {
      // Отправляем тип аккаунта вместе с запросом
      const response = await apiRequest('PATCH', `/api/v2/users/${user.id}/balance`, { 
        amount, 
        accountType: user.current_account_type 
      });
      const updatedUser = await response.json();
      set({ user: updatedUser });
    } catch (error) {
      console.error('Ошибка при обновлении баланса:', error);
    }
  },
  
  refreshUserData: async () => {
    const { user } = get();
    console.log('refreshUserData вызван, текущий пользователь:', user);
    if (!user) {
      console.log('Пользователь не авторизован, невозможно обновить данные');
      return;
    }
    
    try {
      // Используем только API v2 для получения данных пользователя
      try {
        console.log('Отправляем запрос на /api/v2/users/' + user.id);
        const response = await apiRequest('GET', `/api/v2/users/${user.id}`);
        console.log('Получен ответ:', response.status, response.statusText);
        
        if (response.ok) {
          const userData = await response.json();
          console.log('Получены данные пользователя:', userData.publicId);
          
          // Трансформируем данные для обратной совместимости
          const transformedUser = {
            ...userData,
            balance: userData.real_balance,
            demoBalance: userData.demo_balance,
            safeBalance: userData.safe_balance,
            tournamentBalance: userData.tournament_balance,
            currentAccountType: userData.current_account_type,
            isInTournament: userData.is_in_tournament,
            totalTrades: userData.total_trades,
            successTrades: userData.success_trades,
            totalProfit: userData.total_profit,
            winRate: userData.win_rate,
            isAdmin: userData.publicId === '65310495'
          };
          
          // Используем уникальный ключ хранилища для пользователя
          const userStorageKey = `user_${user.id}`;
          
          set({ user: transformedUser });
          localStorage.setItem(userStorageKey, JSON.stringify(transformedUser));
          localStorage.setItem('currentUserId', String(user.id));
          
          // Удаляем устаревший формат данных (если есть)
          localStorage.removeItem('user');
          return;
        } else {
          console.error('Не удалось получить данные пользователя с сервера:', await response.text());
        }
      } catch (apiError) {
        console.error('Ошибка при получении данных пользователя с сервера:', apiError);
      }
      
      // Если запрос к API не удался, используем текущие данные пользователя
      // без добавления тестовых значений
      const transformedUser = {
        ...user,
        balance: user.real_balance,
        demoBalance: user.demo_balance,
        safeBalance: user.safe_balance,
        tournamentBalance: user.tournament_balance,
        currentAccountType: user.current_account_type,
        isInTournament: user.is_in_tournament,
        totalTrades: user.total_trades,
        successTrades: user.success_trades,
        totalProfit: user.total_profit,
        winRate: user.win_rate,
        isAdmin: user.publicId === '65310495'
      };
      
      // Используем уникальный ключ хранилища для пользователя
      const userStorageKey = `user_${user.id}`;
      
      set({ user: transformedUser });
      localStorage.setItem(userStorageKey, JSON.stringify(transformedUser));
      localStorage.setItem('currentUserId', String(user.id));
      
      // Удаляем устаревший формат данных (если есть)
      localStorage.removeItem('user');
    } catch (error) {
      console.error('Ошибка при обновлении данных пользователя:', error);
    }
  },
  
  updateUserProfile: async (userData: User) => {
    const { user } = get();
    if (!user) return;
    
    try {
      // Трансформируем данные пользователя с учетом обратной совместимости
      const transformedUser = {
        ...userData,
        balance: userData.real_balance,
        demoBalance: userData.demo_balance,
        safeBalance: userData.safe_balance,
        tournamentBalance: userData.tournament_balance,
        currentAccountType: userData.current_account_type,
        isInTournament: userData.is_in_tournament,
        totalTrades: userData.total_trades,
        successTrades: userData.success_trades,
        totalProfit: userData.total_profit,
        winRate: userData.win_rate,
        isAdmin: userData.publicId === '65310495'
      };
      
      // Используем уникальный ключ хранилища для пользователя
      const userStorageKey = `user_${user.id}`;
      
      set({ user: transformedUser });
      localStorage.setItem(userStorageKey, JSON.stringify(transformedUser));
      localStorage.setItem('currentUserId', String(user.id));
      
      // Удаляем устаревший формат данных (если есть)
      localStorage.removeItem('user');
    } catch (error) {
      console.error('Ошибка при обновлении профиля пользователя:', error);
    }
  }
}));

useAuthStore.getState().init();