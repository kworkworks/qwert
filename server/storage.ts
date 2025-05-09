import { 
  InsertUser, 
  User, 
  Asset, 
  InsertAsset, 
  Trade, 
  InsertTrade, 
  Tournament, 
  InsertTournament,
  ReferralCode,
  InsertReferralCode,
  Referral,
  InsertReferral,
  ReferralReward,
  InsertReferralReward,
  ReferralStatistics,
  InsertReferralStatistics,
  PayeerPayment,
  InsertPayeerPayment
} from "@shared/schema";


export interface IStorage {
  
  // Методы для работы с пользователями
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserBalance(id: number, amount: number): Promise<User | undefined>;
  updateUserStats(id: number, isWin: boolean, profit: number): Promise<User | undefined>;
  
  // Методы для работы с активами
  getAssets(): Promise<Asset[]>;
  getAsset(id: number): Promise<Asset | undefined>;
  getAssetBySymbol(symbol: string): Promise<Asset | undefined>;
  createAsset(asset: InsertAsset): Promise<Asset>;
  updateAssetPrice(id: number, price: number): Promise<Asset | undefined>;
  
  // Методы для работы со сделками
  getTrades(userId: number): Promise<Trade[]>;
  getActiveTrades(userId: number): Promise<Trade[]>;
  getTrade(id: number): Promise<Trade | undefined>;
  createTrade(trade: InsertTrade): Promise<Trade>;
  updateTradeStatus(id: number, status: string, closePrice: number, profit: number): Promise<Trade | undefined>;
  
  // Методы для работы с турнирами
  getTournaments(): Promise<Tournament[]>;
  getTournament(id: number): Promise<Tournament | undefined>;
  createTournament(tournament: InsertTournament): Promise<Tournament>;
  joinTournament(tournamentId: number, userId: number): Promise<boolean>;
  getTournamentParticipants(tournamentId: number): Promise<{userId: number, profit: number}[]>;
  updateTournamentRankings(tournamentId: number): Promise<void>;
  
  // Функциональность Binance Pay удалена
  
  // Методы для работы с платежами Payeer
  createPayeerPayment(payment: InsertPayeerPayment): Promise<number>;
  getPayeerPayment(id: number): Promise<PayeerPayment | undefined>;
  getPayeerPaymentByOrderId(orderId: string): Promise<PayeerPayment | undefined>;
  updatePayeerPayment(id: number, data: Partial<PayeerPayment>): Promise<void>;
  getUserPayeerPayments(userId: number): Promise<PayeerPayment[]>;
  
  // Методы для работы с реферальной программой
  // Реферальные коды
  getReferralCode(id: number): Promise<ReferralCode | undefined>;
  getReferralCodeByCode(code: string): Promise<ReferralCode | undefined>;
  getUserReferralCodes(userId: number): Promise<ReferralCode[]>;
  createReferralCode(code: InsertReferralCode): Promise<ReferralCode>;
  updateReferralCodeClicks(id: number): Promise<ReferralCode | undefined>;
  
  // Рефералы (связи)
  getReferrals(referrerId: number): Promise<Referral[]>;
  getReferral(id: number): Promise<Referral | undefined>;
  createReferral(referral: InsertReferral): Promise<Referral>;
  
  // Вознаграждения
  getReferralRewards(referrerId: number): Promise<ReferralReward[]>;
  getReferralReward(id: number): Promise<ReferralReward | undefined>;
  createReferralReward(reward: InsertReferralReward): Promise<ReferralReward>;
  processReferralReward(id: number): Promise<ReferralReward | undefined>;
  
  // Статистика
  getReferralStatistics(userId: number): Promise<ReferralStatistics | undefined>;
  updateReferralStatistics(
    userId: number, 
    data: { 
      totalReferrals?: number, 
      activeReferrals?: number, 
      totalEarnings?: number, 
      pendingEarnings?: number, 
      monthlyEarnings?: number 
    }
  ): Promise<ReferralStatistics | undefined>;
}


export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private assets: Map<number, Asset>;
  private trades: Map<number, Trade>;
  private tournaments: Map<number, Tournament>;
  private tournamentParticipants: Map<number, {userId: number, profit: number}[]>;
  
  // Реферальная программа
  private referralCodes: Map<number, ReferralCode>;
  private referrals: Map<number, Referral>;
  private referralRewards: Map<number, ReferralReward>;
  private referralStatistics: Map<number, ReferralStatistics>;
  
  // Платежи
  private payeerPayments: Map<number, PayeerPayment>;
  
  private userIdCounter: number;
  private assetIdCounter: number;
  private tradeIdCounter: number;
  private tournamentIdCounter: number;
  private referralCodeIdCounter: number;
  private referralIdCounter: number;
  private referralRewardIdCounter: number;
  private referralStatisticsIdCounter: number;
  private payeerPaymentIdCounter: number;
  
  constructor() {
    this.users = new Map();
    this.assets = new Map();
    this.trades = new Map();
    this.tournaments = new Map();
    this.tournamentParticipants = new Map();
    
    // Инициализация коллекций для реферальной системы
    this.referralCodes = new Map();
    this.referrals = new Map();
    this.referralRewards = new Map();
    this.referralStatistics = new Map();

    // Инициализация коллекций для платежей
    this.payeerPayments = new Map();
    
    this.userIdCounter = 1;
    this.assetIdCounter = 1;
    this.tradeIdCounter = 1;
    this.tournamentIdCounter = 1;
    this.referralCodeIdCounter = 1;
    this.referralIdCounter = 1;
    this.referralRewardIdCounter = 1;
    this.referralStatisticsIdCounter = 1;
    this.payeerPaymentIdCounter = 1;
    
    this.seedData();
  }
  
  
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }
  
  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }
  
  async createUser(userData: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const publicId = this.generatePublicId();
    
    const newUser: User = {
      id,
      public_id: publicId,
      username: userData.username,
      password: userData.password,
      email: userData.email || null,
      balance: userData.balance?.toString() ?? "10000",
      real_balance: userData.real_balance?.toString() ?? "0",
      demo_balance: userData.demo_balance?.toString() ?? "10000", 
      safe_balance: userData.safe_balance?.toString() ?? "0",
      account_type: userData.account_type ?? "standard",
      is_bot: userData.is_bot ?? false,
      is_system_account: userData.is_system_account ?? false,
      is_test_account: userData.is_test_account ?? false,
      is_verified: userData.is_verified ?? false,
      active_tournament_id: userData.active_tournament_id || null,
      last_login: userData.last_login || null,
      total_trades: 0,
      success_trades: 0,
      total_profit: "0",
      today_trades: 0,
      today_wins: 0,
      today_profit: "0",
      created_at: new Date(),
    };
    
    this.users.set(id, newUser);
    
    // Создаем статистику реферальной программы для нового пользователя
    this.updateReferralStatistics(id, {
      totalReferrals: 0,
      activeReferrals: 0,
      totalEarnings: 0,
      pendingEarnings: 0,
      monthlyEarnings: 0
    });
    
    return newUser;
  }
  
  // Генерирует уникальный публичный ID для пользователя
  private generatePublicId(): string {
    const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
  }
  
  async updateUserBalance(id: number, amount: number): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    // Работаем со строковыми представлениями чисел
    const currentBalance = parseFloat(user.balance || "0");
    const newBalance = (currentBalance + amount).toFixed(2);
    
    const updatedUser: User = {
      ...user,
      balance: newBalance
    };
    
    this.users.set(id, updatedUser);
    return updatedUser;
  }
  
  async updateUserStats(id: number, isWin: boolean, profit: number): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    // Работаем с правильными полями
    const totalTrades = user.total_trades + 1;
    const successTrades = isWin ? user.success_trades + 1 : user.success_trades;
    const currentProfit = parseFloat(user.total_profit || "0");
    const newProfit = (currentProfit + profit).toFixed(2);
    
    const updatedUser: User = {
      ...user,
      total_trades: totalTrades,
      success_trades: successTrades,
      total_profit: newProfit
    };
    
    this.users.set(id, updatedUser);
    return updatedUser;
  }
  
  
  async getAssets(): Promise<Asset[]> {
    return Array.from(this.assets.values());
  }
  
  async getAsset(id: number): Promise<Asset | undefined> {
    return this.assets.get(id);
  }
  
  async getAssetBySymbol(symbol: string): Promise<Asset | undefined> {
    return Array.from(this.assets.values()).find(
      (asset) => asset.symbol === symbol
    );
  }
  
  async createAsset(assetData: InsertAsset): Promise<Asset> {
    const id = this.assetIdCounter++;
    const newAsset: Asset = {
      id,
      name: assetData.name,
      symbol: assetData.symbol,
      currentPrice: assetData.currentPrice
    };
    
    this.assets.set(id, newAsset);
    return newAsset;
  }
  
  async updateAssetPrice(id: number, price: number): Promise<Asset | undefined> {
    const asset = this.assets.get(id);
    if (!asset) return undefined;
    
    const updatedAsset: Asset = {
      ...asset,
      currentPrice: price
    };
    
    this.assets.set(id, updatedAsset);
    return updatedAsset;
  }
  
  
  async getTrades(userId: number): Promise<Trade[]> {
    return Array.from(this.trades.values()).filter(
      (trade) => trade.userId === userId
    );
  }
  
  async getActiveTrades(userId: number): Promise<Trade[]> {
    return Array.from(this.trades.values()).filter(
      (trade) => trade.userId === userId && trade.status === 'active'
    );
  }
  
  async getTrade(id: number): Promise<Trade | undefined> {
    return this.trades.get(id);
  }
  
  async createTrade(tradeData: InsertTrade): Promise<Trade> {
    const id = this.tradeIdCounter++;
    const newTrade: Trade = {
      id,
      userId: tradeData.userId,
      assetId: tradeData.assetId,
      direction: tradeData.direction,
      amount: tradeData.amount,
      openPrice: tradeData.openPrice,
      closePrice: tradeData.closePrice,
      timeFrame: tradeData.timeFrame,
      expiryTime: tradeData.expiryTime,
      status: tradeData.status,
      profit: null,
      isPending: tradeData.isPending,
      targetPrice: tradeData.targetPrice,
      createdAt: new Date()
    };
    
    this.trades.set(id, newTrade);
    return newTrade;
  }
  
  async updateTradeStatus(id: number, status: string, closePrice: number, profit: number): Promise<Trade | undefined> {
    const trade = this.trades.get(id);
    if (!trade) return undefined;
    
    const updatedTrade: Trade = {
      ...trade,
      status: status,
      closePrice: closePrice,
      profit: profit
    };
    
    this.trades.set(id, updatedTrade);
    return updatedTrade;
  }
  
  
  async getTournaments(): Promise<Tournament[]> {
    return Array.from(this.tournaments.values());
  }
  
  async getTournament(id: number): Promise<Tournament | undefined> {
    return this.tournaments.get(id);
  }
  
  async createTournament(tournamentData: InsertTournament): Promise<Tournament> {
    const id = this.tournamentIdCounter++;
    const newTournament: Tournament = {
      id,
      name: tournamentData.name,
      description: tournamentData.description,
      startDate: tournamentData.startDate,
      endDate: tournamentData.endDate,
      prizePool: tournamentData.prizePool,
      entryFee: tournamentData.entryFee,
      maxParticipants: tournamentData.maxParticipants,
      status: tournamentData.status,
      createdAt: new Date()
    };
    
    this.tournaments.set(id, newTournament);
    this.tournamentParticipants.set(id, []);
    return newTournament;
  }
  
  async joinTournament(tournamentId: number, userId: number): Promise<boolean> {
    const tournament = await this.getTournament(tournamentId);
    if (!tournament) return false;
    
    const user = await this.getUser(userId);
    if (!user) return false;
    
    
    if (user.balance < tournament.entryFee) return false;
    
    
    const participants = this.tournamentParticipants.get(tournamentId) || [];
    if (tournament.maxParticipants && participants.length >= tournament.maxParticipants) {
      return false;
    }
    
    
    if (participants.some(p => p.userId === userId)) {
      return false;
    }
    
    
    participants.push({ userId, profit: 0 });
    this.tournamentParticipants.set(tournamentId, participants);
    
    
    await this.updateUserBalance(userId, -tournament.entryFee);
    
    return true;
  }
  
  async getTournamentParticipants(tournamentId: number): Promise<{userId: number, profit: number}[]> {
    return this.tournamentParticipants.get(tournamentId) || [];
  }
  
  async updateTournamentRankings(tournamentId: number): Promise<void> {
    const participants = this.tournamentParticipants.get(tournamentId) || [];
    
    
    participants.sort((a, b) => Number(b.profit) - Number(a.profit));
    
    this.tournamentParticipants.set(tournamentId, participants);
  }
  
  
  // Функциональность Binance Pay удалена
  
  
  // Методы для работы с платежами Payeer
  async createPayeerPayment(payment: InsertPayeerPayment): Promise<number> {
    const id = this.payeerPaymentIdCounter++;
    
    const newPayment: PayeerPayment = {
      id,
      userId: payment.userId,
      orderId: payment.orderId,
      amount: payment.amount,
      currency: payment.currency || 'USD',
      status: payment.status || 'pending',
      transactionId: payment.transactionId || null,
      createdAt: new Date(),
      completedAt: null
    };
    
    this.payeerPayments.set(id, newPayment);
    return id;
  }

  async getPayeerPayment(id: number): Promise<PayeerPayment | undefined> {
    return this.payeerPayments.get(id);
  }

  async getPayeerPaymentByOrderId(orderId: string): Promise<PayeerPayment | undefined> {
    return Array.from(this.payeerPayments.values()).find(
      (payment) => payment.orderId === orderId
    );
  }

  async updatePayeerPayment(id: number, data: Partial<PayeerPayment>): Promise<void> {
    const payment = this.payeerPayments.get(id);
    if (!payment) return;
    
    const updatedPayment: PayeerPayment = {
      ...payment,
      ...data,
      completedAt: data.status === 'completed' ? new Date() : payment.completedAt
    };
    
    this.payeerPayments.set(id, updatedPayment);
  }

  async getUserPayeerPayments(userId: number): Promise<PayeerPayment[]> {
    return Array.from(this.payeerPayments.values()).filter(
      (payment) => payment.userId === userId
    );
  }
  
  
  // Реализация методов реферальной системы
  
  // Реферальные коды
  async getReferralCode(id: number): Promise<ReferralCode | undefined> {
    return this.referralCodes.get(id);
  }
  
  async getReferralCodeByCode(code: string): Promise<ReferralCode | undefined> {
    return Array.from(this.referralCodes.values()).find(
      (referralCode) => referralCode.code === code
    );
  }
  
  async getUserReferralCodes(userId: number): Promise<ReferralCode[]> {
    return Array.from(this.referralCodes.values()).filter(
      (referralCode) => referralCode.userId === userId
    );
  }
  
  async createReferralCode(codeData: InsertReferralCode): Promise<ReferralCode> {
    const id = this.referralCodeIdCounter++;
    const newReferralCode: ReferralCode = {
      id,
      userId: codeData.userId,
      code: codeData.code,
      type: codeData.type || 'standard',
      isActive: true,
      clicks: 0,
      createdAt: new Date()
    };
    
    this.referralCodes.set(id, newReferralCode);
    return newReferralCode;
  }
  
  async updateReferralCodeClicks(id: number): Promise<ReferralCode | undefined> {
    const referralCode = this.referralCodes.get(id);
    if (!referralCode) return undefined;
    
    const updatedReferralCode: ReferralCode = {
      ...referralCode,
      clicks: referralCode.clicks + 1
    };
    
    this.referralCodes.set(id, updatedReferralCode);
    return updatedReferralCode;
  }
  
  // Рефералы (связи)
  async getReferrals(referrerId: number): Promise<Referral[]> {
    return Array.from(this.referrals.values()).filter(
      (referral) => referral.referrerId === referrerId
    );
  }
  
  async getReferral(id: number): Promise<Referral | undefined> {
    return this.referrals.get(id);
  }
  
  async createReferral(referralData: InsertReferral): Promise<Referral> {
    const id = this.referralIdCounter++;
    const newReferral: Referral = {
      id,
      referrerId: referralData.referrerId,
      referralId: referralData.referralId,
      referralCodeId: referralData.referralCodeId,
      registrationDate: new Date(),
      status: 'active'
    };
    
    this.referrals.set(id, newReferral);
    
    // Обновляем статистику реферера
    await this.updateReferrerStatistics(referralData.referrerId);
    
    return newReferral;
  }
  
  // Вознаграждения
  async getReferralRewards(referrerId: number): Promise<ReferralReward[]> {
    return Array.from(this.referralRewards.values()).filter(
      (reward) => reward.referrerId === referrerId
    );
  }
  
  async getReferralReward(id: number): Promise<ReferralReward | undefined> {
    return this.referralRewards.get(id);
  }
  
  async createReferralReward(rewardData: InsertReferralReward): Promise<ReferralReward> {
    const id = this.referralRewardIdCounter++;
    const newReward: ReferralReward = {
      id,
      referrerId: rewardData.referrerId,
      referralId: rewardData.referralId,
      amount: rewardData.amount,
      type: rewardData.type,
      sourceId: rewardData.sourceId,
      isProcessed: false,
      processedAt: null,
      createdAt: new Date()
    };
    
    this.referralRewards.set(id, newReward);
    
    // Обновляем статистику реферера
    const referrerStats = await this.getReferralStatistics(rewardData.referrerId);
    if (referrerStats) {
      await this.updateReferralStatistics(rewardData.referrerId, {
        pendingEarnings: Number(referrerStats.pendingEarnings) + Number(rewardData.amount)
      });
    }
    
    return newReward;
  }
  
  async processReferralReward(id: number): Promise<ReferralReward | undefined> {
    const reward = this.referralRewards.get(id);
    if (!reward || reward.isProcessed) return undefined;
    
    const updatedReward: ReferralReward = {
      ...reward,
      isProcessed: true,
      processedAt: new Date()
    };
    
    this.referralRewards.set(id, updatedReward);
    
    // Обновляем статистику реферера
    const referrer = await this.getUser(reward.referrerId);
    if (referrer) {
      await this.updateUserBalance(referrer.id, Number(reward.amount));
      
      const referrerStats = await this.getReferralStatistics(reward.referrerId);
      if (referrerStats) {
        await this.updateReferralStatistics(reward.referrerId, {
          totalEarnings: Number(referrerStats.totalEarnings) + Number(reward.amount),
          pendingEarnings: Number(referrerStats.pendingEarnings) - Number(reward.amount),
          monthlyEarnings: Number(referrerStats.monthlyEarnings) + Number(reward.amount)
        });
      }
    }
    
    return updatedReward;
  }
  
  // Статистика
  async getReferralStatistics(userId: number): Promise<ReferralStatistics | undefined> {
    return this.referralStatistics.get(userId);
  }
  
  async updateReferralStatistics(
    userId: number, 
    data: { 
      totalReferrals?: number, 
      activeReferrals?: number, 
      totalEarnings?: number, 
      pendingEarnings?: number, 
      monthlyEarnings?: number 
    }
  ): Promise<ReferralStatistics | undefined> {
    let stats = this.referralStatistics.get(userId);
    
    if (!stats) {
      // Создаем статистику, если ее еще нет
      const id = this.referralStatisticsIdCounter++;
      stats = {
        id,
        userId,
        totalReferrals: 0,
        activeReferrals: 0,
        totalEarnings: 0,
        pendingEarnings: 0,
        monthlyEarnings: 0,
        lastUpdated: new Date()
      };
    }
    
    // Обновляем поля статистики
    const updatedStats: ReferralStatistics = {
      ...stats,
      totalReferrals: data.totalReferrals !== undefined ? data.totalReferrals : stats.totalReferrals,
      activeReferrals: data.activeReferrals !== undefined ? data.activeReferrals : stats.activeReferrals,
      totalEarnings: data.totalEarnings !== undefined ? data.totalEarnings : stats.totalEarnings,
      pendingEarnings: data.pendingEarnings !== undefined ? data.pendingEarnings : stats.pendingEarnings,
      monthlyEarnings: data.monthlyEarnings !== undefined ? data.monthlyEarnings : stats.monthlyEarnings,
      lastUpdated: new Date()
    };
    
    this.referralStatistics.set(userId, updatedStats);
    return updatedStats;
  }
  
  // Вспомогательный метод для обновления статистики реферера
  private async updateReferrerStatistics(referrerId: number): Promise<void> {
    const referrals = await this.getReferrals(referrerId);
    const activeReferrals = referrals.filter(ref => ref.status === 'active').length;
    
    await this.updateReferralStatistics(referrerId, {
      totalReferrals: referrals.length,
      activeReferrals
    });
  }
  
  private seedData() {
    
    const demoUser: InsertUser = {
      username: "demo",
      password: "demo123",
      balance: 10000
    };
    this.createUser(demoUser);
    
    
    const assets: InsertAsset[] = [
      { name: "Euro/US Dollar", symbol: "EUR/USD", currentPrice: 1.0873 },
      { name: "British Pound/Japanese Yen", symbol: "GBP/JPY", currentPrice: 185.721 },
      { name: "US Dollar/Japanese Yen", symbol: "USD/JPY", currentPrice: 140.342 },
      { name: "Bitcoin/US Dollar", symbol: "BTC/USD", currentPrice: 65432.10 }
    ];
    
    assets.forEach(asset => this.createAsset(asset));
    
    
    const now = new Date();
    const tournaments: InsertTournament[] = [
      {
        name: "Weekly Trading Challenge",
        description: "Compete for the highest profit in a week",
        startDate: new Date(now.getTime() + 86400000), 
        endDate: new Date(now.getTime() + 86400000 * 8), 
        prizePool: 5000,
        entryFee: 100,
        maxParticipants: 50,
        status: "upcoming"
      },
      {
        name: "Pro Trader Cup",
        description: "Elite competition for professional traders",
        startDate: now,
        endDate: new Date(now.getTime() + 86400000 * 30), 
        prizePool: 25000,
        entryFee: 500,
        maxParticipants: 100,
        status: "active"
      }
    ];
    
    tournaments.forEach(tournament => this.createTournament(tournament));
    
    // Добавляем демо реферальный код
    this.createReferralCode({
      userId: 1,
      code: "DEMO2025",
      type: "standard"
    });
  }
}

export const storage = new MemStorage();
