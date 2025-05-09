export interface ReferralCode {
  id: number;
  userId: number;
  code: string;
  type: string;
  isActive: boolean;
  clicks: number;
  createdAt: string;
}

export interface Referral {
  id: number;
  referrerId: number;
  referralId: number;
  referralCodeId: number;
  registrationDate: string;
  status: string;
}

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

export interface ReferralStatistics {
  id: number;
  userId: number;
  totalReferrals: number;
  activeReferrals: number;
  totalEarnings: string;
  pendingEarnings: string;
  monthlyEarnings: string;
  lastUpdated: string;
}