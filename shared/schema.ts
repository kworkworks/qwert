import { pgTable, text, serial, integer, decimal, timestamp, boolean, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enum для криптовалют
export const CRYPTO_CURRENCIES = {
  BTC: 'BTC',
  ETH: 'ETH',
  USDT: 'USDT',
  XRP: 'XRP',
  LTC: 'LTC'
} as const;

// Enum для статусов транзакций
export const TRANSACTION_STATUSES = {
  PENDING: 'pending',
  WAITING: 'waiting',
  CONFIRMING: 'confirming',
  COMPLETED: 'completed',
  FINISHED: 'finished',
  FAILED: 'failed',
  CANCELED: 'canceled',
  REJECTED: 'rejected'
} as const;

// Enum для типов транзакций
export const TRANSACTION_TYPES = {
  DEPOSIT: 'deposit',
  WITHDRAWAL: 'withdrawal',
  TRANSFER: 'transfer',
  REFERRAL: 'referral'
} as const;

// Enum для источников транзакций
export const TRANSACTION_SOURCES = {
  NOWPAYMENTS: 'nowpayments',
  PAYEER: 'payeer',
  CRYPTO: 'crypto',
  SYSTEM: 'system',
  MANUAL: 'manual'
} as const;

// Enum для типов реферальных вознаграждений
export const REFERRAL_REWARD_TYPES = {
  REGISTRATION: 'registration',
  DEPOSIT: 'deposit', 
  TRADE: 'trade',
} as const;

// Enum для типов пользователей в реферальной системе
export const REFERRAL_USER_TYPES = {
  STANDARD: 'standard',
  PARTNER: 'partner',
  AGENT: 'agent',
} as const;


export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  public_id: text("public_id").unique(), // Уникальный ID пользователя для реферальной программы и социальной торговли
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email"), // Email пользователя
  balance: decimal("balance", { precision: 10, scale: 2 }).notNull().default("10000"), // Общий баланс (устаревшее)
  real_balance: decimal("real_balance", { precision: 10, scale: 2 }).notNull().default("0"), // Реальный баланс
  demo_balance: decimal("demo_balance", { precision: 10, scale: 2 }).notNull().default("10000"), // Демо баланс
  safe_balance: decimal("safe_balance", { precision: 10, scale: 2 }).notNull().default("0"), // Безопасный баланс (сейф)
  account_type: text("account_type").notNull().default("standard"), // Тип аккаунта: standard, vip, premium
  is_bot: boolean("is_bot").notNull().default(false), // Флаг бота (не настоящий пользователь)
  is_system_account: boolean("is_system_account").notNull().default(false), // Флаг системного аккаунта
  is_test_account: boolean("is_test_account").notNull().default(false), // Флаг тестового аккаунта
  is_verified: boolean("is_verified").notNull().default(false), // Верифицирован ли пользователь
  active_tournament_id: integer("active_tournament_id"), // ID активного турнира, в котором участвует пользователь
  last_login: timestamp("last_login"), // Время последнего входа

  // Поля статистики
  total_trades: integer("total_trades").notNull().default(0), // Общее количество сделок
  success_trades: integer("success_trades").notNull().default(0), // Успешные сделки
  total_profit: decimal("total_profit", { precision: 10, scale: 2 }).notNull().default("0"), // Общая прибыль
  today_trades: integer("today_trades").default(0), // Сделки за сегодня
  today_wins: integer("today_wins").default(0), // Выигрышные сделки за сегодня
  today_profit: decimal("today_profit", { precision: 10, scale: 2 }).default("0"), // Прибыль за сегодня

  created_at: timestamp("created_at").notNull().defaultNow(),
});


export const assets = pgTable("assets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  symbol: text("symbol").notNull().unique(),
  currentPrice: decimal("current_price", { precision: 10, scale: 5 }).notNull(),
  isActive: boolean("is_active").notNull().default(true), // Доступность актива для торговли
  type: text("type").notNull().default("forex"), // Тип актива: forex, crypto, stocks, otc, indices, etc.
  category: text("category"), // Категория актива для группировки
  iconUrl: text("icon_url"), // URL иконки актива
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});


export const trades = pgTable("trades", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  assetId: integer("asset_id").notNull().references(() => assets.id),
  assetName: text("asset_name").notNull(), // Название актива
  accountType: text("account_type").notNull(), // Тип аккаунта ('real', 'demo', 'tournament')
  tournamentId: integer("tournament_id"), // ID турнира (если сделка в рамках турнира)
  direction: text("direction").notNull(), // 'up' или 'down'
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  openPrice: decimal("open_price", { precision: 10, scale: 5 }).notNull(),
  closePrice: decimal("close_price", { precision: 10, scale: 5 }),
  openTime: timestamp("open_time"), 
  timeFrame: text("time_frame").notNull(),
  expiryTime: timestamp("expiry_time").notNull(),
  status: text("status").notNull(), // 'active', 'win', 'loss', 'pending'
  profit: decimal("profit", { precision: 10, scale: 2 }),
  priceDifference: decimal("price_difference", { precision: 10, scale: 5 }), // Разница в пунктах
  isPending: boolean("is_pending").notNull().default(false),
  pendingType: text("pending_type"), // 'price' или 'time'
  targetPrice: decimal("target_price", { precision: 10, scale: 5 }),
  scheduledTime: timestamp("scheduled_time"),
  takeProfit: decimal("take_profit", { precision: 10, scale: 5 }),
  stopLoss: decimal("stop_loss", { precision: 10, scale: 5 }),
  isCopied: boolean("is_copied").notNull().default(false), // Скопированная сделка
  copiedFromUserId: integer("copied_from_user_id"), // ID пользователя, от которого скопирована
  createdAt: timestamp("created_at").notNull().defaultNow(),
});


export const tournaments = pgTable("tournaments", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  prizePool: decimal("prize_pool", { precision: 10, scale: 2 }).notNull(),
  entryFee: decimal("entry_fee", { precision: 10, scale: 2 }).notNull(),
  maxParticipants: integer("max_participants"),
  status: text("status").notNull(), 
  createdAt: timestamp("created_at").notNull().defaultNow(),
});


export const promoCodes = pgTable("promo_codes", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  discount: decimal("discount", { precision: 5, scale: 2 }).notNull(), 
  validUntil: timestamp("valid_until"),
  usageLimit: integer("usage_limit"),
  usageCount: integer("usage_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});


export const followers = pgTable("followers", {
  id: serial("id").primaryKey(),
  followerId: integer("follower_id").notNull().references(() => users.id),
  followingId: integer("following_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Таблица для сохранения настроек копирования торговли
export const copySettings = pgTable("copy_settings", {
  id: serial("id").primaryKey(),
  followerId: integer("follower_id").notNull().references(() => users.id), // Кто копирует
  followingId: integer("following_id").notNull().references(() => users.id), // Кого копирует
  percentage: integer("percentage").notNull().default(100), // Процент пропорции для копирования сделок
  fixedAmount: decimal("fixed_amount", { precision: 10, scale: 2 }), // Фиксированная сумма для копирования
  maxAmount: decimal("max_amount", { precision: 10, scale: 2 }), // Максимальная сумма сделки
  maxTrades: integer("max_trades"), // Максимальное количество сделок для копирования
  copyAmountType: text("copy_amount_type"), // Тип копирования: процент или фиксированная сумма
  assetFilter: text("asset_filter").array(), // Фильтр активов для копирования
  isActive: boolean("is_active").notNull().default(true), // Активно ли копирование
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Экстренное резервирование данных пользователей
export const usersBackup = pgTable("users_backup", {
  id: serial("id").primaryKey(),
  originalUserId: integer("original_user_id").notNull(), // ID пользователя в основной таблице
  publicId: text("public_id").notNull(), // 8-значный уникальный ID пользователя
  username: text("username").notNull(),
  email: text("email").notNull(),
  realBalance: decimal("real_balance", { precision: 10, scale: 2 }).notNull(),
  demoBalance: decimal("demo_balance", { precision: 10, scale: 2 }).notNull(),
  safeBalance: decimal("safe_balance", { precision: 10, scale: 2 }).notNull(),
  totalTrades: integer("total_trades").notNull(),
  successTrades: integer("success_trades").notNull(),
  totalProfit: decimal("total_profit", { precision: 10, scale: 2 }).notNull(),
  backupTime: timestamp("backup_time").notNull().defaultNow(),
});

// Экстренное резервирование данных сделок
export const tradesBackup = pgTable("trades_backup", {
  id: serial("id").primaryKey(),
  originalTradeId: integer("original_trade_id").notNull(), // ID сделки в основной таблице
  userId: integer("user_id").notNull(),
  assetId: integer("asset_id").notNull(),
  assetName: text("asset_name").notNull(), 
  accountType: text("account_type").notNull(),
  direction: text("direction").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  openPrice: decimal("open_price", { precision: 10, scale: 5 }).notNull(),
  closePrice: decimal("close_price", { precision: 10, scale: 5 }),
  timeFrame: text("time_frame").notNull(),
  status: text("status").notNull(),
  profit: decimal("profit", { precision: 10, scale: 2 }),
  backupTime: timestamp("backup_time").notNull().defaultNow(),
});

// Таблица для реферальных кодов
export const referralCodes = pgTable("referral_codes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id), // ID владельца кода
  code: text("code").notNull().unique(), // Уникальный код партнера
  type: text("type").notNull().default(REFERRAL_USER_TYPES.STANDARD), // Тип реферального кода (standard, partner, agent)
  isActive: boolean("is_active").notNull().default(true), // Активен ли код
  clicks: integer("clicks").notNull().default(0), // Количество кликов по ссылке
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Таблица связей между реферерами и рефералами
export const referrals = pgTable("referrals", {
  id: serial("id").primaryKey(),
  referrerId: integer("referrer_id").notNull().references(() => users.id), // Кто пригласил
  referralId: integer("referral_id").notNull().references(() => users.id), // Кого пригласили
  referralCodeId: integer("referral_code_id").notNull().references(() => referralCodes.id), // Использованный код
  registrationDate: timestamp("registration_date").notNull().defaultNow(), // Дата регистрации
  status: text("status").notNull().default("active"), // Статус: active, inactive
});

// Таблица транзакций для админ-панели
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  user_id: integer("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // deposit, withdrawal, transfer, referral
  amount: text("amount").notNull(), // Сумма транзакции (текстовый формат для совместимости)
  currency: text("currency").notNull(), // USD, BTC, ETH, etc.
  status: text("status").notNull(), // pending, waiting, confirming, completed, finished, failed, canceled, rejected
  source: text("source").notNull(), // nowpayments, payeer, crypto, system, manual
  reference_id: text("reference_id"), // ID транзакции в системе оплаты
  details: text("details"), // Дополнительная информация о транзакции (JSON)
  created_at: timestamp("created_at").notNull().defaultNow(),
  updated_at: timestamp("updated_at").notNull().defaultNow(),
});

// Таблица для реферальных вознаграждений
export const referralRewards = pgTable("referral_rewards", {
  id: serial("id").primaryKey(),
  referrerId: integer("referrer_id").notNull().references(() => users.id), // Кто получает вознаграждение
  referralId: integer("referral_id").notNull().references(() => users.id), // За кого получает вознаграждение
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(), // Сумма вознаграждения
  type: text("type").notNull(), // Тип вознаграждения: registration, deposit, trade
  sourceId: integer("source_id"), // ID источника вознаграждения (ID транзакции или сделки)
  isProcessed: boolean("is_processed").notNull().default(false), // Обработана ли выплата
  processedAt: timestamp("processed_at"), // Время обработки выплаты
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Таблица для статистики реферальной программы
export const referralStatistics = pgTable("referral_statistics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id), // ID пользователя
  totalReferrals: integer("total_referrals").notNull().default(0), // Общее количество приглашенных
  activeReferrals: integer("active_referrals").notNull().default(0), // Активные рефералы
  totalEarnings: decimal("total_earnings", { precision: 10, scale: 2 }).notNull().default("0"), // Общий заработок
  pendingEarnings: decimal("pending_earnings", { precision: 10, scale: 2 }).notNull().default("0"), // Ожидающие выплаты
  monthlyEarnings: decimal("monthly_earnings", { precision: 10, scale: 2 }).notNull().default("0"), // Заработок за текущий месяц
  lastUpdated: timestamp("last_updated").notNull().defaultNow(), // Время последнего обновления
});

// Таблица адресов для криптопополнений
export const cryptoDepositAddresses = pgTable("crypto_deposit_addresses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id), // ID пользователя
  currency: text("currency").notNull(), // Тип криптовалюты (BTC, ETH, USDT, XRP, LTC)
  address: text("address").notNull().unique(), // Адрес кошелька
  createdAt: timestamp("created_at").notNull().defaultNow(),
  lastChecked: timestamp("last_checked").notNull().defaultNow(), // Время последней проверки на наличие новых транзакций
});

// Таблица криптовалютных транзакций
export const cryptoTransactions = pgTable("crypto_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id), // ID пользователя
  currency: text("currency").notNull(), // Тип криптовалюты
  amount: text("amount").notNull(), // Сумма в криптовалюте
  txHash: text("tx_hash").notNull().unique(), // Хеш транзакции
  confirmations: integer("confirmations").notNull().default(0), // Количество подтверждений
  status: text("status").notNull().default(TRANSACTION_STATUSES.PENDING), // Статус транзакции
  depositAddressId: integer("deposit_address_id").notNull().references(() => cryptoDepositAddresses.id), // ID адреса депозита
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Функциональность Binance Pay удалена

// Таблица для платежей через Payeer
export const payeerPayments = pgTable("payeer_payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id), // ID пользователя
  orderId: text("order_id").notNull().unique(), // Уникальный ID заказа в нашей системе
  transactionId: text("transaction_id"), // ID транзакции в системе Payeer (m_operation_id)
  amount: text("amount").notNull(), // Сумма платежа
  currency: text("currency").notNull().default("USD"), // Валюта платежа
  status: text("status").notNull().default("pending"), // Статус платежа: pending, completed, failed
  completedAt: timestamp("completed_at"), // Время завершения платежа
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Статусы платежей NOWPayments
export const NOWPAYMENTS_STATUSES = {
  PENDING: 'pending',
  WAITING: 'waiting',
  CONFIRMING: 'confirming',
  CONFIRMED: 'confirmed',
  SENDING: 'sending',
  PARTIALLY_PAID: 'partially_paid',
  FINISHED: 'finished',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  EXPIRED: 'expired'
} as const;

// Таблица для платежей через NOWPayments
export const nowPaymentsTransactions = pgTable("nowpayments_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id), // ID пользователя
  paymentId: text("payment_id").notNull().unique(), // ID платежа в системе NOWPayments
  orderId: text("order_id").notNull().unique(), // Уникальный ID заказа в нашей системе
  payAmount: text("pay_amount").notNull(), // Сумма платежа в криптовалюте 
  payCurrency: text("pay_currency").notNull(), // Криптовалюта для оплаты
  purchaseAmount: text("purchase_amount").notNull(), // Сумма покупки в USD
  purchaseCurrency: text("purchase_currency").notNull().default("USD"), // Валюта покупки (всегда USD)
  paymentStatus: text("payment_status").notNull().default(NOWPAYMENTS_STATUSES.PENDING), // Статус платежа
  paymentAddress: text("payment_address"), // Адрес платежа
  paymentUrl: text("payment_url"), // URL для оплаты
  ipnCallbackUrl: text("ipn_callback_url"), // URL для уведомлений
  successUrl: text("success_url"), // URL для успешной оплаты
  cancelUrl: text("cancel_url"), // URL для отмены оплаты
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});


export const insertUserSchema = createInsertSchema(users).omit({
  id: true, 
  created_at: true
});

export const insertAssetSchema = createInsertSchema(assets).omit({
  id: true
});

export const insertTradeSchema = createInsertSchema(trades).omit({
  id: true,
  createdAt: true,
  profit: true,
  priceDifference: true,
  isCopied: true,
  copiedFromUserId: true
});

export const insertTournamentSchema = createInsertSchema(tournaments).omit({
  id: true,
  createdAt: true
});

export const insertCopySettingsSchema = createInsertSchema(copySettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  isActive: true
});

export const insertUsersBackupSchema = createInsertSchema(usersBackup).omit({
  id: true,
  backupTime: true
});

export const insertTradesBackupSchema = createInsertSchema(tradesBackup).omit({
  id: true,
  backupTime: true
});

// Схемы для реферальной программы
export const insertReferralCodeSchema = createInsertSchema(referralCodes).omit({
  id: true,
  clicks: true,
  createdAt: true,
  isActive: true
});

export const insertReferralSchema = createInsertSchema(referrals).omit({
  id: true,
  registrationDate: true,
  status: true
});

export const insertReferralRewardSchema = createInsertSchema(referralRewards).omit({
  id: true,
  isProcessed: true,
  processedAt: true,
  createdAt: true
});

export const insertReferralStatisticsSchema = createInsertSchema(referralStatistics).omit({
  id: true,
  lastUpdated: true
});

// Функциональность Binance Pay удалена

// Схемы для криптовалютных таблиц
export const insertCryptoDepositAddressSchema = createInsertSchema(cryptoDepositAddresses).omit({
  id: true,
  createdAt: true,
  lastChecked: true
});

export const insertCryptoTransactionSchema = createInsertSchema(cryptoTransactions).omit({
  id: true,
  confirmations: true,
  status: true,
  createdAt: true,
  updatedAt: true
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertAsset = z.infer<typeof insertAssetSchema>;
export type InsertTrade = z.infer<typeof insertTradeSchema>;
export type InsertTournament = z.infer<typeof insertTournamentSchema>;
export type InsertCopySettings = z.infer<typeof insertCopySettingsSchema>;
export type InsertUsersBackup = z.infer<typeof insertUsersBackupSchema>;
export type InsertTradesBackup = z.infer<typeof insertTradesBackupSchema>;
export type InsertReferralCode = z.infer<typeof insertReferralCodeSchema>;
export type InsertReferral = z.infer<typeof insertReferralSchema>;
export type InsertReferralReward = z.infer<typeof insertReferralRewardSchema>;
export type InsertReferralStatistics = z.infer<typeof insertReferralStatisticsSchema>;

// Определяем таблицу участников турнира
export const tournamentParticipants = pgTable("tournament_participants", {
  id: serial("id").primaryKey(),
  tournamentId: integer("tournament_id").notNull().references(() => tournaments.id),
  userId: integer("user_id").notNull().references(() => users.id),
  profit: decimal("profit", { precision: 10, scale: 2 }).notNull().default("0"),
  rank: integer("rank"),
  joinedAt: timestamp("joined_at").notNull().defaultNow(),
});

// Добавляем определение типа для участников турнира
export type TournamentParticipant = typeof tournamentParticipants.$inferSelect;

export type User = typeof users.$inferSelect;
export type Asset = typeof assets.$inferSelect;
export type Trade = typeof trades.$inferSelect;
export type Tournament = typeof tournaments.$inferSelect;
export type CopySettings = typeof copySettings.$inferSelect;
export type UsersBackup = typeof usersBackup.$inferSelect;
export type TradesBackup = typeof tradesBackup.$inferSelect;
export type ReferralCode = typeof referralCodes.$inferSelect;
export type Referral = typeof referrals.$inferSelect;
export type ReferralReward = typeof referralRewards.$inferSelect;
export type ReferralStatistics = typeof referralStatistics.$inferSelect;


// Функциональность Binance Pay удалена

// Схема для Payeer платежей
export const insertPayeerPaymentSchema = createInsertSchema(payeerPayments).omit({
  id: true,
  createdAt: true,
  completedAt: true
});

export type InsertPayeerPayment = z.infer<typeof insertPayeerPaymentSchema>;
export type PayeerPayment = typeof payeerPayments.$inferSelect;

// Схема транзакций для админ-панели
export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  created_at: true,
  updated_at: true
});

export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;

// Схема для NOWPayments транзакций
export const insertNowPaymentsTransactionSchema = createInsertSchema(nowPaymentsTransactions).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export type InsertNowPaymentsTransaction = z.infer<typeof insertNowPaymentsTransactionSchema>;
export type NowPaymentsTransaction = typeof nowPaymentsTransactions.$inferSelect;

export type CryptoDepositAddress = typeof cryptoDepositAddresses.$inferSelect;
export type CryptoTransaction = typeof cryptoTransactions.$inferSelect;
export type InsertCryptoDepositAddress = z.infer<typeof insertCryptoDepositAddressSchema>;
export type InsertCryptoTransaction = z.infer<typeof insertCryptoTransactionSchema>;