import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'wouter';
import { 
  Wallet, 
  BarChart3,
  X, 
  ArrowRight,
  UserCheck
} from 'lucide-react';
import { useTradeStore } from '@/store/trade-store';
import { formatCurrency } from '@/lib/utils';

interface AccountSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  anchorRef?: React.RefObject<HTMLElement>;
}

export default function AccountSelectorModal({ isOpen, onClose, anchorRef }: AccountSelectorModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [_, setLocation] = useLocation();
  const { currentUser, activeTrades } = useTradeStore();
  
  // Турнирный счет был удален из приложения
  
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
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
  }, [isOpen, onClose]);

  // Обработчик для перехода на реальный счет
  const navigateToRealAccount = () => {
    setLocation('/ru/trade');
    onClose();
  };
  
  // Обработчик для демо-счета удален
  
  // Обработчик для турнирного счета удален

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="w-[90%] max-w-md bg-gradient-to-br from-[#1A2025] to-[#131619] rounded-xl border border-[#252F33] shadow-lg"
            ref={modalRef}
          >
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">Выберите счет</h2>
                <button 
                  onClick={onClose}
                  className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-[#252F33]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="space-y-3">
                {/* Реальный счет */}
                <button 
                  onClick={navigateToRealAccount}
                  className="w-full flex items-center justify-between p-4 bg-[#11151A] hover:bg-[#1A2025] border border-[#252F33] rounded-lg transition-colors group"
                >
                  <div className="flex items-center">
                    <div className="mr-3 w-12 h-12 rounded-lg bg-gradient-to-br from-[#00A3FF]/20 to-[#0D6EFD]/10 flex items-center justify-center">
                      <Wallet className="w-6 h-6 text-[#0D6EFD]" />
                    </div>
                    <div className="text-left">
                      <h3 className="text-white font-medium">Реальный счет</h3>
                      <p className="text-[#9CA3AF] text-sm">{formatCurrency(currentUser?.balance || 0)}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-[#9CA3AF] group-hover:text-white group-hover:translate-x-1 transition-transform" />
                </button>
                
                {/* Демо счет удален */}
                
                {/* Турнирный счет удален */}
                
                {/* Количество активных сделок */}
                {activeTrades && activeTrades.length > 0 && (
                  <div className="mt-4 px-4 py-3 bg-[#1A2025]/50 border border-[#252F33] rounded-lg">
                    <div className="flex items-center text-sm">
                      <UserCheck className="w-4 h-4 text-[#36DE9A] mr-2" />
                      <span className="text-[#9CA3AF]">У вас <span className="text-white font-medium">{activeTrades.length}</span> активных сделок</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}