import React, { useRef, useEffect } from 'react';
import { Shield, Wallet, Trophy, ChevronRight, LockKeyhole } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { useTradeStore } from '@/store/trade-store';
import { useLocation } from 'wouter';

interface BalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  anchorRef?: React.RefObject<HTMLElement>;
}

export default function BalanceModal({ isOpen, onClose, anchorRef }: BalanceModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const { currentUser } = useTradeStore();
  const [_, setLocation] = useLocation();

  // Используем данные из хранилища вместо демонстрационных данных
  const isInTournament = currentUser?.isInTournament || false;
  
  // Проверяем, открыт ли демо-счет
  const hasDemoAccount = currentUser?.demoBalance !== undefined && currentUser?.demoBalance > 0;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        // Проверяем, что клик не был по кнопке-якорю (элементу, к которому привязан модал)
        if (anchorRef?.current && !anchorRef.current.contains(event.target as Node)) {
          onClose();
        }
      }
    }

    function handleEscapeKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscapeKey);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isOpen, onClose, anchorRef]);

  if (!isOpen) return null;

  // Открытие/переключение на демо-счет
  const handleOpenDemoAccount = () => {
    if (hasDemoAccount) {
      // Если счет уже создан, перенаправляем на страницу демо-торговли
      console.log('Перенаправляем на страницу демо-торговли');
      setLocation('/ru/demo-trade');
      onClose();
    } else {
      // Если счета нет, перенаправляем на страницу создания демо-счета
      console.log('Перенаправляем на страницу создания демо-счета');
      setLocation('/demo/new');
      onClose();
    }
  };

  // Открытие страницы сейфа
  const handleOpenSafe = () => {
    console.log('Открываем сейф');
    setLocation('/safe');
    onClose();
  };

  // Переключение на турнирный счет
  const handleSwitchToTournament = () => {
    console.log('Переключаемся на турнирный счет');
    const { switchAccountType } = useTradeStore.getState();
    switchAccountType('tournament');
    onClose();
  };

  // Переключение на реальный счет
  const handleSwitchToReal = () => {
    console.log('Переключаемся на реальный счет');
    const { switchAccountType } = useTradeStore.getState();
    switchAccountType('real');
    onClose();
  };

  // Расчет позиции модального окна относительно якоря
  const calculatePosition = () => {
    if (!anchorRef?.current) return {};
    
    const rect = anchorRef.current.getBoundingClientRect();
    return {
      top: `${rect.bottom + 10}px`,
      right: `${window.innerWidth - rect.right}px`,
    };
  };

  return (
    <div
      ref={modalRef}
      className="fixed z-50 bg-[#0F1214] border border-[#252F33] rounded-xl shadow-lg w-[320px]"
      style={{...calculatePosition()}}
    >
      <div className="p-3 border-b border-[#252F33]">
        <h3 className="text-white text-sm font-medium">Мои счета</h3>
      </div>

      {/* Реальный баланс */}
      <div 
        className="p-3 border-b border-[#252F33] hover:bg-[#172124] transition-colors cursor-pointer"
        onClick={handleSwitchToReal}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-full bg-[#36DE9A]/10 flex items-center justify-center">
              <Wallet className="w-4 h-4 text-[#36DE9A]" />
            </div>
            <div>
              <h4 className="text-white text-sm font-medium">Реальный счет</h4>
              <p className="text-gray-400 text-xs">Основной торговый счет</p>
            </div>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="flex flex-col items-end">
              <span className="text-[#36DE9A] font-semibold">
                {currentUser ? formatCurrency(currentUser.balance) : '$0.00'}
              </span>
              <span className="text-[10px] text-gray-400">
                {currentUser?.currentAccountType === 'real' ? 'Активен' : ''}
              </span>
            </div>
            {currentUser?.currentAccountType === 'real' ? (
              <div className="w-3 h-3 rounded-full bg-[#36DE9A]"></div>
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-500" />
            )}
          </div>
        </div>
      </div>

      {/* Демо баланс */}
      <div 
        className="p-3 border-b border-[#252F33] hover:bg-[#172124] transition-colors cursor-pointer"
        onClick={handleOpenDemoAccount}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-full bg-[#FFD166]/10 flex items-center justify-center">
              <Wallet className="w-4 h-4 text-[#FFD166]" />
            </div>
            <div>
              <h4 className="text-white text-sm font-medium">Демо счет</h4>
              <p className="text-gray-400 text-xs">Тренировочный режим</p>
            </div>
          </div>
          <div className="flex items-center space-x-1.5">
            {hasDemoAccount ? (
              <>
                <div className="flex flex-col items-end">
                  <span className="text-[#FFD166] font-semibold">{currentUser ? formatCurrency(currentUser.demoBalance) : '$0.00'}</span>
                  <span className="text-[10px] text-gray-400">
                    {currentUser?.currentAccountType === 'demo' ? 'Активен' : 'Демо'}
                  </span>
                </div>
                {currentUser?.currentAccountType === 'demo' ? (
                  <div className="w-3 h-3 rounded-full bg-[#FFD166]"></div>
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                )}
              </>
            ) : (
              <button 
                className="bg-[#252F33] hover:bg-[#36363F] text-white text-xs py-1 px-2 rounded flex items-center space-x-1 transition-colors"
              >
                <span>Открыть</span>
                <LockKeyhole className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Мой сейф - без отображения суммы */}
      <div 
        className="p-3 border-b border-[#252F33] hover:bg-[#172124] transition-colors cursor-pointer"
        onClick={handleOpenSafe}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-full bg-[#5D87FF]/10 flex items-center justify-center">
              <Shield className="w-4 h-4 text-[#5D87FF]" />
            </div>
            <div>
              <h4 className="text-white text-sm font-medium">Мой сейф</h4>
              <p className="text-gray-400 text-xs">Надежное хранение средств</p>
            </div>
          </div>
          <div className="flex items-center space-x-1.5">
            <button 
              className="bg-[#252F33] hover:bg-[#36363F] text-white text-xs py-1 px-2 rounded flex items-center space-x-1 transition-colors"
            >
              <span>Открыть</span>
              <LockKeyhole className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Турнирный счет (отображается только если пользователь участвует в турнире) */}
      {isInTournament && (
        <div 
          className="p-3 hover:bg-[#172124] transition-colors cursor-pointer"
          onClick={handleSwitchToTournament}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-full bg-[#FF5C5C]/10 flex items-center justify-center">
                <Trophy className="w-4 h-4 text-[#FF5C5C]" />
              </div>
              <div>
                <h4 className="text-white text-sm font-medium">Турнирный счет</h4>
                <p className="text-gray-400 text-xs">Участие в соревнованиях</p>
              </div>
            </div>
            <div className="flex items-center space-x-1.5">
              <div className="flex flex-col items-end">
                <span className="text-[#FF5C5C] font-semibold">
                  {currentUser?.tournamentBalance ? formatCurrency(currentUser.tournamentBalance) : '$0.00'}
                </span>
                <span className="text-[10px] text-gray-400">
                  {currentUser?.currentAccountType === 'tournament' ? 'Активен' : ''}
                </span>
              </div>
              {currentUser?.currentAccountType === 'tournament' ? (
                <div className="w-3 h-3 rounded-full bg-[#FF5C5C]"></div>
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-500" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}