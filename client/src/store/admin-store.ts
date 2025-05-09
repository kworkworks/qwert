import { create } from 'zustand';

// Тип для активной страницы админ-панели
export type AdminPageType = 'home' | 'assets' | 'users' | 'withdraw' | 'kyc' | 'news' | 'support';

// Интерфейс состояния админ-панели
interface AdminState {
  // Состояние открытия панели
  isAdminPanelOpen: boolean;
  
  // Активная страница панели
  activePage: AdminPageType;
  
  // Методы управления состоянием
  openAdminPanel: () => void;
  closeAdminPanel: () => void;
  toggleAdminPanel: () => void;
  setActivePage: (page: AdminPageType) => void;
}

/**
 * Хранилище состояния для административной панели
 */
export const useAdminStore = create<AdminState>((set) => ({
  // Начальное состояние
  isAdminPanelOpen: false,
  activePage: 'home',
  
  // Методы
  openAdminPanel: () => set({ isAdminPanelOpen: true }),
  closeAdminPanel: () => set({ isAdminPanelOpen: false }),
  toggleAdminPanel: () => set((state) => ({ isAdminPanelOpen: !state.isAdminPanelOpen })),
  setActivePage: (page) => set({ activePage: page }),
}));
