import React, { useState, useEffect } from 'react';
import { ArrowRight, ChevronRight, Check, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTradeStore } from '@/store/trade-store';
import { CryptoIcon } from '@/components/ui/crypto-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import CryptoWithdrawal from '@/components/crypto/CryptoWithdrawal';
import { toast } from '@/hooks/use-toast';

interface WithdrawContentProps {
  currentUser: any;
  availableCryptocurrencies: any[];
  getCryptoIcon: (currency: string) => React.ReactNode;
}

const WithdrawContent: React.FC<WithdrawContentProps> = ({ 
  currentUser, 
  availableCryptocurrencies, 
  getCryptoIcon 
}) => {
  const [selectedCurrency, setSelectedCurrency] = useState<any>(null);
  const [step, setStep] = useState<'select' | 'withdrawal' | 'success'>('select');
  
  const queryClient = useQueryClient();
  
  // Получаем список доступных криптовалют
  const { data: cryptocurrencies, isLoading: isLoadingCurrencies } = useQuery<any[]>({
    queryKey: ['/api/payments/popular-cryptocurrencies'],
    enabled: true,
  });
  
  // Обработчик завершения вывода
  const handleWithdrawalComplete = () => {
    setStep('success');
    queryClient.invalidateQueries({ queryKey: ['/api/payments/history'] });
  };
  
  // Обработчик закрытия после успешного вывода
  const handleCloseAfterSuccess = () => {
    setStep('select');
    setSelectedCurrency(null);
  };
  
  // Обработчик выбора криптовалюты
  const handleCurrencySelect = (currency: any) => {
    setSelectedCurrency(currency);
    setStep('withdrawal');
  };
  
  // Возврат к выбору способа вывода
  const handleBackToSelect = () => {
    setStep('select');
    setSelectedCurrency(null);
  };
  
  return (
    <div className="space-y-6 mt-4">
      <div className="bg-[#12191D] border border-[#252F33] rounded-xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Вывод средств</h2>
            <p className="text-sm text-muted-foreground">
              Выведите ваши средства удобным способом
            </p>
            
            {currentUser && (
              <p className="text-sm mt-1 font-medium">
                Доступно: <span className="text-[#36DE9A]">{currentUser.real_balance} USD</span>
              </p>
            )}
          </div>
        </div>
        
        {/* Основное содержимое секции вывода */}
        <div className="container mx-auto">
          {step === 'select' && (
            <div className="space-y-4">
              
              {isLoadingCurrencies ? (
                <div className="flex justify-center p-4">
                  <RefreshCw className="h-6 w-6 animate-spin text-[#36DE9A]" />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-[600px] overflow-y-auto p-1">
                  {(cryptocurrencies || []).map((currency) => (
                    <button
                      key={currency.currency}
                      className={cn(
                        "flex items-center justify-between p-3 rounded-lg transition-all w-full",
                        currency.currency === selectedCurrency?.currency
                          ? "bg-gradient-to-br from-[#0D3624] to-[#0A2A1D] border-2 border-[#36DE9A] shadow-lg shadow-[#36DE9A]/20 scale-[1.02] relative z-10"
                          : "bg-gradient-to-br from-[#13181B] to-[#0D1113] border border-[#252F33] hover:border-[#36DE9A] hover:from-[#1D2328] hover:to-[#181F23] shadow-md hover:scale-[1.01]"
                      )}
                      onClick={() => handleCurrencySelect(currency)}
                    >
                      <div className="flex items-center">
                        <div className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center mr-3 shadow-xl transition-all",
                          currency.currency === selectedCurrency?.currency 
                            ? "bg-gradient-to-br from-[#36DE9A]/20 to-[#36DE9A]/10 border border-[#36DE9A]"
                            : "bg-gradient-to-br from-[#1D2328] to-[#131819] border border-gray-800"
                        )}>
                          <CryptoIcon 
                            currency={currency.currency} 
                            size={24}
                          />
                        </div>
                        <div className="text-left">
                          <div className={cn(
                            "text-sm font-bold drop-shadow-md",
                            currency.currency === selectedCurrency?.currency
                              ? "bg-clip-text text-transparent bg-gradient-to-r from-[#36DE9A] via-emerald-300 to-teal-200"
                              : "text-white"
                          )}>{currency.name}</div>
                        </div>
                      </div>
                      <div className="flex flex-col text-right">
                        <div className={cn(
                          "text-xs font-medium",
                          currency.currency === selectedCurrency?.currency
                            ? "bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-300 drop-shadow-sm"
                            : "text-gray-300"
                        )}>Мин.: ${currency.min_amount}</div>
                        <div className="text-xs text-gray-400/80 italic tracking-wide font-light">{currency.time || '~5 мин.'}</div>
                      </div>
                      {currency.currency === selectedCurrency?.currency && (
                        <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-[#36DE9A] animate-pulse"></div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Шаг отображения формы вывода */}
          {step === 'withdrawal' && selectedCurrency && (
            <div className="space-y-4">
              <Button 
                variant="ghost" 
                className="mb-2 -ml-2" 
                onClick={handleBackToSelect}
              >
                &larr; Назад
              </Button>
              
              <div className="flex items-center space-x-3 bg-[#1A2023] border border-[#252F33] p-3 rounded-lg mb-4">
                <div className="w-14 h-14 bg-[#262D30] rounded-full flex items-center justify-center">
                  <CryptoIcon 
                    currency={selectedCurrency.currency} 
                    size={36}
                  />
                </div>
                <div>
                  <span className="font-medium block text-base">{selectedCurrency.name}</span>
                  <span className="text-xs text-[#36DE9A]/80 block">
                    Минимальная сумма: {selectedCurrency.min_amount} USD
                  </span>
                </div>
              </div>
              
              <CryptoWithdrawal 
                currency={selectedCurrency} 
                onWithdrawalComplete={handleWithdrawalComplete} 
              />
            </div>
          )}
          
          {/* Шаг успешного завершения */}
          {step === 'success' && (
            <div className="flex flex-col items-center py-6 space-y-4">
              <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-2">
                <Check className="h-10 w-10 text-green-600 dark:text-green-500" />
              </div>
              
              <h3 className="text-lg font-semibold text-center">Заявка на вывод успешно создана</h3>
              
              <p className="text-sm text-center text-muted-foreground max-w-xs">
                Ваша заявка на вывод средств принята в обработку. Статус вывода можно отслеживать в истории транзакций.
              </p>
              
              <Button 
                className="mt-4 bg-[#36DE9A] hover:bg-[#2BC385] text-black" 
                onClick={handleCloseAfterSuccess}
              >
                Закрыть
              </Button>
            </div>
          )}
        </div>
        
        <div className="bg-[#1A2023] border border-[#252F33] rounded-lg p-4">
          <div className="flex items-start">
            <div className="flex-shrink-0 w-5 h-5 bg-blue-500/10 rounded-full flex items-center justify-center mt-0.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 8V12" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 16H12.01" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-400">
                Вывод средств обрабатывается в течение до 3 дней в зависимости от выбранного способа. 
                Минимальная сумма вывода зависит от выбранной валюты. Комиссия за вывод составляет 0.5-1% 
                в зависимости от выбранного способа вывода.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WithdrawContent;