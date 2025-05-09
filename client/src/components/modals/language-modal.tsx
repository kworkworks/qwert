import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supportedLanguages, AppLanguage } from '@/store/settings-store';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface LanguageModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLanguage: AppLanguage;
  changeLanguage: (language: AppLanguage) => void;
}

const LanguageModal: React.FC<LanguageModalProps> = ({
  isOpen,
  onClose,
  currentLanguage,
  changeLanguage,
}) => {
  const [selectedLanguage, setSelectedLanguage] = useState<AppLanguage>(currentLanguage);
  
  const handleSelectLanguage = (language: AppLanguage) => {
    setSelectedLanguage(language);
  };
  
  const handleConfirm = () => {
    changeLanguage(selectedLanguage);
    onClose();
  };
  
  const getLanguageName = (lang: string) => {
    switch (lang) {
      case 'ru': return 'Русский';
      case 'en': return 'English';
      case 'ar': return 'العربية';
      case 'bn': return 'বাংলা';
      case 'el': return 'Ελληνικά';
      case 'es': return 'Español';
      case 'fa': return 'فارسی';
      case 'fil': return 'Filipino';
      case 'fr': return 'Français';
      case 'hi': return 'हिन्दी';
      case 'hr': return 'Hrvatski';
      case 'id': return 'Bahasa Indonesia';
      case 'it': return 'Italiano';
      case 'ja': return '日本語';
      case 'ko': return '한국어';
      case 'ms': return 'Bahasa Melayu';
      case 'pl': return 'Polski';
      case 'ro': return 'Română';
      case 'sr': return 'Српски';
      case 'sw': return 'Kiswahili';
      case 'th': return 'ไทย';
      case 'tr': return 'Türkçe';
      case 'uk': return 'Українська';
      case 'vi': return 'Tiếng Việt';
      case 'zh': return '中文';
      default: return lang;
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-[#101518] border border-[#172124] text-white max-w-md w-[90%] p-0 overflow-hidden">
        <DialogHeader className="bg-[#172124] p-4 border-b border-[#243238]">
          <DialogTitle className="text-white text-lg font-medium">Выбор языка</DialogTitle>
        </DialogHeader>
        
        <div className="p-4">
          <p className="text-gray-400 mb-4">Выберите предпочитаемый язык интерфейса платформы:</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[400px] overflow-y-auto pr-2">
            {supportedLanguages.map((lang) => (
              <motion.div
                key={lang}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSelectLanguage(lang)}
                className={`p-3 rounded-md flex items-center justify-between cursor-pointer transition-colors ${
                  selectedLanguage === lang 
                    ? 'bg-[#36DE9A]/20 border border-[#36DE9A]/50' 
                    : 'bg-[#172124] border border-[#243238] hover:border-[#36DE9A]/30'
                }`}
              >
                <span className="font-medium">{getLanguageName(lang)}</span>
                {selectedLanguage === lang && (
                  <Check className="text-[#36DE9A]" size={18} />
                )}
              </motion.div>
            ))}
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

export default LanguageModal;