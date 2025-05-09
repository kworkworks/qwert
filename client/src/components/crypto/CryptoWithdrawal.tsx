import React, { useState, useEffect } from 'react';
import { AlertTriangle, ArrowRight, Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useAuthStore } from '@/store/auth-store';
import { Label } from '@/components/ui/label';
import { formatCurrency } from '@/lib/utils';
import { CryptoIcon } from '@/components/ui/crypto-icons';

interface CryptoWithdrawalProps {
  currency: {
    currency: string;
    name: string;
    min_amount: number;
    icon?: string;
    time?: string;
  };
  onWithdrawalComplete: () => void;
}

const CryptoWithdrawal: React.FC<CryptoWithdrawalProps> = ({ currency, onWithdrawalComplete }) => {
  const { user } = useAuthStore();
  
  const [amount, setAmount] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [addressValid, setAddressValid] = useState<boolean | null>(null);
  const [addressError, setAddressError] = useState<string>('');
  const [amountError, setAmountError] = useState<string>('');
  const [isAmountValid, setIsAmountValid] = useState<boolean | null>(null);
  
  // Проверка валидности адреса криптовалюты (без строгой проверки)
  const validateAddress = (addr: string): boolean => {
    if (!addr || addr.trim().length < 5) return false;
    
    // Убрана строгая проверка формата адреса по запросу пользователя
    // Проверяем только наличие введенного адреса
    
    setAddressError('');
    return true;
  };
  
  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAddress(value);
    if (value) {
      const isValid = validateAddress(value);
      setAddressValid(isValid);
    } else {
      setAddressValid(null);
    }
  };
  
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^\d.]/g, '');
    if (/^\d*\.?\d{0,2}$/.test(value)) {
      setAmount(value);
      
      // Валидация суммы
      if (value) {
        const numValue = parseFloat(value);
        // Проверка минимальной суммы
        if (numValue < currency.min_amount) {
          setAmountError(`Минимальная сумма для вывода ${currency.min_amount} USD`);
          setIsAmountValid(false);
        } 
        // Проверка баланса
        else if (user?.real_balance !== undefined && numValue > user.real_balance) {
          setAmountError(`Недостаточно средств на балансе. Ваш баланс: ${formatCurrency(user.real_balance)} USD`);
          setIsAmountValid(false);
        } else {
          setAmountError('');
          setIsAmountValid(true);
        }
      } else {
        setAmountError('');
        setIsAmountValid(null);
      }
    }
  };
  
  const handleWithdraw = async () => {
    if (!address || !addressValid) {
      toast({
        title: 'Ошибка',
        description: 'Пожалуйста, введите корректный адрес кошелька',
        variant: 'destructive'
      });
      return;
    }
    
    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: 'Ошибка',
        description: 'Пожалуйста, введите корректную сумму для вывода',
        variant: 'destructive'
      });
      return;
    }
    
    if (parseFloat(amount) < currency.min_amount) {
      toast({
        title: 'Ошибка',
        description: `Минимальная сумма для вывода ${currency.min_amount} USD`,
        variant: 'destructive'
      });
      return;
    }
    
    if (user && user.real_balance !== undefined && parseFloat(amount) > user.real_balance) {
      toast({
        title: 'Недостаточно средств',
        description: `На вашем балансе недостаточно средств для вывода. Доступно: ${formatCurrency(user.real_balance)} USD`,
        variant: 'destructive',
        className: 'bg-gradient-to-r from-[#1E1A1A] to-[#231A1A] border border-[#FF5C5C]/30'
      });
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      // Проверяем наличие всех необходимых данных перед отправкой запроса
      if (!user?.id) {
        toast({
          title: 'Ошибка',
          description: 'Невозможно определить ID пользователя. Пожалуйста, войдите в систему заново.',
          variant: 'destructive'
        });
        setIsSubmitting(false);
        return;
      }

      // Делаем логирование данных, которые отправляем на сервер
      console.log('Отправляем запрос на вывод средств:', {
        userId: user.id,
        amount: parseFloat(amount),
        currency: currency.currency,
        address,
        description: `Вывод ${amount} USD в ${currency.name}`
      });

      const response = await apiRequest('POST', '/api/payments/withdraw', {
        userId: user.id,
        amount: parseFloat(amount),
        currency: currency.currency,
        address,
        description: `Вывод ${amount} USD в ${currency.name}`
      });
      
      const responseData = await response.json();
      
      if (response.ok && responseData.success) {
        toast({
          title: 'Запрос на вывод создан',
          description: 'Ваш запрос на вывод средств успешно создан и находится в обработке',
          variant: 'default',
          className: 'bg-gradient-to-r from-[#172227] to-[#1A2023] border border-[#36DE9A]/30'
        });
        
        setAmount('');
        setAddress('');
        setAddressValid(null);
        onWithdrawalComplete();
      } else {
        const errorMessage = responseData && responseData.error ? responseData.error : 'Недостаточно средств для вывода';
        let errorTitle = 'Ошибка';
        
        // Проверяем, если это ошибка недостатка средств
        if (errorMessage.includes('Недостаточно средств')) {
          errorTitle = 'Недостаточно средств';
        }
        
        toast({
          title: errorTitle,
          description: errorMessage,
          variant: 'destructive',
          className: 'bg-gradient-to-r from-[#1E1A1A] to-[#231A1A] border border-[#FF5C5C]/30 whitespace-normal max-w-md',
          duration: 6000 // Увеличиваем время отображения уведомления до 6 секунд
        });
      }
    } catch (error) {
      console.error('Ошибка при создании запроса на вывод:', error);
      
      // Используем сообщение об ошибке из объекта ошибки, если оно доступно
      let errorMessage = 'Недостаточно средств для вывода';
      if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast({
        title: 'Недостаточно средств',
        description: errorMessage,
        variant: 'destructive',
        className: 'bg-gradient-to-r from-[#1E1A1A] to-[#231A1A] border border-[#FF5C5C]/30 whitespace-normal max-w-md',
        duration: 6000 // Увеличиваем время отображения уведомления до 6 секунд
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-[#1A2023] to-[#171E21] rounded-lg p-4 border border-[#252F33] shadow-md">
        <div className="text-sm text-gray-300 mb-3 flex items-center">
          <span className="text-[#36DE9A] mr-2">ℹ</span>
          Информация о выводе {currency.name}
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#171E21]/80 p-3 rounded-lg border border-[#252F33] text-center shadow-inner">
            <div className="text-xs text-gray-400 mb-1">Минимальная сумма</div>
            <div className="text-sm font-medium text-[#36DE9A]">{currency.min_amount} USD</div>
          </div>
          
          <div className="bg-[#171E21]/80 p-3 rounded-lg border border-[#252F33] text-center shadow-inner">
            <div className="text-xs text-gray-400 mb-1">Ожидаемое время</div>
            <div className="text-sm font-medium text-white">{currency.time || "1-24 часа"}</div>
          </div>
        </div>
      </div>
      
      <div className="space-y-4">
        <div>
          <Label htmlFor="withdrawal-amount" className="text-sm text-gray-300 mb-1.5 flex items-center">
            <span className="mr-1.5">Сумма вывода (USD)</span>
            {user?.real_balance !== undefined && (
              <span className="text-xs text-[#36DE9A]/70 font-medium ml-auto">
                Доступно: {formatCurrency(user.real_balance)}
              </span>
            )}
          </Label>
          <div className="relative">
            <Input
              id="withdrawal-amount"
              type="text"
              placeholder="0.00"
              value={amount}
              onChange={handleAmountChange}
              className={`w-full bg-[#1A2023] border focus:ring-1 transition-all duration-200 rounded-lg px-4 py-3 focus:outline-none ${amount ? (isAmountValid ? 'border-[#36DE9A]/70 focus:ring-[#36DE9A]/30 shadow-[0_0_0_1px_rgba(54,222,154,0.1)]' : 'border-[#FF5C5C]/70 focus:ring-[#FF5C5C]/30 shadow-[0_0_0_1px_rgba(255,92,92,0.1)]') : 'border-[#252F33]'}`}
            />
            {amount && (
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                {isAmountValid 
                  ? <Check className="w-4 h-4 text-[#36DE9A]" /> 
                  : <AlertTriangle className="w-4 h-4 text-[#FF5C5C]" />
                }
              </div>
            )}
          </div>
          {amountError && (
            <div className="mt-1.5 text-xs text-[#FF5C5C] p-2 rounded-md bg-[#FF5C5C]/10 border border-[#FF5C5C]/20">
              <div className="flex items-start">
                <AlertTriangle className="w-3 h-3 text-[#FF5C5C] mr-1.5 mt-0.5 flex-shrink-0" />
                <span>{amountError}</span>
              </div>
            </div>
          )}
        </div>
        
        <div>
          <Label htmlFor="wallet-address" className="text-sm text-gray-300 mb-1.5 flex items-center">
            <div className="flex items-center">
              <span className="mr-1.5">Адрес кошелька</span> 
              <CryptoIcon 
                currency={currency.currency.split('_')[0]} 
                size={22} 
                className="inline-block mr-1.5" 
              />
              <span className="text-white font-medium">{currency.currency.split('_')[0]}</span>
            </div>
          </Label>
          <div className="relative">
            <Input
              id="wallet-address"
              type="text"
              placeholder={`Введите адрес кошелька ${currency.currency.split('_')[0]}`}
              value={address}
              onChange={handleAddressChange}
              className={`w-full bg-[#1A2023] border focus:ring-1 transition-all duration-200 rounded-lg px-4 py-3 focus:outline-none ${address && (addressValid ? 'border-[#36DE9A]/70 focus:ring-[#36DE9A]/30 shadow-[0_0_0_1px_rgba(54,222,154,0.1)]' : 'border-[#FF5C5C]/70 focus:ring-[#FF5C5C]/30 shadow-[0_0_0_1px_rgba(255,92,92,0.1)]')}`}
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
            <div className="mt-1.5 text-xs text-[#FF5C5C] p-2 rounded-md bg-[#FF5C5C]/10 border border-[#FF5C5C]/20">
              <div className="flex items-start">
                <AlertTriangle className="w-3 h-3 text-[#FF5C5C] mr-1.5 mt-0.5 flex-shrink-0" />
                <span>{addressError}</span>
              </div>
            </div>
          )}
          {currency.currency.toLowerCase().includes('_') && (
            <div className="mt-2 p-3 bg-gradient-to-r from-[#171E21] to-[#1A2023] rounded-lg border border-[#FFD166]/30 shadow-md">
              <div className="flex items-start">
                <AlertTriangle className="w-5 h-5 text-[#FFD166] mr-2 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h4 className="text-xs font-semibold text-[#FFD166] mb-1">Важно! Сеть для вывода</h4>
                  <span className="text-xs text-gray-300">
                    Обязательно используйте только сеть <span className="font-semibold text-white bg-[#252F33] px-1.5 py-0.5 rounded inline-block my-0.5">{currency.currency.split('_')[1]}</span> для вывода.
                    <span className="block mt-1">Использование неправильной сети может привести к потере средств.</span>
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <Button 
        onClick={handleWithdraw} 
        disabled={isSubmitting || !amount || !address || !addressValid || !isAmountValid}
        className="bg-gradient-to-r from-[#36DE9A] to-[#2BC385] hover:from-[#2BC385] hover:to-[#36DE9A] text-black font-medium px-6 py-3 w-full relative overflow-hidden group rounded-lg shadow-md transition-all duration-300"
      >
        <span className="absolute inset-0 w-full h-full transition-all duration-300 ease-out transform translate-x-full bg-white opacity-30 group-hover:translate-x-0"></span>
        <span className="relative flex items-center justify-center">
          {isSubmitting ? (
            <>
              <span className="mr-2 font-medium">Обработка запроса</span>
              <div className="animate-spin h-5 w-5 border-2 border-black border-t-transparent rounded-full"></div>
            </>
          ) : (
            <>
              <span className="mr-2 font-medium">Вывести средства</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </span>
      </Button>
    </div>
  );
};

export default CryptoWithdrawal;