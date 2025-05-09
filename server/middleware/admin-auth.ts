import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../auth-service';

/**
 * Middleware для проверки прав администратора
 * Проверяет наличие токена авторизации и права администратора
 */
export const checkAdminAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Получаем токен из заголовка авторизации
    const authHeader = req.headers.authorization;
    let token = null;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else {
      // Если токен не найден в заголовке, пробуем получить его из куки
      token = req.cookies?.token;
    }
    
    if (!token) {
      console.log('AUTH ERROR: No Bearer token or cookie token found');
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Верифицируем токен
    const decodedToken = AuthService.verifyToken(token);
    
    if (!decodedToken) {
      console.log('AUTH ERROR: Invalid token');
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    // Проверяем ID пользователя (для админских прав)
    if (decodedToken.publicId !== '65310495') {
      console.log(`AUTH ERROR: User ${decodedToken.publicId} is not admin`);
      return res.status(403).json({ error: 'Forbidden - Admin rights required' });
    }
    
    // Если все проверки пройдены, передаем управление следующему middleware
    next();
  } catch (error) {
    console.error('AUTH ERROR:', error);
    return res.status(401).json({ error: 'Unauthorized' });
  }
};
