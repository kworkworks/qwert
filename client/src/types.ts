// Тип для данных графика
export interface ChartData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

// Типы данных для торговли
export type TradeDirection = 'up' | 'down';
export type TradeStatus = 'active' | 'win' | 'loss' | 'pending';
export type TimeFrame = '5s' | '15s' | '30s' | '1m' | '5m' | '15m' | '1h' | '1d';
export type ChartTimeframe = '1m' | '3m' | '5m' | '10m' | '15m' | '30m' | '1h' | '3h' | '6h' | '12h' | '1d';
export type PendingOrderType = 'price' | 'time';

// Расширяем тип Trade из shared/schema.ts
export interface TradeExtended {
  id: string;
  assetId: string;
  assetName: string;
  direction: TradeDirection;
  amount: number;
  openPrice: number;
  closePrice: number | null;
  openTime?: Date;
  timeFrame: string;
  expiryTime: Date;
  status: TradeStatus;
  profit: number | null;
  isPending: boolean;
  pendingType?: PendingOrderType;
  targetPrice?: number;
  scheduledTime?: Date;
  takeProfit?: number;
  stopLoss?: number;
  createdAt: Date;
}

// Типы для работы с индикаторами графика
export interface IndicatorSettings {
  color: string;
  thickness: number | { width: number };
  opacity: number;
  period?: number;
  source?: string;
  upperBand?: number;
  lowerBand?: number;
  deviation?: number;
}