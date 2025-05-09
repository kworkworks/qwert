import React, { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useAdminStore, AdminPageType } from '@/store/admin-store';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHome from '@/components/admin/pages/AdminHome';
import AdminUsers from '@/components/admin/pages/AdminUsers';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Главная страница административной панели
 */
const AdminPage: React.FC = () => {
  const { isAdmin } = useAuthStore();
  const { activePage, setActivePage } = useAdminStore();
  const [isLoading, setIsLoading] = useState(true);
  
  // Проверяем, является ли пользователь администратором
  useEffect(() => {
    if (!isAdmin()) {
      window.location.href = '/ru';
    } else {
      // Небольшая задержка для анимации загрузки
      setTimeout(() => {
        setIsLoading(false);
      }, 800);
    }
  }, [isAdmin]);
  
  // Если пользователь не админ или страница загружается, показываем анимацию загрузки
  if (!isAdmin() || isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[#0C0F10] text-white"> 
        <div className="w-16 h-16 mb-4 relative">
          <motion.div 
            className="absolute inset-0 rounded-full border-t-2 border-blue-500"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <motion.div 
            className="absolute inset-2 rounded-full border-t-2 border-green-500"
            animate={{ rotate: -360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          />
        </div>
        <motion.h2 
          className="text-xl font-bold text-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          Загрузка административной панели...
        </motion.h2>
      </div>
    );
  }
  
  // Функция для отображения активной страницы
  const renderActivePage = () => {
    switch (activePage) {
      case 'home':
        return <AdminHome />;
      case 'users':
        return <AdminUsers />;
      // В будущем здесь будут добавлены другие страницы
      default:
        return <AdminHome />;
    }
  };
  
  // Анимация для содержимого страницы
  const contentVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0, transition: { duration: 0.4, type: 'spring', stiffness: 100 } },
    exit: { opacity: 0, x: -20, transition: { duration: 0.2 } }
  };

  // Анимация для всей страницы
  const pageVariants = {
    initial: { opacity: 0 },
    animate: { 
      opacity: 1,
      transition: { 
        duration: 0.4, 
        when: "beforeChildren", 
        staggerChildren: 0.1 
      } 
    },
    exit: { opacity: 0, transition: { duration: 0.2 } }
  };

  // Анимация для заголовка
  const headerVariants = {
    initial: { opacity: 0, y: -10 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };
  
  return (
    <motion.div 
      className="flex h-screen bg-[#0C0F10] overflow-hidden"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Боковая панель */}
      <AdminSidebar />
      
      {/* Основной контент */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Заголовок */}
        <motion.header 
          className="h-16 px-6 border-b border-[#172124] flex items-center justify-between bg-[#0C0F10] flex-shrink-0"
          variants={headerVariants}
        >
          <h1 className="text-xl font-bold text-white">Административная панель CryptoFlow</h1>
          <div className="flex items-center gap-3">
            <motion.button 
              className="px-3 py-1.5 rounded-lg bg-blue-600 text-white flex items-center gap-2 hover:bg-blue-700 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Создать
            </motion.button>
            <a href="/ru/trade" className="px-3 py-1.5 rounded-lg bg-gray-700 text-white flex items-center gap-2 hover:bg-gray-600 transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Вернуться
            </a>
          </div>
        </motion.header>
        
        {/* Контент страницы */}
        <AnimatePresence mode="wait">
          <motion.main 
            className="flex-1 p-6 overflow-y-auto"
            key={activePage}
            variants={contentVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {renderActivePage()}
          </motion.main>
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default AdminPage;
