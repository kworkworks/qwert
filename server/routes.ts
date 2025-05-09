import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { databaseStorage } from "./database-storage";
import { db, initializeDatabase } from "./db";
import { insertUserSchema, insertTradeSchema, insertCopySettingsSchema } from "@shared/schema";
import { WebSocketServer } from "ws";
import { getRandomChange } from "@/lib/utils";
import { UserService } from "./user-service";
import { TradeService } from "./trade-service";
import { TournamentService } from "./tournament-service";
import { StatisticsService } from "./statistics-service";
import { CopyTradeService } from "./copy-trade-service";
import { BackupManager } from "./backup-manager";
import { AuthService } from "./auth-service";
import { NOWPaymentsService } from "./nowpayments-service";
import apiRoutes from "./routes/index";

// Флаг использования реальной базы данных вместо хранилища в памяти
const useStorage = process.env.USE_DATABASE === 'true' ? databaseStorage : storage;

// Настройка автоматического резервного копирования и статистики
let backupInterval: NodeJS.Timeout | null = null;
let statisticsResetInterval: NodeJS.Timeout | null = null;
let assetPriceUpdateInterval: NodeJS.Timeout | null = null;
// Убрали tournament checker, так как функционал турниров удален
// let tournamentCheckerInterval: NodeJS.Timeout | null = null;

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Инициализация автоматических процессов
  if (process.env.USE_DATABASE === 'true') {
    try {
      // Настраиваем автоматическое резервное копирование
      import('./backup-manager').then(({ setupAutomaticBackup }) => {
        backupInterval = setupAutomaticBackup();
        console.log('Настроено автоматическое резервное копирование');
      });
      
      // Настраиваем автоматический сброс ежедневной статистики
      import('./statistics-service').then(({ setupDailyStatisticsReset }) => {
        statisticsResetInterval = setupDailyStatisticsReset();
        console.log('Настроен автоматический сброс ежедневной статистики');
      });
      
      // Убираем автоматическую проверку турниров, так как функционал турниров удален
      // Закомментировано: функционал турниров был удален
      // import('./tournament-service').then(({ setupTournamentChecker }) => {
      //   tournamentCheckerInterval = setupTournamentChecker();
      //   console.log('Настроена автоматическая проверка турниров');
      // });
      
      // Настраиваем автоматическое обновление цен активов
      import('./asset-service').then(({ setupAssetPriceUpdates }) => {
        assetPriceUpdateInterval = setupAssetPriceUpdates();
        console.log('Настроено автоматическое обновление цен активов');
      });
      
      console.log('Инициализированы автоматические процессы для базы данных');
    } catch (error) {
      console.error('Ошибка при настройке автоматических процессов:', error);
    }
  }
  
  // API для обновления баланса пользователя
  app.post('/api/user/update-balance', AuthService.createAuthMiddleware(), async (req, res) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ success: false, error: 'Пользователь не авторизован' });
      }
      
      const { newBalance } = req.body;
      if (typeof newBalance !== 'number' || isNaN(newBalance) || newBalance < 0) {
        return res.status(400).json({ success: false, error: 'Недопустимое значение баланса' });
      }
      
      // Округляем значение баланса до 2 десятичных знаков
      const roundedBalance = Math.round(newBalance * 100) / 100;
      
      // Обновляем баланс пользователя
      const success = await UserService.updateUserRealBalance(userId, roundedBalance);
      
      if (success) {
        return res.json({ success: true, balance: roundedBalance });
      } else {
        return res.status(500).json({ success: false, error: 'Ошибка при обновлении баланса' });
      }
    } catch (error) {
      console.error('Ошибка при обновлении баланса:', error);
      return res.status(500).json({ success: false, error: 'Внутренняя ошибка сервера' });
    }
  });
  
  // Аутентификация с помощью JWT
  app.post('/api/v3/auth/login', async (req, res) => {
    try {
      const { username, email, password } = req.body;
      const loginIdentifier = email || username;
      
      if (!loginIdentifier || !password) {
        return res.status(400).json({ 
          success: false,
          error: 'Username/email and password are required' 
        });
      }
      
      const authResult = await AuthService.login(loginIdentifier, password);
      
      if (!authResult) {
        return res.status(401).json({ 
          success: false,
          error: 'Invalid credentials' 
        });
      }
      
      // Возвращаем токены и данные пользователя
      res.json({
        success: true,
        accessToken: authResult.accessToken,
        refreshToken: authResult.refreshToken,
        user: authResult.user
      });
    } catch (error) {
      console.error('Ошибка при авторизации:', error);
      res.status(500).json({ 
        success: false,
        error: 'Authentication failed' 
      });
    }
  });
  
  // Обновление токена
  app.post('/api/v3/auth/refresh-token', async (req, res) => {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        return res.status(400).json({ 
          success: false,
          error: 'Refresh token is required' 
        });
      }
      
      const authResult = await AuthService.refreshToken(refreshToken);
      
      if (!authResult) {
        return res.status(401).json({ 
          success: false,
          error: 'Invalid refresh token' 
        });
      }
      
      // Возвращаем новые токены
      res.json({
        success: true,
        accessToken: authResult.accessToken,
        refreshToken: authResult.refreshToken,
        user: authResult.user
      });
    } catch (error) {
      console.error('Ошибка при обновлении токена:', error);
      res.status(500).json({ 
        success: false,
        error: 'Token refresh failed' 
      });
    }
  });
  
  // Регистрация с JWT
  app.post('/api/v3/auth/register', async (req, res) => {
    try {
      const { username, email, password } = req.body;
      
      if (!username || !email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Username, email, and password are required'
        });
      }
      
      try {
        // Валидация входных данных
        await UserService.validateUserCredentials(username, email, password);
      } catch (validationError) {
        return res.status(400).json({
          success: false,
          error: validationError.message
        });
      }
      
      try {
        // Регистрация пользователя
        const userId = await UserService.registerUser(username, email, password);
        
        // Выполняем вход для получения токенов
        const authResult = await AuthService.login(email, password);
        
        if (!authResult) {
          return res.status(500).json({
            success: false,
            error: 'Registration successful, but login failed'
          });
        }
        
        // Возвращаем токены и данные пользователя
        res.status(201).json({
          success: true,
          accessToken: authResult.accessToken,
          refreshToken: authResult.refreshToken,
          user: authResult.user
        });
      } catch (registrationError) {
        // Обработка специфических ошибок регистрации
        if (registrationError.message === 'EMAIL_EXISTS') {
          return res.status(400).json({
            success: false,
            error: 'Email already in use'
          });
        } else if (registrationError.message === 'USERNAME_EXISTS') {
          return res.status(400).json({
            success: false,
            error: 'Username already taken'
          });
        } else {
          return res.status(400).json({
            success: false,
            error: 'Registration failed'
          });
        }
      }
    } catch (error) {
      console.error('Ошибка при регистрации:', error);
      res.status(500).json({
        success: false,
        error: 'Registration failed'
      });
    }
  });
  
  // Старый обработчик выхода из системы
  app.post('/api/logout', (req, res) => {
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  });
  
  // Подключаем API маршруты из папки routes
  app.use('/api', apiRoutes);
  
  const httpServer = createServer(app);
  
  
  const wss = new WebSocketServer({ 
    server: httpServer,
    path: '/ws-trading' 
  });
  
  
  wss.on('connection', (ws) => {
    console.log('Trading client connected');
    
    
    sendAssetUpdates(ws);
    
    
    const interval = setInterval(() => {
      sendAssetUpdates(ws);
    }, 3000);
    
    ws.on('close', () => {
      console.log('Trading client disconnected');
      clearInterval(interval);
    });
  });
  
  
  app.get('/api/assets', async (req, res) => {
    try {
      const assets = await useStorage.getAssets();
      
      // Преобразуем поля для совместимости с frontend
      const formattedAssets = assets.map(asset => ({
        id: asset.id,
        name: asset.name,
        symbol: asset.symbol,
        type: asset.type,
        category: asset.category,
        currentPrice: parseFloat(asset.current_price || '0'),
        previousPrice: parseFloat(asset.current_price || '0'), // Используем текущую цену как предыдущую, если она не указана
        priceChange: 0,
        priceChangePercent: 0,
        isActive: asset.is_active,
        iconUrl: asset.icon_url
      }));
      
      res.json(formattedAssets);
    } catch (error) {
      console.error('Ошибка при получении активов:', error);
      res.status(500).json({ error: 'Failed to fetch assets' });
    }
  });
  
  app.get('/api/users/:id', async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const user = await useStorage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch user' });
    }
  });
  
  app.post('/api/users', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await useStorage.createUser(userData);
      
      
      const { password, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      res.status(400).json({ error: 'Invalid user data' });
    }
  });
  
  app.post('/api/register', async (req, res) => {
    try {
      console.log("Получен запрос на регистрацию:", req.body);
      
      // Поддерживаем два формата: email+password и username+password
      const { username, email, password } = req.body;
      
      // Проверяем наличие необходимых данных для регистрации
      if (!password) {
        return res.status(400).json({ error: 'Password is required' });
      }

      // Если не указано ни username, ни email, возвращаем ошибку
      if (!username && !email) {
        return res.status(400).json({ error: 'Username or email is required' });
      }
      
      // Определяем имя пользователя:
      // 1. Используем username, если он указан
      // 2. Берем часть email до @ как username, если email указан
      const finalUsername = username || (email ? email.split('@')[0] : '');
      
      console.log("Регистрация пользователя:", { 
        username: finalUsername, 
        email: email || 'not provided'
      });
      
      // Переадресация на новый метод регистрации в UserService
      if (process.env.USE_DATABASE === 'true') {
        const userId = await UserService.registerUser(finalUsername, email || finalUsername, password);
        
        if (!userId) {
          return res.status(400).json({ error: 'Failed to register user' });
        }
        
        // Получаем данные пользователя из базы
        const user = await db.query.users.findFirst({
          where: (users, { eq }) => eq(users.id, userId),
          columns: {
            id: true,
            username: true,
            balance: true
          }
        });
        
        // Преобразуем строковые значения баланса в числа для клиента
        const preparedUser = {
          ...user,
          balance: parseFloat(user?.balance?.toString() || '0')
        };
        
        console.log("Пользователь успешно зарегистрирован:", preparedUser);
        
        return res.status(201).json(preparedUser);
      }
      
      // Старая реализация через хранилище в памяти (MemStorage)
      // Проверяем, существует ли уже пользователь с таким email
      const existingUser = await useStorage.getUserByUsername(email);
      
      if (existingUser) {
        return res.status(400).json({ error: 'User already exists' });
      }
      
      // Создаем нового пользователя (поле username в схеме будет содержать email)
      const userData = insertUserSchema.parse({ username: finalUsername, password });
      const user = await useStorage.createUser(userData);
      
      // Удаляем пароль из ответа
      const { password: _, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      res.status(400).json({ error: 'Invalid user data' });
    }
  });

  app.post('/api/login', async (req, res) => {
    try {
      // Принимаем и email, и username для обратной совместимости
      const { username, email, password } = req.body;
      const loginIdentifier = email || username;
      
      if (!loginIdentifier || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
      }
      
      // Если используется база данных, используем UserService
      if (process.env.USE_DATABASE === 'true') {
        const user = await UserService.authenticateUser(loginIdentifier, password);
        
        if (!user) {
          return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        // Этот ответ будет включать public_id, если он был доступен или был сгенерирован
        return res.json(user);
      }
      
      // Старая реализация через хранилище в памяти (MemStorage)
      const user = await useStorage.getUserByUsername(loginIdentifier);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: 'Failed to log in' });
    }
  });
  
  app.get('/api/users/:userId/trades', async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const trades = await useStorage.getTrades(userId);
      res.json(trades);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch trades' });
    }
  });
  
  app.get('/api/users/:userId/active-trades', async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const trades = await useStorage.getActiveTrades(userId);
      res.json(trades);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch active trades' });
    }
  });
  
  app.post('/api/trades', async (req, res) => {
    try {
      const tradeData = insertTradeSchema.parse(req.body);
      
      
      const user = await useStorage.getUser(tradeData.userId);
      const asset = await useStorage.getAsset(tradeData.assetId);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      if (!asset) {
        return res.status(404).json({ error: 'Asset not found' });
      }
      
      
      if (Number(user.balance) < Number(tradeData.amount)) {
        return res.status(400).json({ error: 'Insufficient balance' });
      }
      
      
      await useStorage.updateUserBalance(user.id, -Number(tradeData.amount));
      
      
      const trade = await useStorage.createTrade(tradeData);
      
      res.status(201).json(trade);
    } catch (error) {
      res.status(400).json({ error: 'Invalid trade data' });
    }
  });
  
  app.get('/api/tournaments', async (req, res) => {
    try {
      const tournaments = await useStorage.getTournaments();
      res.json(tournaments);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch tournaments' });
    }
  });
  
  app.get('/api/tournaments/:id', async (req, res) => {
    try {
      const tournamentId = parseInt(req.params.id);
      const tournament = await useStorage.getTournament(tournamentId);
      
      if (!tournament) {
        return res.status(404).json({ error: 'Tournament not found' });
      }
      
      res.json(tournament);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch tournament' });
    }
  });
  
  app.post('/api/tournaments/:id/join', async (req, res) => {
    try {
      const tournamentId = parseInt(req.params.id);
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: 'User ID is required' });
      }
      
      const success = await useStorage.joinTournament(tournamentId, userId);
      
      if (!success) {
        return res.status(400).json({ error: 'Failed to join tournament' });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to join tournament' });
    }
  });
  
  app.get('/api/tournaments/:id/participants', async (req, res) => {
    try {
      const tournamentId = parseInt(req.params.id);
      const participants = await useStorage.getTournamentParticipants(tournamentId);
      
      
      const participantsWithDetails = await Promise.all(
        participants.map(async (p) => {
          const user = await useStorage.getUser(p.userId);
          return {
            userId: p.userId,
            username: user?.username,
            profit: p.profit
          };
        })
      );
      
      res.json(participantsWithDetails);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch tournament participants' });
    }
  });
  
  // === Новые маршруты для работы с реальной базой данных ===
  
  // === UserService маршруты ===
  
  // Обновление профиля пользователя
  app.post('/api/user/profile', async (req, res) => {
    try {
      const { email, timezone } = req.body;
      
      if (!email) {
        return res.status(400).json({ error: 'Email is required' });
      }
      
      // Получаем ID пользователя из сессии (в реальном приложении)
      // В тестовом режиме можем использовать фиксированный ID
      const userId = 1; 
      
      const user = await useStorage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      // Обновляем данные пользователя
      const updatedUser = {
        ...user,
        email
      };
      
      // В реальном приложении здесь будет обновление в БД
      // Например: await UserService.updateUserProfile(userId, { email, timezone });
      
      // Возвращаем обновленного пользователя (без пароля)
      const { password: _, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update user profile' });
    }
  });
  
  // Регистрация пользователя
  app.post('/api/v2/register', async (req, res) => {
    try {
      const { username, email, password } = req.body;
      
      if (!username || !email || !password) {
        return res.status(400).json({ error: 'Username, email and password are required' });
      }
      
      const userId = await UserService.registerUser(username, email, password);
      
      if (!userId) {
        return res.status(400).json({ error: 'Failed to register user' });
      }
      
      // Получаем данные пользователя из базы
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, userId),
        columns: {
          id: true,
          username: true,
          balance: true
        }
      });
      
      res.status(201).json(user);
    } catch (error) {
      res.status(400).json({ error: 'Registration failed' });
    }
  });
  
  // Аутентификация пользователя
  app.post('/api/v2/login', async (req, res) => {
    try {
      const { usernameOrEmail, password } = req.body;
      
      if (!usernameOrEmail || !password) {
        return res.status(400).json({ error: 'Username/email and password are required' });
      }
      
      const user = await UserService.authenticateUser(usernameOrEmail, password);
      
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      // User теперь содержит public_id, если он был доступен или был сгенерирован
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: 'Login failed' });
    }
  });
  
  // Аутентификация пользователя с JWT
  app.post('/api/v3/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Email and password are required'
        });
      }
      
      const authResult = await AuthService.login(email, password);
      
      if (!authResult) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        });
      }
      
      // Возвращаем токены и информацию о пользователе
      res.json({
        success: true,
        accessToken: authResult.accessToken,
        refreshToken: authResult.refreshToken,
        user: authResult.user
      });
    } catch (error) {
      console.error('Ошибка при входе пользователя:', error);
      res.status(500).json({
        success: false,
        error: 'Login failed'
      });
    }
  });
  
  // ВАЖНО: Специфичные маршруты должны идти перед маршрутами с параметрами
  // Поиск пользователя по его публичному ID
  app.get('/api/v2/users/find/:publicId', async (req, res) => {
    try {
      const publicId = req.params.publicId;
      console.log('Поиск пользователя по публичному ID:', publicId);
      
      const user = await UserService.findUserByPublicId(publicId);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: 'Failed to find user' });
    }
  });
  
  // ВСЕ другие специфичные маршруты для /api/v2/users/ должны быть здесь, перед маршрутом с :id
  
  // Получение данных пользователя по ID (без проверки токена, для обратной совместимости)
  app.get('/api/v2/users/:id', async (req, res) => {
    try {
      console.log('Запрос на получение данных пользователя по ID:', req.params.id);
      const userId = parseInt(req.params.id);
      
      // Получаем данные пользователя
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, userId)
      });
      
      if (!user) {
        console.log('Пользователь не найден в базе данных:', userId);
        return res.status(404).json({ error: 'User not found' });
      }
      
      // Преобразуем данные в формат для клиента
      const userData = {
        id: user.id,
        publicId: user.public_id || `user-${user.id}`,
        username: user.username,
        email: user.email,
        real_balance: user.real_balance,
        demo_balance: user.demo_balance,
        safe_balance: user.safe_balance,
        tournament_balance: user.tournament_balance || 0,
        current_account_type: user.account_type || 'real',
        is_in_tournament: user.active_tournament_id ? true : false,
        total_trades: user.total_trades || 0,
        success_trades: user.success_trades || 0,
        total_profit: user.total_profit || 0,
        daily_trades: user.today_trades || 0,
        daily_profit: user.today_profit || 0,
        win_rate: user.total_trades > 0 ? Math.round((user.success_trades / user.total_trades) * 100) : 0,
        created_at: user.created_at?.toISOString() || new Date().toISOString()
      };
      
      console.log('Данные пользователя успешно получены, publicId:', userData.publicId);
      res.json(userData);
    } catch (error) {
      console.error('Ошибка при получении данных пользователя:', error);
      res.status(500).json({ error: 'Failed to fetch user data' });
    }
  });
  
  // Получение данных пользователя по ID с проверкой токена для изоляции аккаунтов
  app.get('/api/v3/users/:id', async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const token = req.headers.authorization?.split(' ')[1];
      
      // Проверяем наличие токена
      if (!token) {
        return res.status(401).json({ 
          success: false, 
          error: 'Authentication token is required' 
        });
      }
      
      // Верифицируем токен
      const tokenData = AuthService.verifyToken(token);
      if (!tokenData) {
        return res.status(401).json({ 
          success: false, 
          error: 'Invalid token' 
        });
      }
      
      // Проверяем доступ (пользователь может получить только свои данные)
      if (tokenData.userId !== userId) {
        return res.status(403).json({ 
          success: false, 
          error: 'Access denied to requested user data' 
        });
      }
      
      // Получаем полные данные пользователя
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, userId)
      });
      
      if (!user) {
        return res.status(404).json({ 
          success: false, 
          error: 'User not found' 
        });
      }
      
      // Преобразуем данные в формат API v3
      const userData = {
        id: user.id,
        public_id: user.public_id,
        username: user.username,
        email: user.email,
        real_balance: user.real_balance,
        demo_balance: user.demo_balance,
        safe_balance: user.safe_balance,
        current_account_type: user.account_type || 'real',
        is_in_tournament: user.active_tournament_id ? true : false,
        total_trades: user.total_trades || 0,
        success_trades: user.success_trades || 0,
        total_profit: user.total_profit || 0,
        daily_trades: user.today_trades || 0,
        daily_profit: user.today_profit || 0,
        win_rate: parseInt(user.total_trades) > 0 ? Math.round((parseInt(user.success_trades) / parseInt(user.total_trades)) * 100) : 0,
        created_at: user.created_at?.toISOString() || new Date().toISOString()
      };
      
      res.json({
        success: true,
        user: userData
      });
    } catch (error) {
      console.error('Ошибка при получении данных пользователя:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to fetch user data' 
      });
    }
  });
  
  // Перевод средств в сейф
  app.post('/api/v2/users/:userId/transfer-to-safe', async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const { amount } = req.body;
      
      if (!amount || isNaN(amount) || amount <= 0) {
        return res.status(400).json({ error: 'Valid amount is required' });
      }
      
      const success = await UserService.transferToSafe(userId, amount);
      
      if (!success) {
        return res.status(400).json({ error: 'Transfer failed' });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to transfer to safe' });
    }
  });
  
  // Перевод средств из сейфа
  app.post('/api/v2/users/:userId/transfer-from-safe', async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const { amount } = req.body;
      
      if (!amount || isNaN(amount) || amount <= 0) {
        return res.status(400).json({ error: 'Valid amount is required' });
      }
      
      const success = await UserService.transferFromSafe(userId, amount);
      
      if (!success) {
        return res.status(400).json({ error: 'Transfer failed' });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to transfer from safe' });
    }
  });
  
  // Пополнение демо-баланса
  app.post('/api/v2/users/:userId/refill-demo', async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      
      const success = await UserService.refillDemoBalance(userId);
      
      if (!success) {
        return res.status(400).json({ error: 'Refill failed' });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to refill demo balance' });
    }
  });
  
  // === TradeService маршруты ===
  
  // Создание новой сделки
  app.post('/api/v2/trades', async (req, res) => {
    try {
      const {
        userId,
        assetId,
        assetName,
        accountType,
        direction,
        amount,
        openPrice,
        timeFrame,
        expiryTime,
        isPending,
        pendingType,
        targetPrice,
        scheduledTime,
        takeProfit,
        stopLoss
      } = req.body;
      
      // Проверка обязательных полей
      if (!userId || !assetId || !assetName || !accountType || !direction || !amount || !openPrice || !timeFrame || !expiryTime) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      const tradeId = await TradeService.createTrade(
        userId,
        assetId,
        assetName,
        accountType,
        direction,
        amount,
        openPrice,
        timeFrame,
        new Date(expiryTime),
        isPending,
        pendingType,
        targetPrice,
        scheduledTime ? new Date(scheduledTime) : undefined,
        takeProfit,
        stopLoss
      );
      
      if (!tradeId) {
        return res.status(400).json({ error: 'Failed to create trade' });
      }
      
      // Получаем созданную сделку из базы
      const trade = await db.query.trades.findFirst({
        where: (trades, { eq }) => eq(trades.id, tradeId)
      });
      
      res.status(201).json(trade);
    } catch (error) {
      res.status(400).json({ error: 'Failed to create trade' });
    }
  });
  
  // Закрытие сделки
  app.post('/api/v2/trades/:tradeId/close', async (req, res) => {
    try {
      const tradeId = parseInt(req.params.tradeId);
      const { closePrice, isWin, profit } = req.body;
      
      if (closePrice === undefined || isWin === undefined || profit === undefined) {
        return res.status(400).json({ error: 'closePrice, isWin and profit are required' });
      }
      
      const closedTrade = await TradeService.closeTrade(tradeId, closePrice, isWin, profit);
      
      if (!closedTrade) {
        return res.status(400).json({ error: 'Failed to close trade' });
      }
      
      res.json(closedTrade);
    } catch (error) {
      res.status(500).json({ error: 'Failed to close trade' });
    }
  });
  
  // Получение активных сделок по типу аккаунта
  app.get('/api/v2/users/:userId/trades/:accountType/active', async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const accountType = req.params.accountType;
      
      if (!['real', 'demo', 'tournament'].includes(accountType)) {
        return res.status(400).json({ error: 'Invalid account type' });
      }
      
      const trades = await TradeService.getActiveTradesByAccountType(userId, accountType);
      
      res.json(trades);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch active trades' });
    }
  });
  
  // Получение истории сделок по типу аккаунта
  app.get('/api/v2/users/:userId/trades/:accountType/history', async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const accountType = req.params.accountType;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      
      if (!['real', 'demo', 'tournament'].includes(accountType)) {
        return res.status(400).json({ error: 'Invalid account type' });
      }
      
      const trades = await TradeService.getTradeHistoryByAccountType(userId, accountType, limit, offset);
      
      res.json(trades);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch trade history' });
    }
  });
  
  // === StatisticsService маршруты ===
  
  // Получение топ трейдеров
  app.get('/api/v2/statistics/top-traders', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      
      const traders = await StatisticsService.getTopTraders(limit);
      
      res.json(traders);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch top traders' });
    }
  });
  
  // Получение топ сделок
  app.get('/api/v2/statistics/top-trades', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      
      const trades = await StatisticsService.getTopTrades(limit);
      
      res.json(trades);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch top trades' });
    }
  });
  
  // === Маршруты для социальной торговли ===

  // Алиас для получения топ трейдеров (для совместимости с клиентом)
  app.get('/api/v2/social/top-traders', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      
      const traders = await StatisticsService.getTopTraders(limit);
      
      // Преобразуем формат для совместимости с клиентом
      const formattedTraders = traders.map(trader => ({
        id: trader.publicId, // Используем publicId как id для клиента
        username: trader.username,
        winRate: trader.winRate,
        profit: trader.totalProfit,
        followers: 0, // Этот параметр будет заполнен отдельным запросом
        trades: trader.totalTrades,
        // Добавляем внутренний ID для использования в API
        internalId: trader.id
      }));
      
      res.json(formattedTraders);
    } catch (error) {
      console.error("Ошибка при получении списка лучших трейдеров:", error);
      res.status(500).json({ error: 'Failed to fetch top traders' });
    }
  });
  
  // Алиас для получения лучших сделок (для совместимости с клиентом)
  app.get('/api/v2/social/top-trades', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      
      const trades = await StatisticsService.getTopTrades(limit);
      
      // Преобразуем формат для совместимости с клиентом
      const formattedTrades = trades.map(trade => ({
        id: `trade_${trade.id}`,
        traderId: trade.publicId,
        traderName: trade.username,
        asset: trade.assetName,
        direction: trade.direction.toLowerCase(), // Преобразуем в нижний регистр для соответствия формату клиента
        amount: parseFloat(trade.amount as any),
        profit: parseFloat(trade.profit as any),
        profitPercent: parseFloat(trade.profit as any) / parseFloat(trade.amount as any) * 100,
        date: trade.createdAt,
        // Добавляем внутренний ID для использования в API
        internalTradeId: trade.id,
        internalUserId: trade.userId
      }));
      
      res.json(formattedTrades);
    } catch (error) {
      console.error("Ошибка при получении списка лучших сделок:", error);
      res.status(500).json({ error: 'Failed to fetch top trades' });
    }
  });
  
  // Получение статистики пользователя за период
  app.get('/api/v2/statistics/users/:userId/period', async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : new Date();
      
      const statistics = await StatisticsService.getUserStatisticsForPeriod(userId, startDate, endDate);
      
      res.json(statistics);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch user statistics' });
    }
  });
  
  // === TournamentService маршруты ===
  
  // Получение активных турниров
  app.get('/api/v2/tournaments/active', async (req, res) => {
    try {
      const tournaments = await TournamentService.getActiveTournaments();
      
      res.json(tournaments);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch active tournaments' });
    }
  });

  // Получение лидерборда турнира
  app.get('/api/v2/tournaments/:id/leaderboard', async (req, res) => {
    try {
      const tournamentId = parseInt(req.params.id);
      const participants = await TournamentService.getTournamentLeaderboard(tournamentId);
      
      res.json(participants);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch tournament leaderboard' });
    }
  });
  
  // Создание нового турнира
  app.post('/api/v2/tournaments', async (req, res) => {
    try {
      const { name, description, startDate, endDate, prizePool, entryFee, maxParticipants } = req.body;
      
      if (!name || !description || !startDate || !endDate || prizePool === undefined || entryFee === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      const tournamentId = await TournamentService.createTournament(
        name,
        description,
        new Date(startDate),
        new Date(endDate),
        prizePool,
        entryFee,
        maxParticipants
      );
      
      if (!tournamentId) {
        return res.status(400).json({ error: 'Failed to create tournament' });
      }
      
      // Получаем созданный турнир из базы
      const tournament = await db.query.tournaments.findFirst({
        where: (tournaments, { eq }) => eq(tournaments.id, tournamentId)
      });
      
      res.status(201).json(tournament);
    } catch (error) {
      res.status(400).json({ error: 'Failed to create tournament' });
    }
  });
  
  // Регистрация пользователя в турнире
  app.post('/api/v2/tournaments/:tournamentId/join', async (req, res) => {
    try {
      const tournamentId = parseInt(req.params.tournamentId);
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: 'User ID is required' });
      }
      
      const success = await TournamentService.registerUserForTournament(userId, tournamentId);
      
      if (!success) {
        return res.status(400).json({ error: 'Failed to join tournament' });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to join tournament' });
    }
  });
  
  // Пополнение баланса для участника турнира
  app.post('/api/v2/tournaments/:tournamentId/refill', async (req, res) => {
    try {
      const tournamentId = parseInt(req.params.tournamentId);
      const { userId, amount = 10 } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: 'User ID is required' });
      }
      
      // Проверяем, что пользователь действительно участвует в указанном турнире
      const participant = await db.query.tournamentParticipants.findFirst({
        where: (tp, { and, eq }) => and(
          eq(tp.tournamentId, tournamentId),
          eq(tp.userId, userId)
        )
      });
      
      if (!participant) {
        return res.status(400).json({ error: 'User is not a participant of this tournament' });
      }
      
      // Проверяем, достаточно ли у пользователя средств для пополнения
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, userId),
        columns: {
          real_balance: true
        }
      });
      
      if (!user) {
        return res.status(400).json({ error: 'User not found' });
      }
      
      if (parseFloat(user.real_balance) < amount) {
        return res.status(400).json({ error: 'Insufficient funds' });
      }
      
      // Снимаем сумму с реального баланса
      await db.update(schema.users)
        .set({
          real_balance: sql`${schema.users.real_balance} - ${amount}`,
          demo_balance: sql`${schema.users.demo_balance} + ${amount}` // Увеличиваем демо баланс для турнира
        })
        .where(eq(schema.users.id, userId));
      
      // Создаем резервную копию данных пользователя
      await BackupManager.backupUser(userId);
      
      console.log(`Пользователь ${userId} пополнил турнирный баланс на ${amount}`);
      
      res.json({ success: true, message: `Турнирный баланс пополнен на ${amount}` });
    } catch (error) {
      console.error('Ошибка при пополнении турнирного баланса:', error);
      res.status(500).json({ error: 'Failed to refill tournament balance' });
    }
  });
  
  // Предыдущий эндпоинт уже определен выше
  
  // === CopyTradeService маршруты ===
  
  // Настройка копирования трейдера
  app.post('/api/v2/copy-trading/start', async (req, res) => {
    try {
      const { followerId, followingId, proportionPercent, stopBalance, minTradeAmount, maxTradeAmount } = req.body;
      
      if (!followerId || !followingId || !proportionPercent || !minTradeAmount) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      const copySettingsId = await CopyTradeService.startCopying(
        followerId,
        followingId,
        {
          proportionPercent,
          stopBalance,
          minTradeAmount,
          maxTradeAmount
        }
      );
      
      if (!copySettingsId) {
        return res.status(400).json({ error: 'Failed to start copying' });
      }
      
      // Получаем созданные настройки из базы
      const settings = await db.query.copySettings.findFirst({
        where: (settings, { eq }) => eq(settings.id, copySettingsId)
      });
      
      res.status(201).json(settings);
    } catch (error) {
      res.status(400).json({ error: 'Failed to start copying' });
    }
  });
  
  // Остановка копирования трейдера
  app.post('/api/v2/copy-trading/stop', async (req, res) => {
    try {
      const { followerId, followingId } = req.body;
      
      if (!followerId || !followingId) {
        return res.status(400).json({ error: 'followerId and followingId are required' });
      }
      
      const success = await CopyTradeService.stopCopying(followerId, followingId);
      
      if (!success) {
        return res.status(400).json({ error: 'Failed to stop copying' });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to stop copying' });
    }
  });
  
  // Получение подписок пользователя на копирование
  app.get('/api/v2/copy-trading/users/:userId/subscriptions', async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      
      const subscriptions = await CopyTradeService.getUserCopySubscriptions(userId);
      
      res.json(subscriptions);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch copy subscriptions' });
    }
  });
  
  // Получение подписчиков трейдера
  app.get('/api/v2/copy-trading/traders/:traderId/followers', async (req, res) => {
    try {
      const traderId = parseInt(req.params.traderId);
      
      const followers = await CopyTradeService.getTraderFollowers(traderId);
      
      res.json(followers);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch trader followers' });
    }
  });
  
  // === Дополнительные маршруты для социальной торговли ===
  
  // Подписка на трейдера (алиас для начала копирования) - упрощенная версия
  app.post('/api/v2/social/follow', async (req, res) => {
    try {
      const { followerId, followingId } = req.body;
      
      if (!followerId || !followingId) {
        return res.status(400).json({ error: 'Отсутствуют обязательные поля' });
      }
      
      // Используем стандартные настройки копирования
      const copySettingsId = await CopyTradeService.startCopying(
        followerId,
        followingId,
        {
          proportionPercent: 100, // Копировать 100% суммы сделки
          minTradeAmount: 10,     // Минимальная сумма сделки 10 единиц
          maxTradeAmount: 1000    // Максимальная сумма сделки 1000 единиц
        }
      );
      
      if (!copySettingsId) {
        return res.status(400).json({ error: 'Не удалось подписаться на трейдера' });
      }
      
      // Получаем информацию о трейдере
      const trader = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, followingId),
        columns: {
          id: true,
          public_id: true,
          username: true
        }
      });
      
      res.status(200).json({
        success: true,
        message: `Вы успешно подписались на трейдера ${trader?.username}`,
        followedTrader: {
          id: trader?.public_id,
          internalId: trader?.id,
          username: trader?.username
        }
      });
    } catch (error) {
      console.error("Ошибка при подписке на трейдера:", error);
      res.status(500).json({ error: 'Не удалось подписаться на трейдера' });
    }
  });
  
  // Отписка от трейдера (алиас для остановки копирования) - упрощенная версия
  app.post('/api/v2/social/unfollow', async (req, res) => {
    try {
      const { followerId, followingId } = req.body;
      
      if (!followerId || !followingId) {
        return res.status(400).json({ error: 'Отсутствуют обязательные поля' });
      }
      
      const success = await CopyTradeService.stopCopying(followerId, followingId);
      
      if (!success) {
        return res.status(400).json({ error: 'Не удалось отписаться от трейдера' });
      }
      
      res.json({
        success: true,
        message: 'Вы успешно отписались от трейдера'
      });
    } catch (error) {
      console.error("Ошибка при отписке от трейдера:", error);
      res.status(500).json({ error: 'Не удалось отписаться от трейдера' });
    }
  });
  
  // Проверка, подписан ли пользователь на трейдера
  app.get('/api/v2/social/follow-status', async (req, res) => {
    try {
      const followerId = parseInt(req.query.followerId as string);
      const followingId = parseInt(req.query.followingId as string);
      
      if (!followerId || !followingId) {
        return res.status(400).json({ error: 'Отсутствуют обязательные параметры' });
      }
      
      // Проверяем наличие активной подписки
      const subscription = await db.query.copySettings.findFirst({
        where: (settings, { and, eq }) => and(
          eq(settings.followerId, followerId),
          eq(settings.followingId, followingId),
          eq(settings.isActive, true)
        )
      });
      
      res.json({
        isFollowing: !!subscription,
        subscription: subscription || null
      });
    } catch (error) {
      console.error("Ошибка при проверке статуса подписки:", error);
      res.status(500).json({ error: 'Не удалось проверить статус подписки' });
    }
  });
  
  // Получение списка подписок пользователя для компонента социальной торговли
  app.get('/api/v2/social/user/:userId/following', async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      
      // Получаем подписки из сервиса копирования
      const rawSubscriptions = await CopyTradeService.getUserCopySubscriptions(userId);
      
      // Преобразуем в формат, ожидаемый клиентом
      const subscriptions = rawSubscriptions.map(sub => ({
        id: `sub_${sub.id}`,
        traderId: sub.publicId,
        traderName: sub.username,
        startDate: sub.createdAt,
        settings: {
          proportionPercent: sub.percentage || 100,
          minTradeAmount: sub.fixedAmount || 10,
          maxTradeAmount: sub.maxAmount || null,
          copyAmountType: sub.copyAmountType || 'percentage'
        },
        // Внутренние ID для работы с API
        internalId: sub.id,
        internalTraderId: sub.followingId
      }));
      
      res.json(subscriptions);
    } catch (error) {
      console.error("Ошибка при получении списка подписок:", error);
      res.status(500).json({ error: 'Не удалось получить список подписок' });
    }
  });
  
  // Поиск трейдера по ID для функции поиска
  app.get('/api/v2/social/search/trader/:publicId', async (req, res) => {
    try {
      const publicId = req.params.publicId;
      
      if (!publicId) {
        return res.status(400).json({ error: 'Не указан ID трейдера' });
      }
      
      // Ищем пользователя по публичному ID
      const trader = await db.query.users.findFirst({
        where: (users, { and, eq }) => and(
          eq(users.public_id, publicId),
          eq(users.is_bot, false),
          eq(users.is_system_account, false),
          eq(users.is_test_account, false)
        )
      });
      
      if (!trader) {
        return res.status(404).json({ error: 'Трейдер не найден' });
      }
      
      // Форматируем данные для клиента
      const formattedTrader = {
        id: trader.public_id,
        username: trader.username,
        winRate: trader.total_trades > 0 ? parseFloat((trader.success_trades / trader.total_trades * 100).toFixed(2)) : 0,
        profit: parseFloat(trader.total_profit.toString()),
        followers: 0, // Этот параметр можно заполнить отдельным запросом
        trades: trader.total_trades,
        // Внутренний ID для использования в API
        internalId: trader.id
      };
      
      res.json(formattedTrader);
    } catch (error) {
      console.error("Ошибка при поиске трейдера:", error);
      res.status(500).json({ error: 'Не удалось найти трейдера' });
    }
  });
  
  // === BackupManager маршруты ===
  
  // Выполнение полного резервного копирования (только для администраторов)
  app.post('/api/v2/admin/backup/full', async (req, res) => {
    try {
      const result = await BackupManager.fullBackupSync();
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: 'Failed to perform full backup' });
    }
  });
  
  // Восстановление данных пользователя из резервной копии (только для администраторов)
  app.post('/api/v2/admin/backup/restore-user/:userId', async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      
      const restoredUser = await BackupManager.restoreUser(userId);
      
      if (!restoredUser) {
        return res.status(400).json({ error: 'Failed to restore user' });
      }
      
      res.json(restoredUser);
    } catch (error) {
      res.status(500).json({ error: 'Failed to restore user from backup' });
    }
  });
  
  // API для работы с NOWPayments
  
  // Получение списка доступных криптовалют
  app.get('/api/payments/cryptocurrencies', async (req, res) => {
    try {
      // Запрашиваем список доступных криптовалют из API NOWPayments
      const currencies = await NOWPaymentsService.getAvailableCurrencies();
      
      if (!currencies) {
        return res.status(500).json({ error: 'Не удалось получить список криптовалют' });
      }
      
      res.json(currencies);
    } catch (error) {
      console.error('Ошибка при получении списка криптовалют:', error);
      res.status(500).json({ error: 'Не удалось получить список криптовалют' });
    }
  });
  
  // Получение списка популярных криптовалют с символами
  app.get('/api/payments/popular-cryptocurrencies', (req, res) => {
    try {
      // Получаем список популярных криптовалют из сервиса
      const popularCryptocurrencies = NOWPaymentsService.getPopularCryptocurrencies();
      res.json(popularCryptocurrencies);
    } catch (error) {
      console.error('Ошибка при получении списка популярных криптовалют:', error);
      res.status(500).json({ error: 'Не удалось получить список популярных криптовалют' });
    }
  });
  
  // Получение минимальных сумм для оплаты криптовалютами
  app.get('/api/payments/min-amounts', async (req, res) => {
    try {
      const minAmounts = await NOWPaymentsService.getMinAmounts();
      
      if (!minAmounts) {
        return res.status(500).json({ error: 'Не удалось получить минимальные суммы' });
      }
      
      res.json(minAmounts);
    } catch (error) {
      console.error('Ошибка при получении минимальных сумм:', error);
      res.status(500).json({ error: 'Не удалось получить минимальные суммы' });
    }
  });
  
  // Получение курса обмена между валютами
  app.get('/api/payments/exchange-rate', async (req, res) => {
    try {
      const { from, to } = req.query;
      
      if (!from || !to) {
        return res.status(400).json({ error: 'Параметры from и to обязательны' });
      }
      
      const rate = await NOWPaymentsService.getExchangeRate(from as string, to as string);
      
      if (!rate) {
        return res.status(500).json({ error: 'Не удалось получить курс обмена' });
      }
      
      res.json(rate);
    } catch (error) {
      console.error('Ошибка при получении курса обмена:', error);
      res.status(500).json({ error: 'Не удалось получить курс обмена' });
    }
  });
  
  // Создание платежа
  app.post('/api/payments/create', async (req, res) => {
    try {
      const { userId, amount, currency } = req.body;
      
      if (!userId || !amount) {
        return res.status(400).json({ error: 'Параметры userId и amount обязательны' });
      }
      
      // Если валюта не указана, будет использован Bitcoin по умолчанию
      const payment = await NOWPaymentsService.createPayment(userId, amount, currency);
      
      if (!payment) {
        return res.status(500).json({ error: 'Не удалось создать платеж' });
      }
      
      res.json(payment);
    } catch (error) {
      console.error('Ошибка при создании платежа:', error);
      res.status(500).json({ error: 'Не удалось создать платеж' });
    }
  });
  
  // Проверка статуса платежа
  app.get('/api/payments/status/:paymentId', async (req, res) => {
    try {
      const { paymentId } = req.params;
      
      if (!paymentId) {
        return res.status(400).json({ error: 'ID платежа обязателен' });
      }
      
      const status = await NOWPaymentsService.getPaymentStatus(paymentId);
      
      if (!status) {
        return res.status(500).json({ error: 'Не удалось получить статус платежа' });
      }
      
      res.json({ paymentId, status });
    } catch (error) {
      console.error('Ошибка при получении статуса платежа:', error);
      res.status(500).json({ error: 'Не удалось получить статус платежа' });
    }
  });
  
  // Получение истории платежей пользователя
  app.get('/api/payments/history/:userId', async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      
      if (isNaN(userId)) {
        return res.status(400).json({ success: false, error: 'Некорректный ID пользователя' });
      }
      
      const payments = await NOWPaymentsService.getUserPayments(userId);
      
      // Преобразуем данные транзакций в нужный формат для клиента
      const formattedTransactions = payments.map(payment => ({
        id: payment.id,
        type: 'deposit',
        amount: parseFloat(payment.purchase_amount || '0'),
        status: payment.payment_status === 'finished' ? 'completed' : payment.payment_status,
        date: payment.created_at,
        method: 'crypto',
        methodDetails: payment.pay_currency,
        cryptoAmount: payment.pay_amount,
        cryptoType: payment.pay_currency,
        fee: 0,
        orderId: payment.order_id // Добавляем orderId для возможности просмотра деталей
      }));
      
      res.json({ success: true, transactions: formattedTransactions });
    } catch (error) {
      console.error('Ошибка при получении истории платежей:', error);
      res.status(500).json({ success: false, error: 'Не удалось получить историю платежей' });
    }
  });
  
  // Получение деталей платежа по ID заказа
  app.get('/api/payments/details/:orderId', async (req, res) => {
    try {
      const orderId = req.params.orderId;
      
      if (!orderId || !orderId.startsWith('ORDER-')) {
        return res.status(400).json({ success: false, error: 'Некорректный ID заказа' });
      }
      
      const payment = await NOWPaymentsService.getPaymentDetails(orderId);
      
      if (!payment) {
        return res.status(404).json({ success: false, error: 'Платеж не найден' });
      }
      
      // Преобразуем данные платежа в нужный формат для клиента
      const formattedPayment = {
        id: payment.id,
        type: 'deposit',
        amount: parseFloat(payment.purchase_amount || '0'),
        status: payment.payment_status === 'finished' ? 'completed' : payment.payment_status,
        date: payment.created_at,
        method: 'crypto',
        methodDetails: payment.pay_currency,
        cryptoAmount: payment.pay_amount,
        cryptoType: payment.pay_currency,
        fee: 0,
        orderId: payment.order_id,
        // Дополнительные детали для полного просмотра
        paymentAddress: payment.payment_address,
        paymentId: payment.payment_id,
        purchaseCurrency: payment.purchase_currency,
        network: NOWPaymentsService.getCryptoNetworkInfo(payment.pay_currency),
        confirmations: 0,  // В реальном интеграции это должно быть из API
      };
      
      res.json({ success: true, payment: formattedPayment });
    } catch (error) {
      console.error('Ошибка при получении деталей платежа:', error);
      res.status(500).json({ success: false, error: 'Не удалось получить детали платежа' });
    }
  });
  
  // Обработка вебхука от NOWPayments
  app.post('/api/payments/nowpayments/webhook', async (req, res) => {
    try {
      const payload = req.body;
      const signature = req.headers['x-nowpayments-sig'] as string;
      
      if (!signature) {
        return res.status(400).json({ error: 'Отсутствует подпись запроса' });
      }
      
      const success = await NOWPaymentsService.processWebhook(payload, signature);
      
      if (!success) {
        return res.status(400).json({ error: 'Не удалось обработать вебхук' });
      }
      
      res.status(200).json({ status: 'OK' });
    } catch (error) {
      console.error('Ошибка при обработке вебхука:', error);
      res.status(500).json({ error: 'Не удалось обработать вебхук' });
    }
  });
  
  return httpServer;
}


async function sendAssetUpdates(ws: any) {
  try {
    const assets = await useStorage.getAssets();
    
    
    const updatedAssets = await Promise.all(
      assets.map(async (asset) => {
        const newPrice = getRandomChange(Number(asset.currentPrice));
        return await useStorage.updateAssetPrice(asset.id, newPrice);
      })
    );
    
    
    ws.send(JSON.stringify({
      type: 'assetUpdate',
      data: updatedAssets
    }));
  } catch (error) {
    console.error('Error updating asset prices:', error);
  }
}
