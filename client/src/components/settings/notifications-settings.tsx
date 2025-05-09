import React from 'react';
import { motion } from 'framer-motion';
import { Bell, Mail, Smartphone, Volume2, DollarSign, Gift } from 'lucide-react';
import { useSettingsStore, type NotificationSettings } from '@/store/settings-store';

export default function NotificationsSettings() {
  const { notifications, updateNotifications } = useSettingsStore();
  
  const handleToggle = (key: keyof NotificationSettings) => {
    updateNotifications({ [key]: !notifications[key] });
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
        Настройте уведомления, которые вы хотите получать на платформе. Вы можете включить или выключить отдельные типы уведомлений.
      </p>
      
      {/* Email уведомления */}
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
              <Mail className="text-[#36DE9A]" size={20} />
            </div>
            <div>
              <h3 className="text-white font-medium">Уведомления по Email</h3>
              <p className="text-gray-400 text-sm mt-1">Получать уведомления на ваш email</p>
            </div>
          </div>
          
          <div
            className={`relative h-6 w-12 rounded-full transition-colors duration-300 cursor-pointer ${notifications.email ? 'bg-[#36DE9A]' : 'bg-[#243238]'}`}
            onClick={() => handleToggle('email')}
          >
            <div 
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ${notifications.email ? 'translate-x-6' : ''}`}
            />
          </div>
        </div>
      </motion.div>
      
      {/* Уведомления в браузере */}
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
              <Bell className="text-[#36DE9A]" size={20} />
            </div>
            <div>
              <h3 className="text-white font-medium">Уведомления в браузере</h3>
              <p className="text-gray-400 text-sm mt-1">Показывать пуш-уведомления в браузере</p>
            </div>
          </div>
          
          <div
            className={`relative h-6 w-12 rounded-full transition-colors duration-300 cursor-pointer ${notifications.browser ? 'bg-[#36DE9A]' : 'bg-[#243238]'}`}
            onClick={() => handleToggle('browser')}
          >
            <div 
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ${notifications.browser ? 'translate-x-6' : ''}`}
            />
          </div>
        </div>
      </motion.div>
      
      {/* SMS уведомления */}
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
              <h3 className="text-white font-medium">SMS уведомления</h3>
              <p className="text-gray-400 text-sm mt-1">Получать уведомления по SMS</p>
            </div>
          </div>
          
          <div
            className={`relative h-6 w-12 rounded-full transition-colors duration-300 cursor-pointer ${notifications.sms ? 'bg-[#36DE9A]' : 'bg-[#243238]'}`}
            onClick={() => handleToggle('sms')}
          >
            <div 
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ${notifications.sms ? 'translate-x-6' : ''}`}
            />
          </div>
        </div>
      </motion.div>
      
      {/* Звуковые уведомления */}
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
              <Volume2 className="text-[#36DE9A]" size={20} />
            </div>
            <div>
              <h3 className="text-white font-medium">Звуковые уведомления</h3>
              <p className="text-gray-400 text-sm mt-1">Воспроизводить звуки при важных событиях</p>
            </div>
          </div>
          
          <div
            className={`relative h-6 w-12 rounded-full transition-colors duration-300 cursor-pointer ${notifications.sound ? 'bg-[#36DE9A]' : 'bg-[#243238]'}`}
            onClick={() => handleToggle('sound')}
          >
            <div 
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ${notifications.sound ? 'translate-x-6' : ''}`}
            />
          </div>
        </div>
      </motion.div>
      
      {/* Уведомления о трейдах */}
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
              <DollarSign className="text-[#36DE9A]" size={20} />
            </div>
            <div>
              <h3 className="text-white font-medium">Уведомления о сделках</h3>
              <p className="text-gray-400 text-sm mt-1">Получать уведомления о результатах сделок</p>
            </div>
          </div>
          
          <div
            className={`relative h-6 w-12 rounded-full transition-colors duration-300 cursor-pointer ${notifications.trades ? 'bg-[#36DE9A]' : 'bg-[#243238]'}`}
            onClick={() => handleToggle('trades')}
          >
            <div 
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ${notifications.trades ? 'translate-x-6' : ''}`}
            />
          </div>
        </div>
      </motion.div>
      
      {/* Промо-уведомления */}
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
              <Gift className="text-[#36DE9A]" size={20} />
            </div>
            <div>
              <h3 className="text-white font-medium">Промо-уведомления</h3>
              <p className="text-gray-400 text-sm mt-1">Получать уведомления о бонусах и акциях</p>
            </div>
          </div>
          
          <div
            className={`relative h-6 w-12 rounded-full transition-colors duration-300 cursor-pointer ${notifications.promos ? 'bg-[#36DE9A]' : 'bg-[#243238]'}`}
            onClick={() => handleToggle('promos')}
          >
            <div 
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ${notifications.promos ? 'translate-x-6' : ''}`}
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}