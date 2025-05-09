/**
 * Набор утилитарных функций для работы сервера
 */

/**
 * Генерирует случайный реферальный код
 * @param length Длина кода (по умолчанию 8)
 * @returns Строка с реферальным кодом
 */
export function generateRandomCode(length: number = 8): string {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}

/**
 * Форматирует денежную сумму в строку с валютой
 * @param amount Сумма
 * @param currency Валюта (по умолчанию $)
 * @returns Отформатированная строка
 */
export function formatCurrency(amount: number | string, currency: string = '$'): string {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return `${currency}${numAmount.toFixed(2)}`;
}

/**
 * Вычисляет процент от суммы для реферальной комиссии
 * @param amount Сумма
 * @param percentage Процент
 * @returns Сумма комиссии
 */
export function calculateReferralCommission(amount: number, percentage: number): number {
  return (amount * percentage) / 100;
}

/**
 * Генерирует публичный ID для пользователя
 * @returns Публичный ID
 */
export function generatePublicId(): string {
  const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}

/**
 * Форматирует дату для отображения
 * @param date Дата
 * @returns Отформатированная строка
 */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Генерирует случайное целое число в диапазоне
 * @param min Минимальное значение (включительно)
 * @param max Максимальное значение (включительно)
 * @returns Случайное целое число
 */
export function getRandomInt(min: number, max: number): number {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Форматирует ошибки валидации Zod в удобный для отображения формат
 * @param error Объект ошибки Zod
 * @returns Форматированные ошибки в виде объекта field -> message
 */
export function formatZodError(error: any): Record<string, string> {
  const formattedErrors: Record<string, string> = {};
  
  if (error && error.errors) {
    for (const err of error.errors) {
      if (err.path && err.path.length > 0) {
        const field = err.path.join('.');
        formattedErrors[field] = err.message;
      }
    }
  }
  
  return formattedErrors;
}