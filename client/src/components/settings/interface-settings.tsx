import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  LineChart, Palette, SlidersHorizontal, BarChart2, Zap, 
  Eye, PanelLeft, Maximize, Smartphone 
} from 'lucide-react';
import { useSettingsStore, type InterfaceSettings } from '@/store/settings-store';

export default function InterfaceSettings() {
  const { interface: interfaceSettings, updateInterface } = useSettingsStore();
  
  const handleToggle = (key: keyof InterfaceSettings) => {
    updateInterface({ [key]: !interfaceSettings[key] });
  };

  return (
    <motion.div 
      className="space-y-4"
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: 0.1
          }
        }
      }}
    >
      <p className="text-gray-400 text-sm mb-4">
        Настройте интерфейс платформы под свои предпочтения. Эти настройки помогут вам создать комфортное рабочее пространство.
      </p>
      
      {/* Настройка графика */}
      <motion.div 
        className="bg-[#172124] p-4 rounded-lg border border-[#1D292D]"
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: { 
            opacity: 1, 
            y: 0,
            transition: { type: "spring", stiffness: 100 }
          }
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-3 bg-[#1A2428] rounded-md mr-4">
              <LineChart className="text-[#36DE9A]" size={20} />
            </div>
            <div>
              <h3 className="text-white font-medium">Расширенный график</h3>
              <p className="text-gray-400 text-sm mt-1">Показывать дополнительные индикаторы</p>
            </div>
          </div>
          
          <div
            className={`relative h-6 w-12 rounded-full transition-colors duration-300 cursor-pointer ${interfaceSettings.advancedChart ? 'bg-[#36DE9A]' : 'bg-[#243238]'}`}
            onClick={() => handleToggle('advancedChart')}
          >
            <div 
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ${interfaceSettings.advancedChart ? 'translate-x-6' : ''}`}
            />
          </div>
        </div>
      </motion.div>
      
      {/* Цветовые акценты */}
      <motion.div 
        className="bg-[#172124] p-4 rounded-lg border border-[#1D292D]"
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: { 
            opacity: 1, 
            y: 0,
            transition: { type: "spring", stiffness: 100 }
          }
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-3 bg-[#1A2428] rounded-md mr-4">
              <Palette className="text-[#36DE9A]" size={20} />
            </div>
            <div>
              <h3 className="text-white font-medium">Высокий контраст</h3>
              <p className="text-gray-400 text-sm mt-1">Улучшает видимость элементов</p>
            </div>
          </div>
          
          <div
            className={`relative h-6 w-12 rounded-full transition-colors duration-300 cursor-pointer ${interfaceSettings.highContrast ? 'bg-[#36DE9A]' : 'bg-[#243238]'}`}
            onClick={() => handleToggle('highContrast')}
          >
            <div 
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ${interfaceSettings.highContrast ? 'translate-x-6' : ''}`}
            />
          </div>
        </div>
      </motion.div>
      
      {/* Компактный интерфейс */}
      <motion.div 
        className="bg-[#172124] p-4 rounded-lg border border-[#1D292D]"
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: { 
            opacity: 1, 
            y: 0,
            transition: { type: "spring", stiffness: 100 }
          }
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-3 bg-[#1A2428] rounded-md mr-4">
              <SlidersHorizontal className="text-[#36DE9A]" size={20} />
            </div>
            <div>
              <h3 className="text-white font-medium">Компактный режим</h3>
              <p className="text-gray-400 text-sm mt-1">Уменьшает размеры элементов интерфейса</p>
            </div>
          </div>
          
          <div
            className={`relative h-6 w-12 rounded-full transition-colors duration-300 cursor-pointer ${interfaceSettings.compactMode ? 'bg-[#36DE9A]' : 'bg-[#243238]'}`}
            onClick={() => handleToggle('compactMode')}
          >
            <div 
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ${interfaceSettings.compactMode ? 'translate-x-6' : ''}`}
            />
          </div>
        </div>
      </motion.div>
      
      {/* Свечные графики */}
      <motion.div 
        className="bg-[#172124] p-4 rounded-lg border border-[#1D292D]"
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: { 
            opacity: 1, 
            y: 0,
            transition: { type: "spring", stiffness: 100 }
          }
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-3 bg-[#1A2428] rounded-md mr-4">
              <BarChart2 className="text-[#36DE9A]" size={20} />
            </div>
            <div>
              <h3 className="text-white font-medium">Свечные графики</h3>
              <p className="text-gray-400 text-sm mt-1">Использовать свечные графики вместо линейных</p>
            </div>
          </div>
          
          <div
            className={`relative h-6 w-12 rounded-full transition-colors duration-300 cursor-pointer ${interfaceSettings.candlesticks ? 'bg-[#36DE9A]' : 'bg-[#243238]'}`}
            onClick={() => handleToggle('candlesticks')}
          >
            <div 
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ${interfaceSettings.candlesticks ? 'translate-x-6' : ''}`}
            />
          </div>
        </div>
      </motion.div>
      
      {/* Режим повышенной производительности */}
      <motion.div 
        className="bg-[#172124] p-4 rounded-lg border border-[#1D292D]"
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: { 
            opacity: 1, 
            y: 0,
            transition: { type: "spring", stiffness: 100 }
          }
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-3 bg-[#1A2428] rounded-md mr-4">
              <Zap className="text-[#36DE9A]" size={20} />
            </div>
            <div>
              <h3 className="text-white font-medium">Производительность</h3>
              <p className="text-gray-400 text-sm mt-1">Режим для слабых устройств</p>
            </div>
          </div>
          
          <div
            className={`relative h-6 w-12 rounded-full transition-colors duration-300 cursor-pointer ${interfaceSettings.performanceMode ? 'bg-[#36DE9A]' : 'bg-[#243238]'}`}
            onClick={() => handleToggle('performanceMode')}
          >
            <div 
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ${interfaceSettings.performanceMode ? 'translate-x-6' : ''}`}
            />
          </div>
        </div>
      </motion.div>
      
      {/* Темная тема */}
      <motion.div 
        className="bg-[#172124] p-4 rounded-lg border border-[#1D292D]"
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: { 
            opacity: 1, 
            y: 0,
            transition: { type: "spring", stiffness: 100 }
          }
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-3 bg-[#1A2428] rounded-md mr-4">
              <Eye className="text-[#36DE9A]" size={20} />
            </div>
            <div>
              <h3 className="text-white font-medium">Ночной режим</h3>
              <p className="text-gray-400 text-sm mt-1">Снижает нагрузку на глаза ночью</p>
            </div>
          </div>
          
          <div className="text-sm text-[#36DE9A] bg-[#36DE9A]/10 py-1 px-3 rounded-full">
            Активно
          </div>
        </div>
      </motion.div>
      
      {/* Боковая панель */}
      <motion.div 
        className="bg-[#172124] p-4 rounded-lg border border-[#1D292D]"
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: { 
            opacity: 1, 
            y: 0,
            transition: { type: "spring", stiffness: 100 }
          }
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-3 bg-[#1A2428] rounded-md mr-4">
              <PanelLeft className="text-[#36DE9A]" size={20} />
            </div>
            <div>
              <h3 className="text-white font-medium">Боковая панель</h3>
              <p className="text-gray-400 text-sm mt-1">Показывать панель навигации слева</p>
            </div>
          </div>
          
          <div
            className={`relative h-6 w-12 rounded-full transition-colors duration-300 cursor-pointer ${interfaceSettings.sidebar ? 'bg-[#36DE9A]' : 'bg-[#243238]'}`}
            onClick={() => handleToggle('sidebar')}
          >
            <div 
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ${interfaceSettings.sidebar ? 'translate-x-6' : ''}`}
            />
          </div>
        </div>
      </motion.div>
      
      {/* Полноэкранный режим */}
      <motion.div 
        className="bg-[#172124] p-4 rounded-lg border border-[#1D292D]"
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: { 
            opacity: 1, 
            y: 0,
            transition: { type: "spring", stiffness: 100 }
          }
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-3 bg-[#1A2428] rounded-md mr-4">
              <Maximize className="text-[#36DE9A]" size={20} />
            </div>
            <div>
              <h3 className="text-white font-medium">Автоматический полноэкранный режим</h3>
              <p className="text-gray-400 text-sm mt-1">Переход в полноэкранный режим при открытии</p>
            </div>
          </div>
          
          <div
            className={`relative h-6 w-12 rounded-full transition-colors duration-300 cursor-pointer ${interfaceSettings.fullscreen ? 'bg-[#36DE9A]' : 'bg-[#243238]'}`}
            onClick={() => handleToggle('fullscreen')}
          >
            <div 
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ${interfaceSettings.fullscreen ? 'translate-x-6' : ''}`}
            />
          </div>
        </div>
      </motion.div>
      
      {/* Мобильные оптимизации */}
      <motion.div 
        className="bg-[#172124] p-4 rounded-lg border border-[#1D292D]"
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: { 
            opacity: 1, 
            y: 0,
            transition: { type: "spring", stiffness: 100 }
          }
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-3 bg-[#1A2428] rounded-md mr-4">
              <Smartphone className="text-[#36DE9A]" size={20} />
            </div>
            <div>
              <h3 className="text-white font-medium">Мобильные оптимизации</h3>
              <p className="text-gray-400 text-sm mt-1">Адаптивный интерфейс для мобильных устройств</p>
            </div>
          </div>
          
          <div
            className={`relative h-6 w-12 rounded-full transition-colors duration-300 cursor-pointer ${interfaceSettings.mobileOptimized ? 'bg-[#36DE9A]' : 'bg-[#243238]'}`}
            onClick={() => handleToggle('mobileOptimized')}
          >
            <div 
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ${interfaceSettings.mobileOptimized ? 'translate-x-6' : ''}`}
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}