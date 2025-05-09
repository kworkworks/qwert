import jwt from 'jsonwebtoken';
import { db } from './db';
import * as schema from '@shared/schema';
import { eq } from 'drizzle-orm';
import { UserService } from './user-service';

// Секрет для подписи JWT токенов
const JWT_SECRET = process.env.JWT_SECRET || 'protradeoption-secure-secret-key';
// Время жизни токена - 24 часа
const TOKEN_EXPIRY = '24h';
// Время жизни refresh токена - 30 дней
const REFRESH_TOKEN_EXPIRY = '30d';

/**
 * Сервис аутентификации и управления сессиями пользователей
 */
export class AuthService {
  /**
   * Генерирует JWT токен для пользователя
   * @param userId ID пользователя
   * @param publicId Публичный ID пользователя
   * @returns JWT токен
   */
  static generateToken(userId: number, publicId: string): string {
    return jwt.sign(
      { 
        userId, 
        publicId,
        type: 'access' 
      },
      JWT_SECRET,
      { expiresIn: TOKEN_EXPIRY }
    );
  }

  /**
   * Генерирует refresh токен для пользователя
   * @param userId ID пользователя
   * @param publicId Публичный ID пользователя
   * @returns Refresh токен
   */
  static generateRefreshToken(userId: number, publicId: string): string {
    return jwt.sign(
      { 
        userId, 
        publicId,
        type: 'refresh'
      },
      JWT_SECRET,
      { expiresIn: REFRESH_TOKEN_EXPIRY }
    );
  }

  /**
   * Верифицирует JWT токен
   * @param token JWT токен
   * @returns Полезная нагрузка токена или null в случае ошибки
   */
  static verifyToken(token: string): { userId: number; publicId: string; type: string } | null {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; publicId: string; type: string };
      return decoded;
    } catch (error) {
      console.error("Ошибка верификации токена:", error);
      return null;
    }
  }

  /**
   * Аутентифицирует пользователя по имени пользователя/email и паролю
   * @param usernameOrEmail Имя пользователя или email
   * @param password Пароль
   * @returns Токены доступа и обновления, а также информация о пользователе
   */
  static async login(usernameOrEmail: string, password: string): Promise<{
    accessToken: string;
    refreshToken: string;
    user: {
      id: number;
      publicId: string;
      username: string;
      email: string;
      realBalance: number;
      demoBalance: number;
      safeBalance: number;
      tournamentBalance: number | null;
      currentAccountType: string;
      isInTournament: boolean;
    } | null;
  } | null> {
    try {
      // Аутентифицируем пользователя
      const userData = await UserService.authenticateUser(usernameOrEmail, password);
      
      if (!userData) {
        return null;
      }
      
      // Получаем дополнительные данные о пользователе
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, userData.id),
        columns: {
          id: true,
          publicId: true,
          username: true,
          email: true,
          realBalance: true,
          demoBalance: true,
          safeBalance: true,
          tournamentBalance: true,
          activeTournamentId: true
        }
      });
      
      if (!user) {
        return null;
      }
      
      // Определяем текущий тип аккаунта и статус участия в турнире
      const currentAccountType = user.activeTournamentId ? 'tournament' : 'real';
      const isInTournament = !!user.activeTournamentId;
      
      // Генерируем токены
      const accessToken = this.generateToken(user.id, user.publicId);
      const refreshToken = this.generateRefreshToken(user.id, user.publicId);
      
      // Возвращаем результат
      return {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          publicId: user.publicId,
          username: user.username,
          email: user.email,
          realBalance: parseFloat(user.realBalance?.toString() || '0'),
          demoBalance: parseFloat(user.demoBalance?.toString() || '10000'),
          safeBalance: parseFloat(user.safeBalance?.toString() || '0'),
          tournamentBalance: user.tournamentBalance ? parseFloat(user.tournamentBalance.toString()) : null,
          currentAccountType,
          isInTournament
        }
      };
    } catch (error) {
      console.error("Ошибка при авторизации:", error);
      return null;
    }
  }

  /**
   * Обновляет токен доступа с помощью refresh токена
   * @param refreshToken Refresh токен
   * @returns Новые токены и информация о пользователе
   */
  static async refreshToken(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken: string;
    user: {
      id: number;
      publicId: string;
      username: string;
    } | null;
  } | null> {
    try {
      // Проверяем refresh токен
      const decoded = this.verifyToken(refreshToken);
      
      if (!decoded || decoded.type !== 'refresh') {
        return null;
      }
      
      // Проверяем существование пользователя
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, decoded.userId),
        columns: {
          id: true,
          publicId: true,
          username: true
        }
      });
      
      if (!user) {
        return null;
      }
      
      // Генерируем новые токены
      const newAccessToken = this.generateToken(user.id, user.publicId);
      const newRefreshToken = this.generateRefreshToken(user.id, user.publicId);
      
      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        user
      };
    } catch (error) {
      console.error("Ошибка при обновлении токена:", error);
      return null;
    }
  }

  /**
   * Создает middleware для проверки JWT токена
   * @returns Express middleware функция
   */
  static createAuthMiddleware() {
    return (req: any, res: any, next: any) => {
      try {
        // Проверяем режим отладки
        const isDebugMode = req.query && req.query.adminDebug === 'true';
        if (isDebugMode) {
          console.log('ОТЛАДКА: Включен режим отладки для запроса (auth-service.ts)');
          req.user = {
            id: 3,
            publicId: '36059226'
          };
          return next();
        }
        
        // Получаем токен из заголовка Authorization
        const authHeader = req.headers.authorization;
        console.log('AUTH HEADER:', authHeader);
        
        // Пробуем получить токен из cookies как запасной вариант
        const cookieToken = req.cookies?.accessToken;
        console.log('COOKIE TOKEN:', cookieToken);
        
        // Добавляем поддержку запросов без авторизации для тестовых пользователей
        // ТОЛЬКО ДЛЯ ОТЛАДКИ - ЭТО ВРЕМЕННОЕ РЕШЕНИЕ
        if (req.headers['x-debug-user-id'] === '3') {
          console.log('АДМИНИСТРАТОР: отладочная авторизация через заголовок, ID = 3, PublicID = 36059226');
          req.user = {
            id: 3,
            publicId: '36059226'
          };
          return next();
        }
        
        // Стандартная авторизация по Bearer токену
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          // Проверяем cookie как запасной вариант
          if (!cookieToken) {
            console.log('AUTH ERROR: No Bearer token or cookie token found');
            return res.status(401).json({ error: 'Unauthorized' });
          }
          
          // Используем cookie token
          const decoded = this.verifyToken(cookieToken);
          if (!decoded) {
            console.log('AUTH ERROR: Invalid cookie token');
            return res.status(401).json({ error: 'Invalid token' });
          }
          
          req.user = {
            id: decoded.userId,
            publicId: decoded.publicId
          };
          
          console.log('AUTH SUCCESS (cookie): User', req.user.id, 'PublicID', req.user.publicId);
          return next();
        }
        
        const token = authHeader.split(' ')[1];
        console.log('TOKEN:', token ? token.substring(0, 15) + '...' : 'null');
        
        // Верифицируем токен
        const decoded = this.verifyToken(token);
        console.log('DECODED TOKEN:', decoded);
        
        if (!decoded || decoded.type !== 'access') {
          console.log('AUTH ERROR: Invalid token or wrong token type');
          return res.status(401).json({ error: 'Invalid token' });
        }
        
        // Добавляем информацию о пользователе в объект запроса
        req.user = {
          id: decoded.userId,
          publicId: decoded.publicId
        };
        
        console.log('AUTH SUCCESS (bearer): User', req.user.id, 'PublicID', req.user.publicId);
        next();
      } catch (error) {
        console.error("Ошибка в middleware аутентификации:", error);
        return res.status(401).json({ error: 'Unauthorized' });
      }
    };
  }
}