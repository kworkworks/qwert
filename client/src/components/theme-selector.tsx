import { useState, useEffect } from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { AppTheme, useSettingsStore } from '@/store/settings-store';

export function ThemeSelector() {
  const { theme, setTheme } = useSettingsStore();
  const [mounted, setMounted] = useState(false);

  // После монтирования компонента устанавливаем флаг mounted в true
  useEffect(() => {
    setMounted(true);
  }, []);

  // Если компонент не смонтирован, рендерим только разметку без текущей темы
  if (!mounted) {
    return null;
  }

  return (
    <div className="flex items-center space-x-2">
      <button
        onClick={() => setTheme('light')}
        className={`p-2 rounded-full ${
          theme === 'light'
            ? 'bg-[#36DE9A] text-black'
            : 'text-gray-400 hover:text-white hover:bg-[#1F2628]'
        }`}
        aria-label="Светлая тема"
      >
        <Sun size={16} />
      </button>
      <button
        onClick={() => setTheme('dark')}
        className={`p-2 rounded-full ${
          theme === 'dark'
            ? 'bg-[#36DE9A] text-black'
            : 'text-gray-400 hover:text-white hover:bg-[#1F2628]'
        }`}
        aria-label="Темная тема"
      >
        <Moon size={16} />
      </button>
      <button
        onClick={() => setTheme('system')}
        className={`p-2 rounded-full ${
          theme === 'system'
            ? 'bg-[#36DE9A] text-black'
            : 'text-gray-400 hover:text-white hover:bg-[#1F2628]'
        }`}
        aria-label="Системная тема"
      >
        <Monitor size={16} />
      </button>
    </div>
  );
}

export default ThemeSelector;