import { db, sqlRaw } from './db';
import * as schema from '@shared/schema';
import { eq, and, sql } from 'drizzle-orm';
import { Asset } from '@shared/schema';

// Адаптер для преобразования полей camelCase в snake_case для работы с БД
// Имена колонок в JavaScript используют camelCase, а в PostgreSQL - snake_case
const mapAssetToDB = (asset: any) => {
  const dbAsset: any = {};

  if (asset.name !== undefined) dbAsset.name = asset.name;
  if (asset.symbol !== undefined) dbAsset.symbol = asset.symbol;
  if (asset.currentPrice !== undefined) {
    dbAsset.current_price = typeof asset.currentPrice === 'number' 
      ? asset.currentPrice.toString() 
      : asset.currentPrice;
  }
  if (asset.isActive !== undefined) dbAsset.is_active = asset.isActive;
  if (asset.type !== undefined) dbAsset.type = asset.type;
  if (asset.category !== undefined) dbAsset.category = asset.category;
  if (asset.iconUrl !== undefined) dbAsset.icon_url = asset.iconUrl;
  if (asset.updatedAt !== undefined) dbAsset.updated_at = asset.updatedAt;

  return dbAsset;
};

// Адаптер для преобразования полей snake_case в camelCase для JavaScript
const mapDBToAsset = (dbAsset: any): Asset => {
  return {
    id: dbAsset.id,
    name: dbAsset.name,
    symbol: dbAsset.symbol,
    currentPrice: dbAsset.current_price,
    isActive: dbAsset.is_active,
    type: dbAsset.type,
    category: dbAsset.category,
    iconUrl: dbAsset.icon_url,
    updatedAt: dbAsset.updated_at
  };
};

/**
 * Сервис для управления активами и валютными парами
 */
export class AssetService {
  /**
   * Получает список всех активов
   * @returns Массив активов
   */
  static async getAllAssets(): Promise<Asset[]> {
    try {
      const assets = await db.select().from(schema.assets);
      return assets.map(mapDBToAsset);
    } catch (error) {
      console.error('Ошибка при получении списка активов:', error);
      return [];
    }
  }

  /**
   * Получает список активных активов, доступных для торговли
   * @returns Массив активных активов
   */
  static async getActiveAssets(): Promise<Asset[]> {
    try {
      return await db.select().from(schema.assets).where(eq(schema.assets.isActive, true));
    } catch (error) {
      console.error('Ошибка при получении списка активных активов:', error);
      return [];
    }
  }

  /**
   * Получает актив по ID
   * @param id ID актива
   * @returns Актив или null если не найден
   */
  static async getAssetById(id: number): Promise<Asset | null> {
    try {
      const asset = await db.query.assets.findFirst({
        where: (assets, { eq }) => eq(assets.id, id)
      });
      return asset || null; // Явно возвращаем null, если актив не найден
    } catch (error) {
      console.error(`Ошибка при получении актива по ID ${id}:`, error);
      return null;
    }
  }

  /**
   * Добавляет новый актив
   * @param assetData Данные нового актива
   * @returns Добавленный актив или null в случае ошибки
   */
  static async addAsset(assetData: {
    name: string;
    symbol: string;
    currentPrice: number | string;
    isActive?: boolean;
    type?: string;
    category?: string;
    iconUrl?: string;
  }): Promise<Asset | null> {
    try {
      // Проверяем, существует ли актив с таким символом
      const existingAsset = await db.query.assets.findFirst({
        where: (assets, { eq }) => eq(assets.symbol, assetData.symbol)
      });

      if (existingAsset) {
        console.error(`Актив с символом ${assetData.symbol} уже существует`);
        return null;
      }

      const [newAsset] = await db.insert(schema.assets).values({
        name: assetData.name,
        symbol: assetData.symbol,
        currentPrice: typeof assetData.currentPrice === 'number' 
          ? assetData.currentPrice.toString() 
          : assetData.currentPrice,
        isActive: assetData.isActive !== undefined ? assetData.isActive : true,
        type: assetData.type || 'forex',
        category: assetData.category,
        iconUrl: assetData.iconUrl,
        updatedAt: new Date()
      }).returning();

      return newAsset;
    } catch (error) {
      console.error('Ошибка при добавлении нового актива:', error);
      return null;
    }
  }

  /**
   * Обновляет актив
   * @param id ID актива
   * @param assetData Новые данные актива
   * @returns Обновленный актив или null в случае ошибки
   */
  static async updateAsset(id: number, assetData: {
    name?: string;
    symbol?: string;
    currentPrice?: number | string;
    isActive?: boolean;
    type?: string;
    category?: string;
    iconUrl?: string;
  }): Promise<Asset | null> {
    try {
      // Проверяем, существует ли актив с указанным ID
      const existingAsset = await this.getAssetById(id);
      if (!existingAsset) {
        console.error(`Актив с ID ${id} не найден`);
        return null;
      }

      // Если обновляется символ, проверяем его уникальность
      if (assetData.symbol && assetData.symbol !== existingAsset.symbol) {
        const symbolExists = await db.query.assets.findFirst({
          where: (assets, { eq }) => eq(assets.symbol, assetData.symbol!)
        });

        if (symbolExists) {
          console.error(`Актив с символом ${assetData.symbol} уже существует`);
          return null;
        }
      }

      // Формируем данные для обновления
      const updateData: any = {
        updatedAt: new Date()
      };

      if (assetData.name !== undefined) updateData.name = assetData.name;
      if (assetData.symbol !== undefined) updateData.symbol = assetData.symbol;
      if (assetData.currentPrice !== undefined) {
        updateData.currentPrice = typeof assetData.currentPrice === 'number' 
          ? assetData.currentPrice.toString() 
          : assetData.currentPrice;
      }
      if (assetData.isActive !== undefined) updateData.isActive = assetData.isActive;
      if (assetData.type !== undefined) updateData.type = assetData.type;
      if (assetData.category !== undefined) updateData.category = assetData.category;
      if (assetData.iconUrl !== undefined) updateData.iconUrl = assetData.iconUrl;

      const [updatedAsset] = await db.update(schema.assets)
        .set(updateData)
        .where(eq(schema.assets.id, id))
        .returning();

      return updatedAsset;
    } catch (error) {
      console.error(`Ошибка при обновлении актива с ID ${id}:`, error);
      return null;
    }
  }

  /**
   * Изменяет статус активности актива
   * @param id ID актива
   * @param isActive Новый статус активности
   * @returns Обновленный актив или null в случае ошибки
   */
  static async toggleAssetActive(id: number, isActive: boolean): Promise<Asset | null> {
    return this.updateAsset(id, { isActive });
  }

  /**
   * Обновляет текущую цену актива
   * @param id ID актива
   * @param price Новая цена
   * @returns Обновленный актив или null в случае ошибки
   */
  static async updateAssetPrice(id: number, price: number | string): Promise<Asset | null> {
    return this.updateAsset(id, { currentPrice: price });
  }

  /**
   * Обновляет цены всех активов с некоторой случайной волатильностью
   * Используется для симуляции реальных рыночных условий
   * @param volatilityPercent Процент волатильности (по умолчанию 0.1%)
   * @returns Количество успешно обновленных активов
   */
  static async updateAllAssetPrices(volatilityPercent: number = 0.1): Promise<number> {
    try {
      // Используем простой SQL запрос с использованием pg
      // Получаем прямой доступ к данным из базы
      const result = await db.execute(sql`SELECT * FROM assets`);
      console.log('Результат запроса:', result);

      // Получаем активы через правильный метод
      const { rows } = result;
      console.log('Получены активы:', JSON.stringify(rows));

      let updatedCount = 0;

      for (const asset of rows) {
        try {
          console.log('Обрабатываем актив:', asset);

          // Генерируем случайное изменение цены в пределах указанной волатильности
          const randomChange = ((Math.random() * 2 - 1) * volatilityPercent) / 100;

          // Используем правильное имя колонки в snake_case
          if (!asset.current_price) {
            console.error(`Отсутствует цена для актива ${asset.symbol}`);
            continue;
          }

          const currentPrice = parseFloat(asset.current_price.toString());
          console.log('Текущая цена:', currentPrice, 'Изменение:', randomChange);

          const newPrice = currentPrice * (1 + randomChange);
          const formattedPrice = newPrice.toFixed(5); // Форматируем цену до 5 знаков после запятой
          console.log('Новая цена:', formattedPrice);

          // Обновляем цену напрямую в БД с использованием функции sqlRaw
          await sqlRaw(
            "UPDATE assets SET current_price = $1, updated_at = $2 WHERE id = $3",
            [formattedPrice, new Date(), asset.id]
          );

          console.log(`Цена актива ${asset.symbol} успешно обновлена:`, formattedPrice);
          updatedCount++;
        } catch (assetError) {
          console.error(`Ошибка при обновлении цены актива ${asset.symbol}:`, assetError);
        }
      }

      return updatedCount;
    } catch (error) {
      console.error('Ошибка при массовом обновлении цен активов:', error);
      return 0;
    }
  }

  /**
   * Удаляет актив по ID
   * @param id ID актива
   * @returns true если актив успешно удален, false в случае ошибки
   */
  static async deleteAsset(id: number): Promise<boolean> {
    try {
      // Проверяем, существуют ли сделки, связанные с этим активом
      const relatedTrades = await db.query.trades.findFirst({
        where: (trades, { eq }) => eq(trades.assetId, id)
      });

      if (relatedTrades) {
        // Если есть связанные сделки, деактивируем актив вместо удаления
        await this.toggleAssetActive(id, false);
        console.log(`Актив с ID ${id} имеет связанные сделки. Актив деактивирован вместо удаления.`);
        return true;
      }

      // Если нет связанных сделок, удаляем актив
      await db.delete(schema.assets).where(eq(schema.assets.id, id));
      return true;
    } catch (error) {
      console.error(`Ошибка при удалении актива с ID ${id}:`, error);
      return false;
    }
  }

  /**
   * Получает список активов определенного типа
   * @param type Тип актива (forex, crypto, stocks, otc, indices, etc.)
   * @param activeOnly Получать только активные активы
   * @returns Массив активов указанного типа
   */
  static async getAssetsByType(type: string, activeOnly: boolean = false): Promise<Asset[]> {
    try {
      if (activeOnly) {
        return await db.query.assets.findMany({
          where: (assets, { eq, and }) => and(
            eq(assets.type, type),
            eq(assets.isActive, true)
          ),
          orderBy: (assets, { asc }) => [asc(assets.name)]
        });
      } else {
        return await db.query.assets.findMany({
          where: (assets, { eq }) => eq(assets.type, type),
          orderBy: (assets, { asc }) => [asc(assets.name)]
        });
      }
    } catch (error) {
      console.error(`Ошибка при получении активов типа ${type}:`, error);
      return [];
    }
  }

  /**
   * Добавляет или обновляет набор активов OTC (внебиржевая торговля)
   * @param otcAssets Массив данных об активах OTC
   * @returns Количество успешно добавленных/обновленных активов
   */
  static async addOrUpdateOTCAssets(otcAssets: {
    name: string;
    symbol: string;
    currentPrice: number | string;
    isActive?: boolean;
    category?: string;
    iconUrl?: string;
  }[]): Promise<number> {
    try {
      let successCount = 0;

      for (const assetData of otcAssets) {
        try {
          // Проверяем, существует ли актив с таким символом
          const existingAsset = await db.query.assets.findFirst({
            where: (assets, { eq }) => eq(assets.symbol, assetData.symbol)
          });

          if (existingAsset) {
            // Если актив существует, обновляем его
            const updated = await this.updateAsset(existingAsset.id, {
              ...assetData,
              type: 'otc' // Всегда устанавливаем тип otc
            });
            if (updated) successCount++;
          } else {
            // Если актив не существует, добавляем новый
            const added = await this.addAsset({
              ...assetData,
              type: 'otc' // Всегда устанавливаем тип otc
            });
            if (added) successCount++;
          }
        } catch (assetError) {
          console.error(`Ошибка при добавлении/обновлении актива OTC ${assetData.symbol}:`, assetError);
        }
      }

      return successCount;
    } catch (error) {
      console.error('Ошибка при массовом добавлении/обновлении активов OTC:', error);
      return 0;
    }
  }

  /**
   * Настраивает автоматическое обновление цен активов с заданным интервалом
   * @param intervalMs Интервал обновления в миллисекундах (по умолчанию 60000, т.е. 1 минута)
   * @param volatilityPercent Процент волатильности (по умолчанию 0.1%)
   * @returns Таймер интервала для возможной остановки
   */
  static setupAutomaticPriceUpdates(intervalMs: number = 60000, volatilityPercent: number = 0.1): NodeJS.Timeout {
    console.log(`Настроено автоматическое обновление цен активов каждые ${intervalMs/1000} секунд с волатильностью ${volatilityPercent}%`);

    // Немедленно запускаем первое обновление
    this.updateAllAssetPrices(volatilityPercent)
      .then(count => console.log(`Обновлены цены ${count} активов`));

    // Настраиваем интервал для обновления цен
    return setInterval(async () => {
      try {
        const updatedCount = await this.updateAllAssetPrices(volatilityPercent);
        console.log(`Обновлены цены ${updatedCount} активов`);
      } catch (error) {
        console.error('Ошибка при автоматическом обновлении цен активов:', error);
      }
    }, intervalMs);
  }
}

// Интервал автоматического обновления цен активов
let priceUpdateInterval: NodeJS.Timeout | null = null;

/**
 * Настраивает автоматическое обновление цен активов
 * @returns Интервал обновления цен
 */
export function setupAssetPriceUpdates(): NodeJS.Timeout {
  // Очищаем предыдущий интервал, если он существует
  if (priceUpdateInterval) {
    clearInterval(priceUpdateInterval);
  }

  // Создаем новый интервал обновления цен
  // 30 секунд интервал с 0.2% волатильностью для более активной торговли
  priceUpdateInterval = AssetService.setupAutomaticPriceUpdates(30000, 0.2);

  return priceUpdateInterval;
}