import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";


neonConfig.webSocketConstructor = ws;


if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}


export const pool = new Pool({ connectionString: process.env.DATABASE_URL });


export const db = drizzle(pool, { schema });

// Добавляем метод для выполнения сырых SQL запросов
export async function sqlRaw(query: string, params?: any[]) {
  return await pool.query(query, params);
}


export async function initializeDatabase() {
  try {
    console.log("Checking if database needs initialization...");
    
    
    const usersCount = await db.select({
      count: schema.users.id
    }).from(schema.users);
    
    
    if (usersCount.length === 0 || usersCount[0].count === 0) {
      console.log("Initializing database with demo data...");
      
      
      // Генерируем уникальный public_id для демо-пользователя
      const publicId = Math.floor(10000000 + Math.random() * 90000000).toString();
      
      await db.insert(schema.users).values([{
        username: "demo",
        password: "demo123",
        public_id: publicId,
        email: "demo@example.com",
        balance: "10000",
        real_balance: "0",
        demo_balance: "10000",
        safe_balance: "0",
        account_type: "standard",
        is_verified: false,
        is_bot: false,
        total_trades: 0,
        success_trades: 0,
        total_profit: "0",
        today_trades: 0,
        today_wins: 0,
        today_profit: "0",
        created_at: new Date(),
        last_login: new Date()
      }]);
      
      
      const assets = [
        { name: "Euro/US Dollar", symbol: "EUR/USD", currentPrice: "1.0873" },
        { name: "British Pound/Japanese Yen", symbol: "GBP/JPY", currentPrice: "185.721" },
        { name: "US Dollar/Japanese Yen", symbol: "USD/JPY", currentPrice: "140.342" },
        { name: "Bitcoin/US Dollar", symbol: "BTC/USD", currentPrice: "65432.10" }
      ];
      
      for (const asset of assets) {
        await db.insert(schema.assets).values([asset]);
      }
      
      console.log("Database initialized successfully!");
    } else {
      console.log("Database already initialized, skipping initialization.");
    }
  } catch (error) {
    console.error("Error initializing database:", error);
    throw error;
  }
}