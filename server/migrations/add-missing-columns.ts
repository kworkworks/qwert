
import { db, sqlRaw } from '../db';

export async function addMissingColumns() {
  console.log('Adding missing columns to tables...');

  try {
    // Add missing columns to users table
    await sqlRaw(`
      DO $$ 
      BEGIN
        BEGIN
          ALTER TABLE users 
            ADD COLUMN today_trades INTEGER DEFAULT 0,
            ADD COLUMN today_wins INTEGER DEFAULT 0,
            ADD COLUMN today_profit DECIMAL(10,2) DEFAULT 0,
            ADD COLUMN public_id TEXT;
        EXCEPTION
          WHEN duplicate_column THEN 
            RAISE NOTICE 'columns already exist';
        END;
      END $$;
    `);

    // Add unique constraint to public_id if it doesn't exist
    await sqlRaw(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 
          FROM pg_constraint 
          WHERE conname = 'users_public_id_unique'
        ) THEN
          ALTER TABLE users ADD CONSTRAINT users_public_id_unique UNIQUE (public_id);
        END IF;
      END $$;
    `);

    console.log('Successfully added missing columns');
  } catch (error) {
    console.error('Error adding missing columns:', error);
    throw error;
  }
}
