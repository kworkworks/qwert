import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTradeStore } from '@/store/trade-store';
import { Icons } from '@/components/ui/icons';
import { Check } from 'lucide-react';
import { CryptoIcon } from '@/components/ui/crypto-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { toast } from '@/hooks/use-toast';
import CryptoWithdrawal from '../crypto/CryptoWithdrawal';

interface WithdrawalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const WithdrawalModal: React.FC<WithdrawalModalProps> = ({ open, onOpenChange }) => {
  const { currentUser } = useTradeStore();
  const [selectedTab, setSelectedTab] = useState('crypto');
  const [selectedCurrency, setSelectedCurrency] = useState<any>(null);
  const [step, setStep] = useState<'select' | 'withdrawal' | 'success'>('select');
  
  const queryClient = useQueryClient();
  
  // Получаем список доступных криптовалют
  const { data: cryptocurrencies, isLoading: isLoadingCurrencies } = useQuery<any[]>({
    queryKey: ['/api/payments/popular-cryptocurrencies'],
    enabled: open && selectedTab === 'crypto',
  });
  
  // Сброс состояния при закрытии модального окна
  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setStep('select');
        setSelectedCurrency(null);
      }, 300);
    }
  }, [open]);
  
  // Обработчик завершения вывода
  const handleWithdrawalComplete = () => {
    setStep('success');
    queryClient.invalidateQueries({ queryKey: ['/api/payments/history'] });
  };
  
  // Обработчик закрытия модального окна после успешного вывода
  const handleCloseAfterSuccess = () => {
    onOpenChange(false);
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
  
  // Отображение содержимого в зависимости от текущего шага
  const renderContent = () => {
    // Шаг 1: Выбор способа вывода и валюты
    if (step === 'select') {
      return (
        <>
          <Tabs defaultValue={selectedTab} onValueChange={setSelectedTab} className="w-full">
            <TabsList className="w-full mb-4">
              <TabsTrigger value="crypto" className="w-full">
                Криптовалюта
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="crypto" className="space-y-4">
              {isLoadingCurrencies ? (
                <div className="flex justify-center p-4">
                  <Icons.spinner className="h-6 w-6 animate-spin" />
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto mb-6">
                  {(cryptocurrencies || []).map((currency: any) => (
                    <div 
                      key={currency.currency}
                      className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${
                        currency.currency === selectedCurrency?.currency
                          ? "bg-[#0D3624] border border-[#36DE9A]"
                          : "bg-[#1A2023] border border-[#252F33] hover:border-gray-400"
                      }`}
                      onClick={() => handleCurrencySelect(currency)}
                    >
                      <div className="w-10 h-10 rounded-full bg-[#252F33] flex items-center justify-center mr-3">
                        <CryptoIcon 
                          currency={currency.currency} 
                          size={24}
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{currency.name}</span>
                          {currency.currency === selectedCurrency?.currency && (
                            <Check className="w-5 h-5 text-[#36DE9A]" />
                          )}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Мин. сумма: {currency.min_amount} USD</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </>
      );
    }
    
    // Шаг 2: Форма вывода для выбранной валюты
    if (step === 'withdrawal' && selectedCurrency) {
      return (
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
      );
    }
    
    // Шаг 3: Успешное завершение вывода
    if (step === 'success') {
      return (
        <div className="flex flex-col items-center py-6 space-y-4">
          <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-2">
            <Icons.check className="h-10 w-10 text-green-600 dark:text-green-500" />
          </div>
          
          <h3 className="text-lg font-semibold text-center">Заявка на вывод успешно создана</h3>
          
          <p className="text-sm text-center text-muted-foreground max-w-xs">
            Ваша заявка на вывод средств принята в обработку. Статус вывода можно отслеживать в истории транзакций.
          </p>
          
          <Button 
            className="mt-4" 
            onClick={handleCloseAfterSuccess}
          >
            Закрыть
          </Button>
        </div>
      );
    }
    
    return null;
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Вывод средств</DialogTitle>
          <DialogDescription>
            {currentUser ? (
              `Доступно: ${currentUser.real_balance} USD`
            ) : (
              'Войдите, чтобы увидеть доступные средства'
            )}
          </DialogDescription>
        </DialogHeader>
        
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
};

export default WithdrawalModal;