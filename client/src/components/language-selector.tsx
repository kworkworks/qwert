import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useSettingsStore, supportedLanguages } from '@/store/settings-store';

export function LanguageSelector() {
  const { language, setLanguage } = useSettingsStore();
  const [isOpen, setIsOpen] = useState(false);

  // Найти выбранный язык по коду
  const selectedLanguage = supportedLanguages.find((lang) => lang.code === language) || supportedLanguages[0];

  return (
    <div className="relative">
      <button
        className="flex items-center space-x-2 px-2 py-1 rounded hover:bg-[#1F2628] text-sm"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-white">{selectedLanguage.name}</span>
        <ChevronDown size={16} className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute mt-1 w-48 bg-[#13181A] border border-[#1F2628] rounded-md shadow-lg z-50 max-h-60 overflow-y-auto">
          <div className="p-1">
            <div className="text-xs text-gray-400 px-2 py-1">Доступные языки</div>
            {supportedLanguages
              .filter((lang) => lang.available)
              .map((lang) => (
                <button
                  key={lang.code}
                  className={`w-full text-left px-2 py-1.5 text-sm rounded flex items-center justify-between ${
                    language === lang.code ? 'bg-[#1F2628] text-[#36DE9A]' : 'text-white hover:bg-[#1F2628]'
                  }`}
                  onClick={() => {
                    setLanguage(lang.code);
                    setIsOpen(false);
                  }}
                >
                  {lang.name}
                  {language === lang.code && <Check size={16} className="text-[#36DE9A]" />}
                </button>
              ))}
            
            <div className="mt-2 text-xs text-gray-400 px-2 py-1">Скоро</div>
            {supportedLanguages
              .filter((lang) => !lang.available)
              .map((lang) => (
                <div
                  key={lang.code}
                  className="w-full text-left px-2 py-1.5 text-sm text-gray-500 cursor-not-allowed flex items-center"
                >
                  {lang.name}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default LanguageSelector;