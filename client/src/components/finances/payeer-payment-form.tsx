import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface PayeerPaymentFormProps {
  isOpen: boolean;
  onClose: () => void;
}

const PayeerPaymentForm: React.FC<PayeerPaymentFormProps> = ({ isOpen, onClose }) => {
  const [amount, setAmount] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [formData, setFormData] = useState<Record<string, string> | null>(null);
  const [formUrl, setFormUrl] = useState<string>('');
  const { toast } = useToast();
  
  // Создаем ID для формы
  const formId = 'payeer-payment-form-' + Math.random().toString(36).substring(2, 9);

  // Обработчик инициации платежа
  const handleInitiatePayment = async () => {
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      toast({
        title: "Ошибка",
        description: "Пожалуйста, введите корректную сумму",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      
      const response = await apiRequest('POST', '/api/payeer/create', {
        amount: parseFloat(amount)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Не удалось создать платеж');
      }
      
      setFormData(data.formData);
      setFormUrl(data.formUrl);
      
      // Небольшая задержка для гарантии, что форма создана
      setTimeout(() => {
        const form = document.getElementById(formId) as HTMLFormElement;
        if (form) {
          form.submit();
        }
      }, 100);
      
    } catch (error) {
      toast({
        title: "Ошибка",
        description: error instanceof Error ? error.message : 'Произошла ошибка при создании платежа',
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Пополнение счета через Payeer</DialogTitle>
          <DialogDescription>
            Введите сумму пополнения. Вы будете перенаправлены на страницу оплаты Payeer.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="amount" className="text-right">
              Сумма
            </Label>
            <Input
              id="amount"
              type="number"
              min="1"
              step="0.01"
              placeholder="10.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="col-span-3"
              disabled={loading}
            />
          </div>
          
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={onClose} disabled={loading}>
              Отмена
            </Button>
            <Button onClick={handleInitiatePayment} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Продолжить
            </Button>
          </div>
        </div>
        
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
};

export default PayeerPaymentForm;