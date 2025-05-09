import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Loader2, CreditCard, Shield, Landmark, Wallet, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FaCreditCard, FaBitcoin, FaMobileAlt } from 'react-icons/fa';
import { SiWebmoney } from 'react-icons/si';
import { toast } from '@/hooks/use-toast';
import { formatCurrency } from '@/lib/utils';

interface PayeerPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (paymentId: string) => void;
}

type PaymentStep = 'input' | 'processing' | 'redirecting' | 'error';

export function PayeerPaymentModal({ isOpen, onClose, onSuccess }: PayeerPaymentModalProps) {
  const [amount, setAmount] = useState<string>('');
  const [step, setStep] = useState<PaymentStep>('input');
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, string> | null>(null);
  const [formUrl, setFormUrl] = useState<string>('');
  
  // Создаем ID для формы
  const formId = 'payeer-payment-form-' + Math.random().toString(36).substring(2, 9);

  // Сброс состояния при закрытии модального окна
  const handleCloseModal = () => {
    setTimeout(() => {
      setStep('input');
      setError(null);
      setAmount('');
      setFormData(null);
    }, 300);
    onClose();
  };

  // Начать платеж
  const startPayment = async () => {
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      setError('Пожалуйста, введите корректную сумму.');
      return;
    }
    
    setStep('processing');
    setError(null);
    
    try {
      // Получаем ID текущего пользователя из localStorage
      const currentUserId = localStorage.getItem('currentUserId');
      
      if (!currentUserId) {
        setError('Не удалось определить пользователя. Пожалуйста, войдите в систему.');
        setStep('error');
        return;
      }
      
      console.log('Создание платежа Payeer для пользователя:', currentUserId);
      
      // Создание запроса на платеж через Payeer API
      const response = await fetch('/api/payeer/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          userId: parseInt(currentUserId)
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('Получены данные для оплаты Payeer:', data);
        
        // Сохраняем данные формы
        setFormData(data.formData);
        setFormUrl(data.formUrl);
        
        // Переходим на страницу оплаты
        setStep('redirecting');
        
        // Отправка формы после небольшой задержки
        setTimeout(() => {
          const form = document.getElementById(formId) as HTMLFormElement;
          if (form) {
            form.submit();
          } else {
            setError('Не удалось создать форму для перехода к оплате.');
            setStep('error');
          }
        }, 1000);
        
      } else {
        const errorData = await response.json();
        console.error('Ошибка при создании платежа Payeer:', errorData);
        setError(errorData.message || 'Не удалось создать платеж. Пожалуйста, попробуйте позже.');
        setStep('error');
      }
    } catch (err) {
      console.error('Ошибка при создании платежа Payeer:', err);
      setError('Произошла ошибка при подключении к сервису оплаты. Пожалуйста, попробуйте позже.');
      setStep('error');
    }
  };

  // Информация о способах оплаты Payeer
  const paymentOptions = [
    { 
      icon: <FaCreditCard size={18} className="text-[#36DE9A]" />, 
      title: 'Банковские карты', 
      description: 'Visa, Mastercard, МИР и другие' 
    },
    { 
      icon: <FaBitcoin size={18} className="text-[#F7931A]" />, 
      title: 'Криптовалюты', 
      description: 'Bitcoin, Ethereum, USDT, и другие' 
    },
    { 
      icon: <Landmark size={18} className="text-white" />, 
      title: 'Банковские переводы', 
      description: 'Переводы через различные банки' 
    },
    { 
      icon: <SiWebmoney size={18} className="text-[#036CB5]" />, 
      title: 'Электронные кошельки', 
      description: 'WebMoney, QIWI и другие' 
    },
    { 
      icon: <FaMobileAlt size={18} className="text-[#36DE9A]" />, 
      title: 'Мобильные платежи', 
      description: 'Оплата с баланса телефона' 
    },
    { 
      icon: <Globe size={18} className="text-[#6C7275]" />, 
      title: 'Другие методы', 
      description: 'Различные локальные способы оплаты' 
    }
  ];
  
  return (
    <Dialog open={isOpen} onOpenChange={handleCloseModal}>
      <DialogContent className="sm:max-w-md bg-[#1A2023] border-[#252F33] text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Wallet className="text-[#36DE9A] mr-2" size={20} />
            <span>Пополнение через Payeer</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          {step === 'input' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-2 text-gray-400">Сумма пополнения (USD)</label>
                <div className="relative">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-8 pr-4 py-2 bg-[#0D1114] border border-[#252F33] rounded-md focus:outline-none focus:ring-2 focus:ring-[#36DE9A] focus:border-[#36DE9A]"
                    placeholder="Введите сумму"
                    min="1"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-400">$</span>
                  </div>
                </div>
                {error && (
                  <p className="text-[#FF5C5C] text-sm mt-1">{error}</p>
                )}
              </div>
              
              <div className="rounded-md bg-[#252F33] p-4 text-sm">
                <p className="font-medium mb-2">Доступные способы оплаты через Payeer:</p>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  {paymentOptions.map((option, index) => (
                    <div key={index} className="flex items-start">
                      <div className="mt-0.5 mr-2">{option.icon}</div>
                      <div>
                        <p className="text-xs font-medium">{option.title}</p>
                        <p className="text-xs text-gray-400">{option.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="rounded-md bg-[#131819] p-3 text-xs flex items-start">
                <Shield className="text-[#36DE9A] w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                <p className="text-gray-400">
                  Платежи обрабатываются надежным сервисом Payeer с защитой ваших данных.
                  Средства зачисляются на счет сразу после подтверждения оплаты.
                </p>
              </div>
            </div>
          )}
          
          {step === 'processing' && (
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="animate-spin w-10 h-10 text-[#36DE9A] mb-4" />
              <p className="text-center">Подготовка платежа...</p>
              <p className="text-xs text-gray-400 text-center mt-2">
                Пожалуйста, не закрывайте это окно
              </p>
            </div>
          )}
          
          {step === 'redirecting' && (
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="animate-spin w-10 h-10 text-[#36DE9A] mb-4" />
              <p className="text-center">Перенаправление на страницу оплаты...</p>
              <p className="text-xs text-gray-400 text-center mt-2">
                Вы будете перенаправлены на платежную страницу Payeer
              </p>
            </div>
          )}
          
          {step === 'error' && (
            <div className="flex flex-col items-center justify-center py-6">
              <div className="w-12 h-12 rounded-full bg-[#FF5C5C]/10 flex items-center justify-center mb-4">
                <span className="text-[#FF5C5C] text-xl">✕</span>
              </div>
              <p className="text-center font-medium mb-2">Ошибка платежа</p>
              <p className="text-sm text-center text-gray-400 mb-4">{error}</p>
              <Button 
                variant="outline" 
                onClick={() => setStep('input')}
                className="bg-transparent border-[#252F33] text-white hover:bg-[#252F33] hover:text-white"
              >
                Попробовать снова
              </Button>
            </div>
          )}
        </div>
        
        {step === 'input' && (
          <DialogFooter>
            <Button 
              onClick={handleCloseModal}
              variant="outline"
              className="bg-transparent border-[#252F33] text-white hover:bg-[#252F33] hover:text-white"
            >
              Отмена
            </Button>
            <Button 
              onClick={startPayment}
              className="bg-[#36DE9A] text-black hover:bg-[#2FC588]"
              disabled={!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0}
            >
              Продолжить оплату
            </Button>
          </DialogFooter>
        )}
        
        {/* Невидимая форма для отправки на Payeer */}
        {formData && (
          <form id={formId} method="post" action={formUrl} style={{ display: 'none' }}>
            {Object.entries(formData).map(([key, value]) => (
              <input key={key} type="hidden" name={key} value={value} />
            ))}
            <input type="submit" name="m_process" value="send" />
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}