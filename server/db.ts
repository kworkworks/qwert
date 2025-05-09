import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from 'ws';
import * as schema from '@shared/schema';

neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL must be set. Did you forget to provision a database?');
}

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool, { schema });

export const sqlRaw = async (query: string, params?: any[]) => {
  try {
    return await pool.query(query, params);
  } catch (error) {
    console.error('SQL Raw Error:', error);
    throw error;
  }
};

export async function initializeDatabase() {
  try {
    console.log('Checking database connection...');
    const result = await pool.query('SELECT NOW()');
    console.log('Database connected successfully:', result.rows[0].now);

    await db.select().from(schema.users).execute();
    console.log('Schema validated successfully');

  } catch (error) {
    console.error('Database connection error:', error);
    throw error;
  }
}