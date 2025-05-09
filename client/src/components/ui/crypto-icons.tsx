import React from 'react';
// Импортируем иконки криптовалют из React Icons
import { 
  SiBitcoin, SiEthereum, SiLitecoin, SiDogecoin, SiRipple,
  SiBinance, SiTether, SiPolygon, SiChainlink, SiSolana
} from 'react-icons/si';

// Создаем объект со всеми иконками криптовалют
export const CryptoIcons: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  // Основные криптовалюты
  btc: SiBitcoin,
  eth: SiEthereum,
  ltc: SiLitecoin,
  doge: SiDogecoin,
  xrp: SiRipple,
  bnb: SiBinance,
  sol: SiSolana,
  trx: SiBitcoin, // Заменяем на другую иконку, так как SiTron недоступен
  matic: SiPolygon,
  link: SiChainlink,
  
  // USDT и USDC
  usdt: SiTether,
  usdtton: SiTether,
  usdttrc20: SiTether,
  usdterc20: SiTether,
  usdtbsc: SiTether,
  usdtsol: SiTether,
  usdtmatic: SiTether,
  usdc: SiTether, // Заменяем на Tether, так как SiUsdcoin недоступен
};

// Цвета для определенных криптовалют
export const CryptoColors: Record<string, string> = {
  btc: '#f7931a',
  eth: '#627EEA',
  ltc: '#345D9D',
  doge: '#C2A633',
  xrp: '#23292F',
  bnb: '#F3BA2F',
  sol: '#00FFA3',
  trx: '#EF0027',
  matic: '#8247E5',
  link: '#2A5ADA',
  usdt: '#26A17B', 
  usdc: '#2775CA',
};

interface CryptoIconProps {
  currency: string;
  size?: number;
  className?: string;
}

// Компонент для отображения иконки криптовалюты с соответствующим цветом
export const CryptoIcon: React.FC<CryptoIconProps> = ({ currency, size = 24, className = '' }) => {
  // Приводим символ валюты к нижнему регистру и отбрасываем сеть (если есть)
  const baseCurrency = currency.toLowerCase().split('_')[0];
  
  // Находим базовую валюту (без указания сети)
  let baseKey = Object.keys(CryptoIcons).find(key => {
    return baseCurrency === key || baseCurrency.includes(key);
  });
  
  // Если точное совпадение не найдено, используем полный ключ
  if (!baseKey && CryptoIcons[baseCurrency]) {
    baseKey = baseCurrency;
  }
  
  // Если все еще не найдено, используем usdt для usdtxxx и btc как запасной вариант
  if (!baseKey) {
    if (baseCurrency.startsWith('usdt')) {
      baseKey = 'usdt';
    } else {
      baseKey = 'btc'; // Запасной вариант
    }
  }
  
  const IconComponent = CryptoIcons[baseKey];
  const color = CryptoColors[baseKey] || '#f7931a'; // Запасной цвет - цвет биткоина
  
  return IconComponent ? (
    <IconComponent 
      style={{ color, width: `${size}px`, height: `${size}px` }} 
      className={className} 
    />
  ) : null;
};

// Компонент для круглой иконки с фоном
export const RoundCryptoIcon: React.FC<CryptoIconProps & { bgClass?: string }> = ({ 
  currency, 
  size = 24, 
  className = '',
  bgClass = 'bg-[#262D30]'
}) => {
  return (
    <div className={`w-${size/2} h-${size/2} ${bgClass} rounded-full flex items-center justify-center ${className}`}>
      <CryptoIcon currency={currency} size={size} />
    </div>
  );
};
