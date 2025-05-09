import React, { useState, useEffect } from 'react';
import { ArrowRight, Copy, ExternalLink, Coins, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { QRCodeSVG } from 'qrcode.react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface PaymentDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId?: string;
}

interface PaymentDetails {
  id: number;
  user_id: number;
  payment_id: string;
  order_id: string;
  pay_amount: string;
  pay_currency: string;
  purchase_amount: string;
  purchase_currency: string;
  payment_status: string;
  payment_address: string;
  payment_url: string;
  created_at: string;
  updated_at: string;
  currency_icon?: string;
  transaction_url?: string;
  status_text?: string;
  status_color?: string;
  formatted_date?: string;
  human_amount?: string;
}

const PaymentDetailsModal: React.FC<PaymentDetailsModalProps> = ({ 
  isOpen, 
  onClose, 
  orderId 
}) => {
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Загрузка деталей платежа
  useEffect(() => {
    const fetchPaymentDetails = async () => {
      if (!orderId || !isOpen) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`/api/payments/details/${orderId}`);
        
        if (!response.ok) {
          throw new Error('Не удалось получить детали платежа');
        }
        
        const data = await response.json();
        
        if (!data.success || !data.payment) {
          throw new Error(data.error || 'Платеж не найден');
        }
        
        setPaymentDetails(data.payment);
      } catch (err) {
        console.error('Ошибка при загрузке деталей платежа:', err);
        setError(err instanceof Error ? err.message : 'Не удалось загрузить детали платежа');
        toast({
          title: 'Ошибка',
          description: err instanceof Error ? err.message : 'Не удалось загрузить детали платежа',
          variant: 'destructive'
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchPaymentDetails();
  }, [orderId, isOpen]);
  
  // Копирование адреса в буфер обмена
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Скопировано',
      description: 'Адрес скопирован в буфер обмена',
      variant: 'default'
    });
  };
  
  // Статус платежа с цветовой индикацией
  const getStatusDisplay = () => {
    if (!paymentDetails) return null;
    
    let statusText = paymentDetails.status_text || paymentDetails.payment_status;
    let statusColor = paymentDetails.status_color || '#999';
    
    // Если статус успешный
    if (['finished', 'confirmed', 'complete', 'successfully_paid', 'payment_confirmed'].includes(paymentDetails.payment_status.toLowerCase())) {
      statusText = 'Выполнено';
      statusColor = '#36DE9A';
    }
    
    // Если статус в ожидании
    if (['waiting', 'pending', 'confirming', 'partially_paid', 'partially_confirmed'].includes(paymentDetails.payment_status.toLowerCase())) {
      statusText = 'В процессе';
      statusColor = '#F7C94B';
    }
    
    // Если статус с ошибкой
    if (['expired', 'failed', 'cancelled', 'refunded', 'error'].includes(paymentDetails.payment_status.toLowerCase())) {
      statusText = 'Ошибка';
      statusColor = '#FF5C5C';
    }
    
    return (
      <span className="px-2 py-1 rounded" style={{ backgroundColor: `${statusColor}33`, color: statusColor }}>
        {statusText}
      </span>
    );
  };
  
  // Если модальное окно закрыто, не рендерим его
  if (!isOpen) {
    return null;
  }
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70">
      <div className="bg-[#171E23] rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto overflow-x-hidden">
        <div className="p-6">
          {/* Заголовок */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <Coins className="w-6 h-6 text-[#36DE9A] mr-2" />
              <h3 className="text-lg font-semibold">Детали платежа</h3>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
              ✕
            </button>
          </div>
          
          {/* Содержимое */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-10 h-10 text-[#36DE9A] animate-spin mb-4" />
              <p className="text-gray-400">Загрузка деталей платежа...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="w-10 h-10 text-[#FF5C5C] mb-4" />
              <p className="text-[#FF5C5C] font-medium mb-2">Ошибка</p>
              <p className="text-gray-400 text-center">{error}</p>
            </div>
          ) : paymentDetails ? (
            <div className="space-y-4">
              {/* Основная информация */}
              <div className="bg-[#1A2023] rounded-xl border border-[#252F33] p-4">
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>Сумма пополнения:</span>
                  <span className="font-semibold text-white">
                    {paymentDetails.purchase_amount} {paymentDetails.purchase_currency}
                  </span>
                </div>
                
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>К оплате:</span>
                  <span className="font-semibold text-white">
                    {paymentDetails.pay_amount} {paymentDetails.pay_currency}
                  </span>
                </div>
                
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>Статус:</span>
                  <span>{getStatusDisplay()}</span>
                </div>
                
                <div className="flex justify-between text-sm text-gray-400">
                  <span>Дата создания:</span>
                  <span className="font-semibold text-white">
                    {paymentDetails.formatted_date || format(new Date(paymentDetails.created_at), 'dd.MM.yyyy, HH:mm', { locale: ru })}
                  </span>
                </div>
              </div>
              
              {/* QR-код и адрес */}
              <div className="bg-[#1A2023] rounded-xl border border-[#252F33] p-4">
                <h4 className="text-sm font-medium text-gray-400 mb-3">Адрес для оплаты</h4>
                
                <div className="flex justify-center mb-4">
                  <div className="p-3 bg-white rounded-lg">
                    <QRCodeSVG value={paymentDetails.payment_address} size={160} />
                  </div>
                </div>
                
                <div className="bg-[#13181A] rounded-lg p-3">
                  <div className="text-xs text-gray-400 mb-1">Адрес {paymentDetails.pay_currency}:</div>
                  <div className="flex items-center">
                    <div className="flex-1 text-sm break-all mr-2">{paymentDetails.payment_address}</div>
                    <button 
                      onClick={() => copyToClipboard(paymentDetails.payment_address)}
                      className="p-1 rounded hover:bg-[#252F33] transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Дополнительная информация */}
              <div className="bg-[#1A2023] rounded-xl border border-[#252F33] p-4 space-y-3">
                <h4 className="text-sm font-medium text-gray-400">Дополнительная информация</h4>
                
                <div className="text-xs text-gray-400">
                  <span className="block mb-1">ID платежа:</span>
                  <span className="block text-sm text-white">{paymentDetails.payment_id}</span>
                </div>
                
                <div className="text-xs text-gray-400">
                  <span className="block mb-1">ID заказа:</span>
                  <span className="block text-sm text-white">{paymentDetails.order_id}</span>
                </div>
                
                {paymentDetails.transaction_url && (
                  <a 
                    href={paymentDetails.transaction_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center text-sm text-[#36DE9A] hover:text-opacity-80 transition-colors mt-2"
                  >
                    Просмотреть в блокчейне
                    <ExternalLink className="w-4 h-4 ml-1" />
                  </a>
                )}
                
                {paymentDetails.payment_url && (
                  <a 
                    href={paymentDetails.payment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center text-sm text-[#36DE9A] hover:text-opacity-80 transition-colors"
                  >
                    Оплатить через браузер
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </a>
                )}
              </div>
              
              <button
                onClick={onClose}
                className="w-full py-3 px-4 bg-gray-700 text-white font-medium rounded-lg hover:bg-gray-600 transition-colors mt-2"
              >
                Закрыть
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="w-10 h-10 text-[#FF5C5C] mb-4" />
              <p className="text-gray-400 text-center">Нет данных для отображения</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentDetailsModal;
