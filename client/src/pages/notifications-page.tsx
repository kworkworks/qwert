import { useState } from 'react';
import { Bell, DollarSign, Award, Settings, Check, Trash2, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function NotificationsPage() {
  const { toast } = useToast();
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'success',
      title: 'Успешное пополнение',
      message: 'Ваш счет был пополнен на $500',
      date: new Date(Date.now() - 30 * 60 * 1000),
      read: false,
      icon: DollarSign,
    },
    {
      id: 2,
      type: 'info',
      title: 'Новый турнир',
      message: 'Начался новый турнир "Весенний трейдинг". Призовой фонд $10,000!',
      date: new Date(Date.now() - 12 * 60 * 60 * 1000),
      read: false,
      icon: Award,
    },
    {
      id: 3,
      type: 'warning',
      title: 'Изменение условий',
      message: 'Обратите внимание на изменения в условиях торговли некоторыми активами.',
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      read: true,
      icon: AlertTriangle,
    },
    {
      id: 4,
      type: 'info',
      title: 'Обновление системы',
      message: 'Мы обновили платформу. Ознакомьтесь с новыми функциями!',
      date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      read: true,
      icon: Settings,
    },
  ]);

  const [notificationSettings, setNotificationSettings] = useState({
    email: true,
    push: true,
    trade: true,
    system: true,
    promo: false,
  });

  const handleToggleSetting = (setting: keyof typeof notificationSettings) => {
    setNotificationSettings({
      ...notificationSettings,
      [setting]: !notificationSettings[setting],
    });
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
    toast({
      title: "Уведомления прочитаны",
      description: "Все уведомления отмечены как прочитанные",
      variant: "default",
    });
  };

  const deleteAllNotifications = () => {
    setNotifications([]);
    toast({
      title: "Уведомления удалены",
      description: "Все уведомления были удалены",
      variant: "default",
    });
  };

  const markAsRead = (id: number) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const deleteNotification = (id: number) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  // Форматирование даты уведомления
  const formatNotificationDate = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return 'только что';
    } else if (diffInSeconds < 3600) {
      return `${Math.floor(diffInSeconds / 60)} мин. назад`;
    } else if (diffInSeconds < 86400) {
      return `${Math.floor(diffInSeconds / 3600)} ч. назад`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div className="min-h-screen bg-[#13181A] text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">Уведомления</h1>
          <div className="flex space-x-3">
            <button 
              onClick={markAllAsRead}
              className="flex items-center px-3 py-1.5 bg-[#1F2628] hover:bg-[#2A3136] rounded text-sm"
              disabled={notifications.every(n => n.read)}
            >
              <Check size={16} className="mr-2" />
              Прочитать все
            </button>
            <button 
              onClick={deleteAllNotifications}
              className="flex items-center px-3 py-1.5 bg-[#1F2628] hover:bg-[#2A3136] rounded text-sm"
              disabled={notifications.length === 0}
            >
              <Trash2 size={16} className="mr-2" />
              Удалить все
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Список уведомлений */}
          <div className="lg:col-span-2">
            <div className="bg-[#1A2023] rounded-lg">
              {notifications.length > 0 ? (
                <div className="divide-y divide-[#2A3136]">
                  {notifications.map((notification) => (
                    <div 
                      key={notification.id} 
                      className={`p-4 ${notification.read ? 'opacity-70' : ''}`}
                    >
                      <div className="flex">
                        <div className={`mr-4 p-2 rounded-lg ${
                          notification.type === 'success' ? 'bg-[#36DE9A]/10 text-[#36DE9A]' :
                          notification.type === 'warning' ? 'bg-yellow-600/10 text-yellow-600' :
                          'bg-blue-600/10 text-blue-600'
                        }`}>
                          <notification.icon size={20} />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between mb-1">
                            <h3 className="font-medium">{notification.title}</h3>
                            <span className="text-xs text-gray-400">
                              {formatNotificationDate(notification.date)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-300 mb-2">{notification.message}</p>
                          <div className="flex justify-end space-x-2">
                            {!notification.read && (
                              <button 
                                onClick={() => markAsRead(notification.id)}
                                className="text-xs text-gray-400 hover:text-white"
                              >
                                Отметить как прочитанное
                              </button>
                            )}
                            <button 
                              onClick={() => deleteNotification(notification.id)}
                              className="text-xs text-gray-400 hover:text-white"
                            >
                              Удалить
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <Bell size={48} className="mx-auto mb-3 opacity-50" />
                  <p>У вас нет уведомлений</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Настройки уведомлений */}
          <div>
            <div className="bg-[#1A2023] rounded-lg p-4">
              <h2 className="text-lg font-semibold mb-4">Настройки уведомлений</h2>
              
              <div className="space-y-4">
                <div className="border-b border-[#2A3136] pb-3">
                  <h3 className="text-sm font-medium mb-3">Способы уведомлений</h3>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Email</span>
                    <button 
                      onClick={() => handleToggleSetting('email')}
                      className={`w-10 h-5 rounded-full flex items-center transition-colors ${
                        notificationSettings.email ? 'bg-[#36DE9A]' : 'bg-[#2A3136]'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full bg-white transform transition-transform ${
                        notificationSettings.email ? 'translate-x-5' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Push-уведомления</span>
                    <button 
                      onClick={() => handleToggleSetting('push')}
                      className={`w-10 h-5 rounded-full flex items-center transition-colors ${
                        notificationSettings.push ? 'bg-[#36DE9A]' : 'bg-[#2A3136]'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full bg-white transform transition-transform ${
                        notificationSettings.push ? 'translate-x-5' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium mb-3">Типы уведомлений</h3>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Торговые операции</span>
                    <button 
                      onClick={() => handleToggleSetting('trade')}
                      className={`w-10 h-5 rounded-full flex items-center transition-colors ${
                        notificationSettings.trade ? 'bg-[#36DE9A]' : 'bg-[#2A3136]'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full bg-white transform transition-transform ${
                        notificationSettings.trade ? 'translate-x-5' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Системные</span>
                    <button 
                      onClick={() => handleToggleSetting('system')}
                      className={`w-10 h-5 rounded-full flex items-center transition-colors ${
                        notificationSettings.system ? 'bg-[#36DE9A]' : 'bg-[#2A3136]'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full bg-white transform transition-transform ${
                        notificationSettings.system ? 'translate-x-5' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Акции и предложения</span>
                    <button 
                      onClick={() => handleToggleSetting('promo')}
                      className={`w-10 h-5 rounded-full flex items-center transition-colors ${
                        notificationSettings.promo ? 'bg-[#36DE9A]' : 'bg-[#2A3136]'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full bg-white transform transition-transform ${
                        notificationSettings.promo ? 'translate-x-5' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NotificationsPage;