import { useAuthStore } from '@/store/auth-store';

export const useAuth = () => {
  const { 
    user, 
    isAuthenticated, 
    login, 
    logout,
    getBalance,
    getUsername,
    updateBalance,
    refreshUserData,
    updateUserProfile
  } = useAuthStore();

  return {
    user,
    isAuthenticated,
    login,
    logout,
    getBalance,
    getUsername,
    updateBalance,
    refreshUserData,
    updateUserProfile
  };
};