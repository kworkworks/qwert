import React, { useEffect } from 'react';
import { useAdminStore } from '@/store/admin-store';
import { useAuthStore } from '@/store/auth-store';
import { motion, AnimatePresence } from 'framer-motion';
import AdminSidebar from './AdminSidebar';
import AdminHome from './pages/AdminHome';
import AdminUsers from './pages/AdminUsers';

const AdminPanel: React.FC = () => {
  const { isAdminPanelOpen, closeAdminPanel, activePage } = useAdminStore();
  const { isAdmin } = useAuthStore();
  
  // Если пользователь не админ, не показываем панель
  if (!isAdmin()) {
    return null;
  }
  
  // Анимация для панели
  const panelVariants = {
    hidden: { opacity: 0, y: -50 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 30
      }
    },
    exit: { 
      opacity: 0, 
      y: -50,
      transition: {
        duration: 0.2
      }
    }
  };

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
    animate: { opacity: 1, x: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, x: -20, transition: { duration: 0.2 } }
  };
  
  return (
    <AnimatePresence>
      {isAdminPanelOpen && (
        <motion.div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div 
            className="relative w-11/12 max-w-7xl h-5/6 bg-gradient-to-b from-[#0C0F10] to-[#131517] rounded-lg overflow-hidden shadow-2xl"
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Заголовок панели */}
            <div className="flex items-center justify-between px-6 py-4 bg-[#0D1012] border-b border-[#172124]">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <svg width="24" height="20" viewBox="0 0 20 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9.16623 0H12.2944L10.4042 5.86874C10.2444 6.36466 9.78296 6.70085 9.26196 6.70085H7.00855L9.16623 0Z" fill="white"/>
                    <path d="M9.16623 0H12.2944L10.4042 5.86874C10.2444 6.36466 9.78296 6.70085 9.26196 6.70085H7.00855L9.16623 0Z" fill="url(#paint0_radial_1599_47021)"/>
                    <path d="M9.16623 0H12.2944L10.4042 5.86874C10.2444 6.36466 9.78296 6.70085 9.26196 6.70085H7.00855L9.16623 0Z" fill="url(#paint1_linear_1599_47021)" fillOpacity="0.25" style={{mixBlendMode:"overlay"}}/>
                    <path d="M8.30769 0H7.52609C6.13987 0 4.91128 0.892542 4.4828 2.21088L2.84411 7.25273L2.42735 8.54701H4.68075C5.20176 8.54701 5.66324 8.21081 5.82297 7.71488L8.30769 0Z" fill="white"/>
                    <path d="M8.30769 0H7.52609C6.13987 0 4.91128 0.892542 4.4828 2.21088L2.84411 7.25273L2.42735 8.54701H4.68075C5.20176 8.54701 5.66324 8.21081 5.82297 7.71488L8.30769 0Z" fill="url(#paint2_radial_1599_47021)"/>
                    <path d="M8.30769 0H7.52609C6.13987 0 4.91128 0.892542 4.4828 2.21088L2.84411 7.25273L2.42735 8.54701H4.68075C5.20176 8.54701 5.66324 8.21081 5.82297 7.71488L8.30769 0Z" fill="url(#paint3_linear_1599_47021)" fillOpacity="0.25" style={{mixBlendMode:"overlay"}}/>
                    <path d="M2.15677 9.36752L0.990277 12.9565H0.989184C0.500952 14.4587 1.62068 16 3.2002 16H4.16063C5.20029 16 6.12174 15.3306 6.4431 14.3418L6.5815 13.916C6.74218 13.4217 7.2029 13.087 7.72273 13.087H13.1133C14.8504 13.087 16.389 11.9658 16.9211 10.3122L19.2974 2.9271C19.7629 1.48054 18.684 0 17.1644 0L16.1588 3.12211C15.8394 4.11394 14.9164 4.78632 13.8744 4.78632H11.6148L11.2699 5.8571C10.9505 6.84896 10.0275 7.52137 8.98547 7.52137H6.74729L6.68872 7.70326C6.36927 8.69512 5.4463 9.36752 4.40427 9.36752H2.15677Z" fill="white"/>
                    <path d="M2.15677 9.36752L0.990277 12.9565H0.989184C0.500952 14.4587 1.62068 16 3.2002 16H4.16063C5.20029 16 6.12174 15.3306 6.4431 14.3418L6.5815 13.916C6.74218 13.4217 7.2029 13.087 7.72273 13.087H13.1133C14.8504 13.087 16.389 11.9658 16.9211 10.3122L19.2974 2.9271C19.7629 1.48054 18.684 0 17.1644 0L16.1588 3.12211C15.8394 4.11394 14.9164 4.78632 13.8744 4.78632H11.6148L11.2699 5.8571C10.9505 6.84896 10.0275 7.52137 8.98547 7.52137H6.74729L6.68872 7.70326C6.36927 8.69512 5.4463 9.36752 4.40427 9.36752H2.15677Z" fill="url(#paint4_radial_1599_47021)"/>
                    <path d="M2.15677 9.36752L0.990277 12.9565H0.989184C0.500952 14.4587 1.62068 16 3.2002 16H4.16063C5.20029 16 6.12174 15.3306 6.4431 14.3418L6.5815 13.916C6.74218 13.4217 7.2029 13.087 7.72273 13.087H13.1133C14.8504 13.087 16.389 11.9658 16.9211 10.3122L19.2974 2.9271C19.7629 1.48054 18.684 0 17.1644 0L16.1588 3.12211C15.8394 4.11394 14.9164 4.78632 13.8744 4.78632H11.6148L11.2699 5.8571C10.9505 6.84896 10.0275 7.52137 8.98547 7.52137H6.74729L6.68872 7.70326C6.36927 8.69512 5.4463 9.36752 4.40427 9.36752H2.15677Z" fill="url(#paint5_linear_1599_47021)" fillOpacity="0.25" style={{mixBlendMode:"overlay"}}/>
                    <path d="M16.3024 0L15.2931 3.1337C15.1333 3.62962 14.6719 3.96581 14.1508 3.96581H11.8974L13.1744 0H16.3024Z" fill="white"/>
                    <path d="M16.3024 0L15.2931 3.1337C15.1333 3.62962 14.6719 3.96581 14.1508 3.96581H11.8974L13.1744 0H16.3024Z" fill="url(#paint6_radial_1599_47021)"/>
                    <path d="M16.3024 0L15.2931 3.1337C15.1333 3.62962 14.6719 3.96581 14.1508 3.96581H11.8974L13.1744 0H16.3024Z" fill="url(#paint7_linear_1599_47021)" fillOpacity="0.25" style={{mixBlendMode:"overlay"}}/>
                    <defs>
                    <radialGradient id="paint0_radial_1599_47021" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(15.9891) rotate(123.555) scale(17.2555 19.3264)">
                    <stop stopColor="#36DE9A"/>
                    <stop offset="1" stopColor="#3168D5"/>
                    </radialGradient>
                    <linearGradient id="paint1_linear_1599_47021" x1="17.984" y1="1.96875" x2="10.9376" y2="17.6657" gradientUnits="userSpaceOnUse">
                    <stop stopColor="white"/>
                    <stop offset="1" stopColor="white" stopOpacity="0"/>
                    </linearGradient>
                    <radialGradient id="paint2_radial_1599_47021" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(15.9891) rotate(123.555) scale(17.2555 19.3264)">
                    <stop stopColor="#36DE9A"/>
                    <stop offset="1" stopColor="#3168D5"/>
                    </radialGradient>
                    <linearGradient id="paint3_linear_1599_47021" x1="17.984" y1="1.96875" x2="10.9376" y2="17.6657" gradientUnits="userSpaceOnUse">
                    <stop stopColor="white"/>
                    <stop offset="1" stopColor="white" stopOpacity="0"/>
                    </linearGradient>
                    <radialGradient id="paint4_radial_1599_47021" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(15.9891) rotate(123.555) scale(17.2555 19.3264)">
                    <stop stopColor="#36DE9A"/>
                    <stop offset="1" stopColor="#3168D5"/>
                    </radialGradient>
                    <linearGradient id="paint5_linear_1599_47021" x1="17.984" y1="1.96875" x2="10.9376" y2="17.6657" gradientUnits="userSpaceOnUse">
                    <stop stopColor="white"/>
                    <stop offset="1" stopColor="white" stopOpacity="0"/>
                    </linearGradient>
                    <radialGradient id="paint6_radial_1599_47021" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(15.9891) rotate(123.555) scale(17.2555 19.3264)">
                    <stop stopColor="#36DE9A"/>
                    <stop offset="1" stopColor="#3168D5"/>
                    </radialGradient>
                    <linearGradient id="paint7_linear_1599_47021" x1="17.984" y1="1.96875" x2="10.9376" y2="17.6657" gradientUnits="userSpaceOnUse">
                    <stop stopColor="white"/>
                    <stop offset="1" stopColor="white" stopOpacity="0"/>
                    </linearGradient>
                    </defs>
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-white">Административная панель CryptoFlow</h2>
              </div>
              <button 
                className="p-2 rounded-full hover:bg-[#172124] transition-colors"
                onClick={() => closeAdminPanel()}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18M6 6L18 18" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
            
            <div className="flex h-[calc(100%-4rem)]">
              {/* Боковая навигация */}
              <AdminSidebar />
              
              {/* Основной контент */}
              <motion.div 
                className="flex-1 overflow-y-auto p-6"
                key={activePage}
                variants={contentVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                {renderActivePage()}
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AdminPanel;
