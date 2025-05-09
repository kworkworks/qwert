import { useTradeStore } from '@/store/trade-store';

export const useUser = () => {
  const { currentUser } = useTradeStore();
  
  return { currentUser };
};