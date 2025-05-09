import { 
  InsertUser, 
  User, 
  Asset, 
  InsertAsset, 
  Trade, 
  InsertTrade, 
  Tournament, 
  InsertTournament 
} from "@shared/schema";
import { IStorage } from "./storage";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";
import * as schema from "@shared/schema";


export class DatabaseStorage implements IStorage {
  
  
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id));
    return user;
  }
  
  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.username, username));
    return user;
  }
  
  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(schema.users).values(userData).returning();
    return user;
  }
  
  async updateUserBalance(id: number, amount: number): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, id));
    
    if (!user) return undefined;
    
    const newBalance = Number(user.balance) + amount;
    
    const [updatedUser] = await db
      .update(schema.users)
      .set({ balance: newBalance.toString() })
      .where(eq(schema.users.id, id))
      .returning();
    
    return updatedUser;
  }
  
  async updateUserStats(id: number, isWin: boolean, profit: number): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, id));
    
    if (!user) return undefined;
    
    const newTotalProfit = Number(user.totalProfit) + profit;
    
    const [updatedUser] = await db
      .update(schema.users)
      .set({ 
        totalTrades: user.totalTrades + 1,
        successTrades: isWin ? user.successTrades + 1 : user.successTrades,
        totalProfit: newTotalProfit.toString()
      })
      .where(eq(schema.users.id, id))
      .returning();
    
    return updatedUser;
  }
  
  
  async getAssets(): Promise<Asset[]> {
    return await db.select().from(schema.assets);
  }
  
  async getAsset(id: number): Promise<Asset | undefined> {
    const [asset] = await db.select().from(schema.assets).where(eq(schema.assets.id, id));
    return asset;
  }
  
  async getAssetBySymbol(symbol: string): Promise<Asset | undefined> {
    const [asset] = await db.select().from(schema.assets).where(eq(schema.assets.symbol, symbol));
    return asset;
  }
  
  async createAsset(assetData: InsertAsset): Promise<Asset> {
    const [asset] = await db.insert(schema.assets).values(assetData).returning();
    return asset;
  }
  
  async updateAssetPrice(id: number, price: number): Promise<Asset | undefined> {
    const [updatedAsset] = await db
      .update(schema.assets)
      .set({ currentPrice: price.toString() })
      .where(eq(schema.assets.id, id))
      .returning();
    
    return updatedAsset;
  }
  
  
  async getTrades(userId: number): Promise<Trade[]> {
    return await db
      .select()
      .from(schema.trades)
      .where(eq(schema.trades.userId, userId))
      .orderBy(desc(schema.trades.createdAt));
  }
  
  async getActiveTrades(userId: number): Promise<Trade[]> {
    return await db
      .select()
      .from(schema.trades)
      .where(
        and(
          eq(schema.trades.userId, userId),
          eq(schema.trades.status, 'active')
        )
      )
      .orderBy(desc(schema.trades.createdAt));
  }
  
  async getTrade(id: number): Promise<Trade | undefined> {
    const [trade] = await db.select().from(schema.trades).where(eq(schema.trades.id, id));
    return trade;
  }
  
  async createTrade(tradeData: InsertTrade): Promise<Trade> {
    const [trade] = await db.insert(schema.trades).values(tradeData).returning();
    return trade;
  }
  
  async updateTradeStatus(id: number, status: string, closePrice: number, profit: number): Promise<Trade | undefined> {
    const [updatedTrade] = await db
      .update(schema.trades)
      .set({ 
        status, 
        closePrice: closePrice.toString(), 
        profit: profit.toString() 
      })
      .where(eq(schema.trades.id, id))
      .returning();
    
    return updatedTrade;
  }
  
  
  async getTournaments(): Promise<Tournament[]> {
    return await db.select().from(schema.tournaments);
  }
  
  async getTournament(id: number): Promise<Tournament | undefined> {
    const [tournament] = await db.select().from(schema.tournaments).where(eq(schema.tournaments.id, id));
    return tournament;
  }
  
  async createTournament(tournamentData: InsertTournament): Promise<Tournament> {
    const [tournament] = await db.insert(schema.tournaments).values(tournamentData).returning();
    return tournament;
  }
  
  async joinTournament(tournamentId: number, userId: number): Promise<boolean> {
    const [tournament] = await db
      .select()
      .from(schema.tournaments)
      .where(eq(schema.tournaments.id, tournamentId));
    
    if (!tournament) return false;
    
    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, userId));
    
    if (!user) return false;
    
    
    if (Number(user.balance) < Number(tournament.entryFee)) {
      return false;
    }
    
    
    const [existingParticipant] = await db
      .select()
      .from(schema.tournamentParticipants)
      .where(
        and(
          eq(schema.tournamentParticipants.tournamentId, tournamentId),
          eq(schema.tournamentParticipants.userId, userId)
        )
      );
    
    if (existingParticipant) {
      return false;
    }
    
    
    if (tournament.maxParticipants) {
      const [result] = await db
        .select({ count: sql<number>`count(*)` })
        .from(schema.tournamentParticipants)
        .where(eq(schema.tournamentParticipants.tournamentId, tournamentId));
      
      if (result.count >= tournament.maxParticipants) {
        return false;
      }
    }
    
    
    await db.insert(schema.tournamentParticipants).values([{
      tournamentId,
      userId,
      profit: "0",
    }]);
    
    
    await this.updateUserBalance(userId, -Number(tournament.entryFee));
    
    return true;
  }
  
  async getTournamentParticipants(tournamentId: number): Promise<{userId: number, profit: number}[]> {
    const participants = await db
      .select({
        userId: schema.tournamentParticipants.userId,
        profit: schema.tournamentParticipants.profit
      })
      .from(schema.tournamentParticipants)
      .where(eq(schema.tournamentParticipants.tournamentId, tournamentId))
      .orderBy(desc(schema.tournamentParticipants.profit));
    
    
    return participants.map(p => ({
      userId: p.userId,
      profit: Number(p.profit)
    }));
  }
  
  async updateTournamentRankings(tournamentId: number): Promise<void> {
    
    const participants = await db
      .select()
      .from(schema.tournamentParticipants)
      .where(eq(schema.tournamentParticipants.tournamentId, tournamentId))
      .orderBy(desc(schema.tournamentParticipants.profit));
    
    
    for (let i = 0; i < participants.length; i++) {
      await db
        .update(schema.tournamentParticipants)
        .set({ rank: i + 1 })
        .where(
          and(
            eq(schema.tournamentParticipants.tournamentId, tournamentId),
            eq(schema.tournamentParticipants.userId, participants[i].userId)
          )
        );
    }
  }
  
  // CRUD операции для Payeer платежей
  async createPayeerPayment(payment: schema.InsertPayeerPayment): Promise<number> {
    try {
      const [result] = await db.insert(schema.payeerPayments).values({
        userId: payment.userId,
        orderId: payment.orderId,
        amount: payment.amount,
        status: payment.status || 'pending',
        currency: payment.currency || 'USD',
        transactionId: payment.transactionId,
        createdAt: new Date()
      }).returning({ id: schema.payeerPayments.id });
      return result.id;
    } catch (error) {
      console.error('Error creating Payeer payment:', error);
      throw error;
    }
  }

  async getPayeerPayment(id: number): Promise<schema.PayeerPayment | undefined> {
    try {
      const [payment] = await db.select().from(schema.payeerPayments).where(eq(schema.payeerPayments.id, id));
      return payment;
    } catch (error) {
      console.error('Error getting Payeer payment:', error);
      throw error;
    }
  }

  async getPayeerPaymentByOrderId(orderId: string): Promise<schema.PayeerPayment | undefined> {
    try {
      const [payment] = await db.select().from(schema.payeerPayments).where(eq(schema.payeerPayments.orderId, orderId));
      return payment;
    } catch (error) {
      console.error('Error getting Payeer payment by orderId:', error);
      throw error;
    }
  }

  async updatePayeerPayment(id: number, data: Partial<schema.PayeerPayment>): Promise<void> {
    try {
      await db.update(schema.payeerPayments).set(data).where(eq(schema.payeerPayments.id, id));
    } catch (error) {
      console.error('Error updating Payeer payment:', error);
      throw error;
    }
  }

  async getUserPayeerPayments(userId: number): Promise<schema.PayeerPayment[]> {
    try {
      return await db.select().from(schema.payeerPayments).where(eq(schema.payeerPayments.userId, userId));
    } catch (error) {
      console.error('Error getting user Payeer payments:', error);
      throw error;
    }
  }
}


export const databaseStorage = new DatabaseStorage();