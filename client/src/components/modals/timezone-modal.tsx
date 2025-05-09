import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supportedTimezones } from '@/store/settings-store';
import { motion } from 'framer-motion';
import { Check, Clock, Search } from 'lucide-react';

interface TimezoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTimezone: string;
  setTimezone: (timezone: string) => void;
}

const TimezoneModal: React.FC<TimezoneModalProps> = ({
  isOpen,
  onClose,
  currentTimezone,
  setTimezone,
}) => {
  const [selectedTimezone, setSelectedTimezone] = useState<string>(currentTimezone);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const handleSelectTimezone = (timezone: string) => {
    setSelectedTimezone(timezone);
  };
  
  const handleConfirm = () => {
    setTimezone(selectedTimezone);
    onClose();
  };
  
  // Фильтрация часовых поясов по запросу
  const filteredTimezones = searchQuery.trim() === '' 
    ? supportedTimezones
    : supportedTimezones.filter(tz => 
        tz.toLowerCase().includes(searchQuery.toLowerCase())
      );
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-[#101518] border border-[#172124] text-white max-w-md w-[90%] p-0 overflow-hidden">
        <DialogHeader className="bg-[#172124] p-4 border-b border-[#243238]">
          <DialogTitle className="text-white text-lg font-medium">Выбор часового пояса</DialogTitle>
        </DialogHeader>
        
        <div className="p-4">
          <p className="text-gray-400 mb-4">Выберите ваш часовой пояс для корректного отображения времени:</p>
          
          {/* Поле поиска */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск часового пояса..."
              className="w-full bg-[#172124] border border-[#243238] rounded-md py-2 pl-10 pr-4 text-white placeholder-gray-400 focus:outline-none focus:border-[#36DE9A]/50 focus:ring-1 focus:ring-[#36DE9A]/30"
            />
          </div>
          
          <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto pr-2">
            {filteredTimezones.map((tz) => (
              <motion.div
                key={tz}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => handleSelectTimezone(tz)}
                className={`p-3 rounded-md flex items-center justify-between cursor-pointer transition-colors ${
                  selectedTimezone === tz 
                    ? 'bg-[#36DE9A]/20 border border-[#36DE9A]/50' 
                    : 'bg-[#172124] border border-[#243238] hover:border-[#36DE9A]/30'
                }`}
              >
                <div className="flex items-center">
                  <Clock className={`mr-2 ${selectedTimezone === tz ? 'text-[#36DE9A]' : 'text-gray-400'}`} size={16} />
                  <span className="font-medium">{tz}</span>
                </div>
                
                {selectedTimezone === tz && (
                  <Check className="text-[#36DE9A]" size={18} />
                )}
              </motion.div>
            ))}
            
            {filteredTimezones.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8 text-gray-400">
                <Clock size={40} className="mb-2 opacity-50" />
                <p>Не найдено часовых поясов по запросу</p>
                <p className="text-sm mt-1">Попробуйте изменить поисковый запрос</p>
              </div>
            )}
          </div>
          
          <div className="mt-6 flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-md bg-[#172124] hover:bg-[#243238] text-white transition-colors"
            >
              Отмена
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 py-2.5 px-4 rounded-md bg-[#36DE9A] hover:bg-[#2DC987] text-black font-medium transition-colors"
            >
              Применить
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TimezoneModal;