import { Request, Response, NextFunction } from 'express';

/**
 * Обертка для асинхронных обработчиков, которая обрабатывает возможные ошибки
 * @param fn Асинхронная функция-обработчик
 */
export const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
