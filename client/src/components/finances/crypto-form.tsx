import React, { useState, useEffect } from 'react';
import { formatCurrency } from '@/lib/utils';
import { Check, Info, Copy, AlertTriangle } from 'lucide-react';
import { FaBitcoin, FaEthereum } from 'react-icons/fa';
import { SiTether, SiLitecoin, SiDogecoin, SiBinance } from 'react-icons/si';

interface CryptoFormProps {
  onValidityChange: (isValid: boolean, data: CryptoData) => void;
  amount: number;
}

export interface CryptoData {
  currency: string;
  address: string;
  amount: number;
  cryptoAmount: number;
}

interface CryptoCurrency {
  id: string;
  name: string;
  symbol: string;
  icon: React.ReactNode;
  rate: number;
  minAmount: number;
  decimals: number;
  addressPattern: RegExp;
  addressLength: { min: number; max: number };
}

export default function CryptoForm({ onValidityChange, amount }: CryptoFormProps) {
  const [selectedCurrency, setSelectedCurrency] = useState('btc');
  const [address, setAddress] = useState('');
  const [addressValid, setAddressValid] = useState(false);
  const [addressError, setAddressError] = useState('');
  const [cryptoAmount, setCryptoAmount] = useState(0);
  
  
  const cryptoCurrencies: CryptoCurrency[] = [
    { 
      id: 'btc', 
      name: 'Bitcoin', 
      symbol: 'BTC', 
      icon: <FaBitcoin size={24} className="text-[#F7931A]" />,
      rate: 65000,
      minAmount: 0.0005,
      decimals: 8,
      addressPattern: /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,62}$/,
      addressLength: { min: 27, max: 62 }
    },
    { 
      id: 'eth', 
      name: 'Ethereum', 
      symbol: 'ETH', 
      icon: <FaEthereum size={24} className="text-[#627EEA]" />,
      rate: 3500,
      minAmount: 0.01,
      decimals: 6,
      addressPattern: /^0x[a-fA-F0-9]{40}$/,
      addressLength: { min: 42, max: 42 }
    },
    { 
      id: 'usdt', 
      name: 'Tether', 
      symbol: 'USDT', 
      icon: <SiTether size={24} className="text-[#26A17B]" />,
      rate: 1,
      minAmount: 10,
      decimals: 2,
      addressPattern: /^T[a-zA-Z0-9]{33}|0x[a-fA-F0-9]{40}$/,
      addressLength: { min: 34, max: 42 }
    },
    { 
      id: 'bnb', 
      name: 'Binance Coin', 
      symbol: 'BNB', 
      icon: <SiBinance size={24} className="text-[#F3BA2F]" />,
      rate: 500,
      minAmount: 0.05,
      decimals: 4,
      addressPattern: /^(bnb1|0x)[a-zA-Z0-9]{30,42}$/,
      addressLength: { min: 34, max: 42 }
    },
    { 
      id: 'ltc', 
      name: 'Litecoin', 
      symbol: 'LTC', 
      icon: <SiLitecoin size={24} className="text-[#345D9D]" />,
      rate: 100,
      minAmount: 0.1,
      decimals: 4,
      addressPattern: /^[LM3][a-km-zA-HJ-NP-Z1-9]{26,33}$/,
      addressLength: { min: 27, max: 34 }
    },
    { 
      id: 'doge', 
      name: 'Dogecoin', 
      symbol: 'DOGE', 
      icon: <SiDogecoin size={24} className="text-[#C2A633]" />,
      rate: 0.1,
      minAmount: 100,
      decimals: 2,
      addressPattern: /^D{1}[5-9A-HJ-NP-U]{1}[1-9A-HJ-NP-Za-km-z]{32}$/,
      addressLength: { min: 34, max: 34 }
    }
  ];

  
  const getSelectedCrypto = () => {
    return cryptoCurrencies.find(c => c.id === selectedCurrency) || cryptoCurrencies[0];
  };
  
  
  useEffect(() => {
    const crypto = getSelectedCrypto();
    const convertedAmount = amount / crypto.rate;
    setCryptoAmount(parseFloat(convertedAmount.toFixed(crypto.decimals)));
    
    checkFormValidity();
  }, [selectedCurrency, amount]);
  
  
  const validateAddress = (value: string) => {
    if (!value) {
      setAddressError('Введите адрес кошелька');
      setAddressValid(false);
      return false;
    }
    
    const crypto = getSelectedCrypto();
    
    
    if (value.length < crypto.addressLength.min || value.length > crypto.addressLength.max) {
      setAddressError(`Адрес ${crypto.symbol} должен содержать от ${crypto.addressLength.min} до ${crypto.addressLength.max} символов`);
      setAddressValid(false);
      return false;
    }
    
    
    if (!crypto.addressPattern.test(value)) {
      setAddressError(`Неверный формат адреса ${crypto.symbol}`);
      setAddressValid(false);
      return false;
    }
    
    setAddressError('');
    setAddressValid(true);
    return true;
  };
  
  
  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.trim();
    setAddress(value);
    validateAddress(value);
    
    checkFormValidity();
  };
  
  
  const handleCurrencyChange = (currency: string) => {
    setSelectedCurrency(currency);
    
    setAddressValid(false);
    setAddressError('');
    setAddress('');
    
    checkFormValidity();
  };
  
  
  const checkFormValidity = () => {
    const isValid = addressValid && amount > 0;
    const crypto = getSelectedCrypto();
    
    
    const isMinAmountMet = cryptoAmount >= crypto.minAmount;
    
    onValidityChange(isValid && isMinAmountMet, {
      currency: selectedCurrency,
      address,
      amount,
      cryptoAmount
    });
  };
  
  const crypto = getSelectedCrypto();
  const minAmountUSD = crypto.minAmount * crypto.rate;
  const isMinAmountMet = amount >= minAmountUSD;
  
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm text-gray-400">Выберите криптовалюту</label>
        <div className="grid grid-cols-3 gap-3">
          {cryptoCurrencies.map(crypto => (
            <button
              key={crypto.id}
              onClick={() => handleCurrencyChange(crypto.id)}
              className={`bg-[#1A2023] hover:bg-[#252F33] rounded-lg p-3 flex flex-col items-center justify-center border transition-all ${
                selectedCurrency === crypto.id 
                  ? 'border-[#36DE9A] border-2' 
                  : 'border-[#252F33] hover:border-[#36DE9A]/30'
              }`}
            >
              <div className="mb-2">{crypto.icon}</div>
              <div className="text-sm font-medium">{crypto.symbol}</div>
              <div className="text-xs text-gray-400">{crypto.name}</div>
            </button>
          ))}
        </div>
      </div>
      
      <div className="bg-[#1A2023] rounded-lg p-4 border border-[#252F33]">
        <h4 className="text-base font-medium mb-3">Информация о выводе</h4>
        
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">Сумма:</span>
            <span>{formatCurrency(amount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Курс:</span>
            <span>1 {crypto.symbol} = {formatCurrency(crypto.rate)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Комиссия сети:</span>
            <span>0.00 {crypto.symbol}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Минимальная сумма:</span>
            <span>{crypto.minAmount} {crypto.symbol} ({formatCurrency(minAmountUSD)})</span>
          </div>
          
          <div className="border-t border-[#252F33] pt-3 mt-3">
            <div className="flex justify-between font-medium">
              <span>К получению:</span>
              <span className={isMinAmountMet ? 'text-[#36DE9A]' : 'text-[#FF5C5C]'}>
                {cryptoAmount} {crypto.symbol}
              </span>
            </div>
          </div>
          
          {!isMinAmountMet && (
            <div className="pt-2">
              <div className="flex items-start text-xs text-[#FF5C5C]">
                <AlertTriangle className="w-3.5 h-3.5 mt-0.5 mr-2 flex-shrink-0" />
                <span>Сумма вывода меньше минимальной ({formatCurrency(minAmountUSD)})</span>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="space-y-2">
        <label className="text-sm text-gray-400">Адрес {crypto.symbol}</label>
        <div className="relative">
          <input 
            type="text" 
            placeholder={`Введите адрес ${crypto.symbol}`}
            value={address}
            onChange={handleAddressChange}
            className={`w-full bg-[#1A2023] border ${
              address && (addressValid 
                ? 'border-[#36DE9A]' 
                : 'border-[#FF5C5C]')
              } rounded-lg px-4 py-3 focus:outline-none`}
          />
          {address && (
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              {addressValid 
                ? <Check className="w-4 h-4 text-[#36DE9A]" /> 
                : <AlertTriangle className="w-4 h-4 text-[#FF5C5C]" />
              }
            </div>
          )}
        </div>
        {addressError && (
          <p className="text-xs text-[#FF5C5C] mt-1">{addressError}</p>
        )}
      </div>
      
      <div className="p-3 bg-[#1A2023] rounded-lg border border-[#252F33]">
        <div className="flex items-start">
          <Info className="w-4 h-4 text-[#FFD166] mr-2 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-gray-400">
            <p>Убедитесь, что адрес соответствует выбранной криптовалюте. Отправка на неверный адрес приведет к потере средств.</p>
            <p className="mt-1">Средства будут отправлены в течение 24 часов после обработки заявки.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
