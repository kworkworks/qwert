import React, { useRef, useState, useEffect } from 'react';
import { X, CheckCircle, Gift, ArrowRight, Copy } from 'lucide-react';
import { useOnClickOutside } from '@/hooks/use-on-click-outside';
import { useLanguage } from '@/hooks/use-language';

interface PromoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PromoModal({ isOpen, onClose }: PromoModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const { t, language } = useLanguage();
  
  // Создаем локальное состояние для анимации
  const [isVisible, setIsVisible] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [appliedCodes, setAppliedCodes] = useState<string[]>([]);
  const [copySuccess, setCopySuccess] = useState('');
  
  // Используем хук для закрытия при клике вне модального окна
  useOnClickOutside(modalRef, (e: MouseEvent | TouchEvent) => {
    e.stopPropagation();
    handleClose();
  });
  
  // Обработка нажатия клавиши Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);
  
  // Обработка изменения видимости
  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [isOpen]);
  
  // Функция для правильного закрытия с анимацией
  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      onClose();
    }, 300); // Время анимации
  };
  
  // Обработка применения промокода
  const handleApplyPromoCode = () => {
    if (promoCode && !appliedCodes.includes(promoCode)) {
      setAppliedCodes([...appliedCodes, promoCode]);
      setPromoCode('');
    }
  };
  
  // Копирование реферальной ссылки
  const copyReferralLink = () => {
    const referralLink = 'https://trade-option.pro/?ref=YOUR_REF_ID';
    navigator.clipboard.writeText(referralLink).then(() => {
      setCopySuccess(language === 'ru' ? 'Ссылка скопирована!' : 'Link copied!');
      setTimeout(() => setCopySuccess(''), 2000);
    });
  };
  
  // Перевод для интерфейса
  const translations = {
    ru: {
      enterPromoCode: 'Введите промокод:',
      activatedCodes: 'Активированные промокоды:',
      availableBonuses: 'Доступные бонусы:',
      welcomeBonus: 'Приветственный бонус',
      welcomeBonusDesc: 'Бонус 100% на первый депозит',
      referralProgram: 'Реферальная программа',
      referralProgramDesc: 'Получите 10% от депозитов рефералов',
      referralLink: 'Реферальная ссылка:',
    },
    en: {
      enterPromoCode: 'Enter promo code:',
      activatedCodes: 'Activated promo codes:',
      availableBonuses: 'Available bonuses:',
      welcomeBonus: 'Welcome Bonus',
      welcomeBonusDesc: '100% bonus on first deposit',
      referralProgram: 'Referral Program',
      referralProgramDesc: 'Get 10% from referral deposits',
      referralLink: 'Referral link:',
    }
  };
  
  const txt = translations[language as 'ru' | 'en'];
  
  // Список доступных бонусов
  const availableBonuses = [
    { 
      id: 'welcome', 
      name: language === 'ru' ? 'Приветственный бонус' : 'Welcome Bonus', 
      description: language === 'ru' ? 'Бонус 100% на первый депозит' : '100% bonus on first deposit', 
      value: '100%' 
    },
    { 
      id: 'referral', 
      name: language === 'ru' ? 'Реферальная программа' : 'Referral Program', 
      description: language === 'ru' ? 'Получите 10% от депозитов рефералов' : 'Get 10% from referral deposits', 
      value: '10%' 
    },
  ];
  
  if (!isOpen) return null;
  
  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={(e) => e.stopPropagation()}
    >
      <div 
        ref={modalRef}
        className={`bg-[#101518] border border-[#172124] rounded-lg shadow-xl w-96 max-h-[80vh] flex flex-col transition-all duration-300 transform ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#172124] p-4">
          <h2 className="text-lg font-semibold text-white flex items-center">
            <Gift size={18} className="mr-2" />
            {t.settings.promo}
          </h2>
          <button 
            onClick={handleClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        
        <div className="overflow-y-auto flex-1">
          {/* Секция ввода промокода */}
          <div className="p-4 border-b border-[#172124]">
            <label className="block text-sm text-gray-400 mb-2">{txt.enterPromoCode}</label>
            <div className="flex">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="TRADE100"
                className="flex-1 px-3 py-2 bg-[#171D1F] text-white rounded-l border border-[#2D3639] focus:outline-none focus:ring-1 focus:ring-[#36DE9A]"
              />
              <button 
                onClick={handleApplyPromoCode}
                className="bg-[#36DE9A] text-black px-4 py-2 rounded-r flex items-center hover:bg-[#2BC78A] transition-colors"
              >
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
          
          {/* Секция активированных промокодов */}
          {appliedCodes.length > 0 && (
            <div className="p-4 border-b border-[#172124]">
              <h3 className="text-sm font-medium text-gray-300 mb-2">{txt.activatedCodes}</h3>
              {appliedCodes.map((code, index) => (
                <div key={index} className="flex items-center bg-[#172124] p-2 rounded mb-2">
                  <CheckCircle size={16} className="text-[#36DE9A] mr-2" />
                  <span className="text-white">{code}</span>
                </div>
              ))}
            </div>
          )}
          
          {/* Секция доступных бонусов */}
          <div className="p-4">
            <h3 className="text-sm font-medium text-gray-300 mb-3">{txt.availableBonuses}</h3>
            {availableBonuses.map(bonus => (
              <div key={bonus.id} className="bg-[#172124] p-3 rounded-md mb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-white font-medium">{bonus.name}</h4>
                    <p className="text-xs text-gray-400 mt-1">{bonus.description}</p>
                  </div>
                  <span className="bg-[#36DE9A] text-black text-sm font-bold px-2 py-1 rounded">{bonus.value}</span>
                </div>
              </div>
            ))}
          </div>
          
          {/* Реферальная программа */}
          <div className="p-4 border-t border-[#172124]">
            <h3 className="text-sm font-medium text-gray-300 mb-2">{txt.referralLink}</h3>
            <div className="flex items-center bg-[#172124] p-2 rounded mb-2">
              <input
                type="text"
                value="https://trade-option.pro/?ref=YOUR_REF_ID"
                readOnly
                className="flex-1 bg-transparent border-none text-gray-400 text-sm focus:outline-none"
              />
              <button
                onClick={copyReferralLink}
                className="ml-2 text-white hover:text-[#36DE9A]"
              >
                <Copy size={16} />
              </button>
            </div>
            {copySuccess && (
              <p className="text-[#36DE9A] text-xs">{copySuccess}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}