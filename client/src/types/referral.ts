// Типы данных для реферальной системы

// Референальный код
export interface ReferralCode {
  id: number;
  userId: number;
  code: string;
  type: string;
  isActive: boolean;
  clicks: number;
  createdAt: string;
}

// Связь между реферером и рефералом
export interface Referral {
  id: number;
  referrerId: number;
  referralId: number;
  referralCodeId: number;
  registrationDate: string;
  status: string;
}

// Вознаграждение за реферала
export interface ReferralReward {
  id: number;
  referrerId: number;
  referralId: number;
  amount: string;
  type: string;
  sourceId: number | null;
  isProcessed: boolean;
  processedAt: string | null;
  createdAt: string;
}

// Статистика реферальной программы
export interface ReferralStatistics {
  id: number;
  userId: number;
  totalReferrals: number;
  activeReferrals: number;
  totalEarnings: number;
  pendingEarnings: number;
  monthlyEarnings: number;
  lastUpdated: string;
}