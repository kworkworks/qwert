import { db } from "../server/db";
import * as schema from "../shared/schema";
import { sql } from "drizzle-orm";

async function createBackupTables() {
  console.log("Начало создания таблиц для резервного копирования...");
  
  // Создание users_backup
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS users_backup (
        id SERIAL PRIMARY KEY,
        original_user_id INTEGER NOT NULL,
        public_id TEXT NOT NULL,
        username TEXT NOT NULL,
        email TEXT NOT NULL,
        real_balance DECIMAL(10, 2) NOT NULL,
        demo_balance DECIMAL(10, 2) NOT NULL,
        safe_balance DECIMAL(10, 2) NOT NULL,
        total_trades INTEGER NOT NULL,
        success_trades INTEGER NOT NULL,
        total_profit DECIMAL(10, 2) NOT NULL,
        backup_time TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log("✅ Таблица users_backup успешно создана");
  } catch (error) {
    console.error("❌ Ошибка при создании таблицы users_backup:", error);
  }

  // Создание trades_backup
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS trades_backup (
        id SERIAL PRIMARY KEY,
        original_trade_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        asset_id INTEGER NOT NULL,
        asset_name TEXT NOT NULL,
        account_type TEXT NOT NULL,
        direction TEXT NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        open_price DECIMAL(10, 5) NOT NULL,
        close_price DECIMAL(10, 5),
        time_frame TEXT NOT NULL,
        status TEXT NOT NULL,
        profit DECIMAL(10, 2),
        backup_time TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log("✅ Таблица trades_backup успешно создана");
  } catch (error) {
    console.error("❌ Ошибка при создании таблицы trades_backup:", error);
  }

  // Создание trades (если не существует)
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS trades (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        asset_id INTEGER NOT NULL,
        asset_name TEXT NOT NULL,
        account_type TEXT NOT NULL,
        tournament_id INTEGER,
        direction TEXT NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        open_price DECIMAL(10, 5) NOT NULL,
        close_price DECIMAL(10, 5),
        open_time TIMESTAMP,
        time_frame TEXT NOT NULL,
        expiry_time TIMESTAMP NOT NULL,
        status TEXT NOT NULL,
        profit DECIMAL(10, 2),
        price_difference DECIMAL(10, 5),
        is_pending BOOLEAN NOT NULL DEFAULT FALSE,
        pending_type TEXT,
        target_price DECIMAL(10, 5),
        scheduled_time TIMESTAMP,
        take_profit DECIMAL(10, 5),
        stop_loss DECIMAL(10, 5),
        is_copied BOOLEAN NOT NULL DEFAULT FALSE,
        copied_from_user_id INTEGER,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log("✅ Таблица trades успешно создана");
  } catch (error) {
    console.error("❌ Ошибка при создании таблицы trades:", error);
  }

  // Создание assets (если не существует)
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS assets (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        symbol TEXT NOT NULL UNIQUE,
        current_price DECIMAL(10, 5) NOT NULL
      )
    `);
    console.log("✅ Таблица assets успешно создана");
  } catch (error) {
    console.error("❌ Ошибка при создании таблицы assets:", error);
  }

  // Добавление дополнительных полей в users, если они отсутствуют
  try {
    // Проверяем существование колонки real_balance
    const checkRealBalance = await db.execute(sql`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'users' AND column_name = 'real_balance'
    `);
    
    if ((checkRealBalance as any).rows.length === 0) {
      await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS real_balance DECIMAL(10, 2) NOT NULL DEFAULT 10000`);
      console.log("✅ Колонка real_balance добавлена в таблицу users");
    }
    
    // Проверяем существование колонки demo_balance
    const checkDemoBalance = await db.execute(sql`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'users' AND column_name = 'demo_balance'
    `);
    
    if ((checkDemoBalance as any).rows.length === 0) {
      await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS demo_balance DECIMAL(10, 2) NOT NULL DEFAULT 10000`);
      console.log("✅ Колонка demo_balance добавлена в таблицу users");
    }
    
    // Проверяем существование колонки safe_balance
    const checkSafeBalance = await db.execute(sql`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'users' AND column_name = 'safe_balance'
    `);
    
    if ((checkSafeBalance as any).rows.length === 0) {
      await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS safe_balance DECIMAL(10, 2) NOT NULL DEFAULT 0`);
      console.log("✅ Колонка safe_balance добавлена в таблицу users");
    }
    
    // Проверяем существование колонки email
    const checkEmail = await db.execute(sql`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'users' AND column_name = 'email'
    `);
    
    if ((checkEmail as any).rows.length === 0) {
      await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS email TEXT`);
      console.log("✅ Колонка email добавлена в таблицу users");
    }
  } catch (error) {
    console.error("❌ Ошибка при добавлении колонок в таблицу users:", error);
  }

  console.log("Создание таблиц для резервного копирования завершено.");
}

createBackupTables()
  .then(() => {
    console.log("Скрипт успешно выполнен");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Ошибка при выполнении скрипта:", error);
    process.exit(1);
  });