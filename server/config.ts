
export const config = {
  DATABASE_URL: process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/trading_db",
  USE_DATABASE: true
};
