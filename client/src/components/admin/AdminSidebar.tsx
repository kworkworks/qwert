import React from 'react';
import { useAdminStore, AdminPageType } from '@/store/admin-store';

/**
 * Боковая панель администрирования.
 * Отображает навигационное меню для различных разделов административной панели.
 */
const AdminSidebar: React.FC = () => {
  const { activePage, setActivePage } = useAdminStore();

  // Функция для обработки клика на пункт меню
  const handleMenuItemClick = (page: AdminPageType) => {
    setActivePage(page);
  };

  // Функция для определения активного класса
  const getItemClass = (page: AdminPageType) => {
    const baseClasses = "width: 240px; padding-left: 12px; padding-right: 12px; padding-top: 10px; padding-bottom: 10px; overflow: hidden; border-radius: 8px; justify-content: flex-start; align-items: center; gap: 9px; display: inline-flex cursor-pointer";
    const activeClasses = "bg-[#172124]";
    const textClass = activePage === page ? "text-white" : "text-[#819FA7]";
    
    return `${baseClasses} ${activePage === page ? activeClasses : ''} ${textClass}`;
  };

  return (
    <div className="h-full min-w-[264px] p-3 bg-[#0C0F10] overflow-hidden flex flex-col justify-start items-center gap-2">
      <div className="w-full p-2 mb-2 flex items-center gap-2">
        <div className="relative">
          <svg width="20" height="16" viewBox="0 0 20 16" fill="none" xmlns="http://www.w3.org/2000/svg">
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
        <div className="flex-1 text-white text-[15px] font-medium leading-[15px] tracking-[0.32px]">
          Управление
        </div>
      </div>
      
      {/* Поиск */}
      <div className="w-full p-[10px_12px] bg-[#0C0F10] rounded-[8px] flex items-center gap-[9px] mb-2">
        <div className="relative">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 14L11.1333 11.1333M12.6667 7.33333C12.6667 10.2789 10.2789 12.6667 7.33333 12.6667C4.38781 12.6667 2 10.2789 2 7.33333C2 4.38781 4.38781 2 7.33333 2C10.2789 2 12.6667 4.38781 12.6667 7.33333Z" stroke="#637A80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <input 
          className="flex-1 bg-transparent text-[#637A80] text-[14px] font-normal leading-[14px] tracking-[0.3px] outline-none" 
          placeholder="Никнейм или UID"
        />
      </div>
      
      {/* Разделитель */}
      <div className="w-full p-[3px_9px] mb-2">
        <div className="h-[2px] w-full bg-[#172124] rounded-[24px]"></div>
      </div>

      {/* Навигационное меню */}
      <div className="w-full flex-1 flex flex-col gap-[5px]">
        <div 
          className={`w-[240px] p-[10px_12px] rounded-[8px] flex items-center gap-[9px] ${activePage === 'home' ? 'bg-[#172124]' : ''} cursor-pointer`}
          onClick={() => handleMenuItemClick('home')}
        >
          <div className="relative">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10 14V8.66667C10 8.48985 9.92976 8.32029 9.80474 8.19526C9.67971 8.07024 9.51014 8 9.33333 8H6.66667C6.48986 8 6.32029 8.07024 6.19526 8.19526C6.07024 8.32029 6 8.48985 6 8.66667V14M2 6.66667C1.99995 6.47271 2.04222 6.28108 2.12386 6.10514C2.20549 5.92921 2.32453 5.7732 2.47267 5.648L7.13933 1.64867C7.37999 1.44527 7.6849 1.33368 8 1.33368C8.3151 1.33368 8.62001 1.44527 8.86067 1.64867L13.5273 5.648C13.6755 5.7732 13.7945 5.92921 13.8761 6.10514C13.9578 6.28108 14 6.47271 14 6.66667V12.6667C14 13.0203 13.8595 13.3594 13.6095 13.6095C13.3594 13.8595 13.0203 14 12.6667 14H3.33333C2.97971 14 2.64057 13.8595 2.39052 13.6095C2.14048 13.3594 2 13.0203 2 12.6667V6.66667Z" stroke={activePage === 'home' ? 'white' : '#819FA7'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className={`flex-1 text-[14px] font-medium leading-[14px] tracking-[0.3px] ${activePage === 'home' ? 'text-white' : 'text-[#819FA7]'}`}>
            Главная
          </div>
        </div>

        <div 
          className={`w-[240px] p-[10px_12px] rounded-[8px] flex items-center gap-[9px] ${activePage === 'assets' ? 'bg-[#172124]' : ''} cursor-pointer`}
          onClick={() => handleMenuItemClick('assets')}
        >
          <div className="relative">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7.84474 12.726C11.1274 13.3047 11.9381 8.70933 8.6554 8.13M7.84474 12.726L3.90674 12.0313M7.84474 12.726L7.61407 14.0393M6.0294 7.66733L8.65607 8.13C11.9387 8.70933 12.7494 4.11333 9.46607 3.53466L5.52674 2.84M9.4654 3.53466L9.6974 2.22133M4.98674 13.576L7.07074 1.758" stroke={activePage === 'assets' ? '#36DE9A' : '#819FA7'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className={`flex-1 text-[14px] font-medium leading-[14px] tracking-[0.3px] ${activePage === 'assets' ? 'text-white' : 'text-[#819FA7]'}`}>
            Акции и пары
          </div>
        </div>

        <div 
          className={`w-[240px] p-[10px_12px] rounded-[8px] flex items-center gap-[9px] ${activePage === 'users' ? 'bg-[#172124]' : ''} cursor-pointer`}
          onClick={() => handleMenuItemClick('users')}
        >
          <div className="relative">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10.6666 14V12.6667C10.6666 11.9594 10.3856 11.2811 9.88554 10.781C9.38544 10.281 8.70716 10 7.99992 10H3.99992C3.29267 10 2.6144 10.281 2.1143 10.781C1.6142 11.2811 1.33325 11.9594 1.33325 12.6667V14M14.6666 14V12.6667C14.6661 12.0758 14.4695 11.5018 14.1075 11.0349C13.7455 10.5679 13.2387 10.2344 12.6666 10.0867M10.6666 2.08667C11.2402 2.23353 11.7486 2.56713 12.1117 3.03487C12.4747 3.50261 12.6718 4.07789 12.6718 4.67C12.6718 5.26211 12.4747 5.83739 12.1117 6.30513C11.7486 6.77287 11.2402 7.10647 10.6666 7.25333M8.66658 4.66667C8.66658 6.13943 7.47268 7.33333 5.99992 7.33333C4.52716 7.33333 3.33325 6.13943 3.33325 4.66667C3.33325 3.19391 4.52716 2 5.99992 2C7.47268 2 8.66658 3.19391 8.66658 4.66667Z" stroke={activePage === 'users' ? 'white' : '#819FA7'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className={`flex-1 text-[14px] font-medium leading-[14px] tracking-[0.3px] ${activePage === 'users' ? 'text-white' : 'text-[#819FA7]'}`}>
            Пользователи
          </div>
        </div>

        <div 
          className={`w-[240px] p-[10px_12px] rounded-[8px] flex items-center gap-[9px] ${activePage === 'withdraw' ? 'bg-[#172124]' : ''} cursor-pointer`}
          onClick={() => handleMenuItemClick('withdraw')}
        >
          <div className="relative">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M14 8H2M2 8L6.66667 3.33334M2 8L6.66667 12.6667" stroke={activePage === 'withdraw' ? 'white' : '#819FA7'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className={`flex-1 text-[14px] font-medium leading-[14px] tracking-[0.3px] ${activePage === 'withdraw' ? 'text-white' : 'text-[#819FA7]'}`}>
            Выводы средств
          </div>
        </div>

        <div 
          className={`w-[240px] p-[10px_12px] rounded-[8px] flex items-center gap-[9px] ${activePage === 'kyc' ? 'bg-[#172124]' : ''} cursor-pointer`}
          onClick={() => handleMenuItemClick('kyc')}
        >
          <div className="relative">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M11.3334 1.33334H14.0001C14.1769 1.33334 14.3465 1.40358 14.4715 1.5286C14.5965 1.65363 14.6667 1.82319 14.6667 2.00001V14C14.6667 14.1768 14.5965 14.3464 14.4715 14.4714C14.3465 14.5964 14.1769 14.6667 14.0001 14.6667H2.00008C1.82326 14.6667 1.6537 14.5964 1.52867 14.4714C1.40365 14.3464 1.33341 14.1768 1.33341 14V2.00001C1.33341 1.82319 1.40365 1.65363 1.52867 1.5286C1.6537 1.40358 1.82326 1.33334 2.00008 1.33334H4.66675M5.33341 8.00001L7.33341 10L11.3334 6.00001M8.00008 1.33334C7.29283 1.33334 6.61456 1.6143 6.11446 2.1144C5.61437 2.6145 5.33341 3.29277 5.33341 4.00001C5.33341 4.70725 5.61437 5.38553 6.11446 5.88562C6.61456 6.38572 7.29283 6.66668 8.00008 6.66668C8.70732 6.66668 9.38559 6.38572 9.88569 5.88562C10.3858 5.38553 10.6667 4.70725 10.6667 4.00001C10.6667 3.29277 10.3858 2.6145 9.88569 2.1144C9.38559 1.6143 8.70732 1.33334 8.00008 1.33334Z" stroke={activePage === 'kyc' ? 'white' : '#819FA7'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className={`flex-1 text-[14px] font-medium leading-[14px] tracking-[0.3px] ${activePage === 'kyc' ? 'text-white' : 'text-[#819FA7]'}`}>
            KYC
          </div>
        </div>

        <div 
          className={`w-[240px] p-[10px_12px] rounded-[8px] flex items-center gap-[9px] ${activePage === 'news' ? 'bg-[#172124]' : ''} cursor-pointer`}
          onClick={() => handleMenuItemClick('news')}
        >
          <div className="relative">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M6.66667 4.66667H12M9.33333 8.00001H12M12 2.00001H4C3.46957 2.00001 2.96086 2.21072 2.58579 2.58579C2.21071 2.96087 2 3.46958 2 4.00001V12C2 12.5305 2.21071 13.0392 2.58579 13.4142C2.96086 13.7893 3.46957 14 4 14H12C12.5304 14 13.0391 13.7893 13.4142 13.4142C13.7893 13.0392 14 12.5305 14 12V4.00001C14 3.46958 13.7893 2.96087 13.4142 2.58579C13.0391 2.21072 12.5304 2.00001 12 2.00001ZM5.33333 8.00001C5.33333 8.35363 5.19286 8.69277 4.94281 8.94282C4.69276 9.19287 4.35362 9.33334 4 9.33334C3.64638 9.33334 3.30724 9.19287 3.05719 8.94282C2.80714 8.69277 2.66667 8.35363 2.66667 8.00001C2.66667 7.64639 2.80714 7.30725 3.05719 7.0572C3.30724 6.80715 3.64638 6.66667 4 6.66667C4.35362 6.66667 4.69276 6.80715 4.94281 7.0572C5.19286 7.30725 5.33333 7.64639 5.33333 8.00001Z" stroke={activePage === 'news' ? 'white' : '#819FA7'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className={`flex-1 text-[14px] font-medium leading-[14px] tracking-[0.3px] ${activePage === 'news' ? 'text-white' : 'text-[#819FA7]'}`}>
            Новости
          </div>
        </div>

        {/* Убрана вкладка Турниров по требованию пользователя */}

        <div 
          className={`w-[240px] p-[10px_12px] rounded-[8px] flex items-center gap-[9px] ${activePage === 'support' ? 'bg-[#172124]' : ''} cursor-pointer`}
          onClick={() => handleMenuItemClick('support')}
        >
          <div className="relative">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M2 7.33334H4C4.35362 7.33334 4.69276 7.47382 4.94281 7.72387C5.19286 7.97392 5.33333 8.31305 5.33333 8.66668V10.6667C5.33333 11.0203 5.19286 11.3594 4.94281 11.6095C4.69276 11.8595 4.35362 12 4 12H3.33333C2.97971 12 2.64057 11.8595 2.39052 11.6095C2.14048 11.3594 2 11.0203 2 10.6667V7.33334ZM2 7.33334C2 6.54541 2.15519 5.7652 2.45672 5.03724C2.75825 4.30929 3.20021 3.64785 3.75736 3.0907C4.31451 2.53355 4.97595 2.09159 5.7039 1.79007C6.43185 1.48854 7.21207 1.33334 8 1.33334C8.78793 1.33334 9.56815 1.48854 10.2961 1.79007C11.024 2.09159 11.6855 2.53355 12.2426 3.0907C12.7998 3.64785 13.2417 4.30929 13.5433 5.03724C13.8448 5.7652 14 6.54541 14 7.33334V10.6667C14 11.0203 13.8595 11.3594 13.6095 11.6095C13.3594 11.8595 13.0203 12 12.6667 12H12C11.6464 12 11.3072 11.8595 11.0572 11.6095C10.8071 11.3594 10.6667 11.0203 10.6667 10.6667V8.66668C10.6667 8.31305 10.8071 7.97392 11.0572 7.72387C11.3072 7.47382 11.6464 7.33334 12 7.33334H14M10.1327 16.0001C9.80254 15.6652 9.53516 15.2702 9.34522 14.8357C9.15528 14.4012 9.04644 13.9353 9.0233 13.4613C9.00016 12.9873 9.06311 12.5141 9.20868 12.064C9.35424 11.6139 9.57951 11.1952 9.87336 10.8295C10.1672 10.4639 10.5245 10.1583 10.9272 9.92979C11.33 9.70128 11.7704 9.55459 12.2251 9.49755C12.6799 9.44051 13.1409 9.47421 13.5824 9.59693C14.0239 9.71966 14.4374 9.92913 14.8 10.2134" stroke={activePage === 'support' ? 'white' : '#819FA7'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className={`flex-1 text-[14px] font-medium leading-[14px] tracking-[0.3px] ${activePage === 'support' ? 'text-white' : 'text-[#819FA7]'}`}>
            Поддержка
          </div>
        </div>
      </div>
      
      {/* Аккаунт */}
      <div className="w-full mt-auto">
        <div className="w-[240px] h-[36px] p-[10px_12px] rounded-[8px] flex items-center gap-[10px]">
          <div className="relative">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12.6666 14V12.6667C12.6666 11.9594 12.3856 11.2811 11.8855 10.781C11.3854 10.281 10.7072 10 9.99992 10H5.99992C5.29267 10 4.6144 10.281 4.1143 10.781C3.6142 11.2811 3.33325 11.9594 3.33325 12.6667V14M10.6666 4.66667C10.6666 6.13943 9.47268 7.33333 7.99992 7.33333C6.52716 7.33333 5.33325 6.13943 5.33325 4.66667C5.33325 3.19391 6.52716 2 7.99992 2C9.47268 2 10.6666 3.19391 10.6666 4.66667Z" stroke="#637A80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="flex-1 text-[#BDEAF5] text-[14px] font-normal leading-[14px] tracking-[0.3px]">
            admin@cryptoflow.io
          </div>
          <div className="relative">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 6L8 10L12 6" stroke="#4C5E63" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSidebar;
