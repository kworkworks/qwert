import { Router } from 'express';
import { z } from 'zod';
import { AssetService } from '../asset-service';
import { asyncHandler } from '../utils/async-handler';
import { checkAdminAuth } from '../middleware/admin-auth';

// Создаем роутер для маршрутов активов
const assetsRouter = Router();

// Получение всех активов (общедоступный маршрут)
assetsRouter.get('/', asyncHandler(async (req, res) => {
  const assets = await AssetService.getAllAssets();
  return res.json(assets);
}));

// Получение только активных активов (общедоступный маршрут)
assetsRouter.get('/active', asyncHandler(async (req, res) => {
  const assets = await AssetService.getActiveAssets();
  return res.json(assets);
}));

// Получение активов определенного типа (общедоступный маршрут)
assetsRouter.get('/type/:type', asyncHandler(async (req, res) => {
  const { type } = req.params;
  const activeOnly = req.query.activeOnly === 'true';
  
  const assets = await AssetService.getAssetsByType(type, activeOnly);
  return res.json(assets);
}));

// Получение актива по ID (общедоступный маршрут)
assetsRouter.get('/:id', asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Некорректный ID актива' });
  }
  
  const asset = await AssetService.getAssetById(id);
  
  if (!asset) {
    return res.status(404).json({ error: 'Актив не найден' });
  }
  
  return res.json(asset);
}));

// Все следующие маршруты требуют прав администратора

// Добавление нового актива
assetsRouter.post('/', checkAdminAuth, asyncHandler(async (req, res) => {
  const assetSchema = z.object({
    name: z.string().min(1, 'Название актива обязательно'),
    symbol: z.string().min(1, 'Символ актива обязателен'),
    currentPrice: z.union([z.number().positive(), z.string()]),
    isActive: z.boolean().optional(),
    type: z.string().optional(),
    category: z.string().optional(),
    iconUrl: z.string().url().optional()
  });
  
  try {
    const validatedData = assetSchema.parse(req.body);
    const newAsset = await AssetService.addAsset(validatedData);
    
    if (!newAsset) {
      return res.status(400).json({ error: 'Не удалось добавить актив. Возможно, актив с таким символом уже существует.' });
    }
    
    return res.status(201).json(newAsset);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    throw error;
  }
}));

// Обновление существующего актива
assetsRouter.put('/:id', checkAdminAuth, asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Некорректный ID актива' });
  }
  
  const assetSchema = z.object({
    name: z.string().min(1).optional(),
    symbol: z.string().min(1).optional(),
    currentPrice: z.union([z.number().positive(), z.string()]).optional(),
    isActive: z.boolean().optional(),
    type: z.string().optional(),
    category: z.string().optional(),
    iconUrl: z.string().url().optional().nullable()
  });
  
  try {
    const validatedData = assetSchema.parse(req.body);
    const updatedAsset = await AssetService.updateAsset(id, validatedData);
    
    if (!updatedAsset) {
      return res.status(404).json({ error: 'Актив не найден или не может быть обновлен' });
    }
    
    return res.json(updatedAsset);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    throw error;
  }
}));

// Включение/отключение актива
assetsRouter.patch('/:id/toggle', checkAdminAuth, asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Некорректный ID актива' });
  }
  
  const { isActive } = req.body;
  
  if (typeof isActive !== 'boolean') {
    return res.status(400).json({ error: 'Параметр isActive должен быть логическим значением (true/false)' });
  }
  
  const updatedAsset = await AssetService.toggleAssetActive(id, isActive);
  
  if (!updatedAsset) {
    return res.status(404).json({ error: 'Актив не найден или не может быть обновлен' });
  }
  
  return res.json(updatedAsset);
}));

// Обновление цены актива
assetsRouter.patch('/:id/price', checkAdminAuth, asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Некорректный ID актива' });
  }
  
  const { price } = req.body;
  
  if (price === undefined || (typeof price !== 'number' && typeof price !== 'string')) {
    return res.status(400).json({ error: 'Некорректная цена актива' });
  }
  
  const updatedAsset = await AssetService.updateAssetPrice(id, price);
  
  if (!updatedAsset) {
    return res.status(404).json({ error: 'Актив не найден или не может быть обновлен' });
  }
  
  return res.json(updatedAsset);
}));

// Массовое добавление OTC активов
assetsRouter.post('/otc/batch', checkAdminAuth, asyncHandler(async (req, res) => {
  const otcAssetsSchema = z.array(
    z.object({
      name: z.string().min(1, 'Название актива обязательно'),
      symbol: z.string().min(1, 'Символ актива обязателен'),
      currentPrice: z.union([z.number().positive(), z.string()]),
      isActive: z.boolean().optional(),
      category: z.string().optional(),
      iconUrl: z.string().optional(),
    })
  );
  
  try {
    const validatedData = otcAssetsSchema.parse(req.body);
    const successCount = await AssetService.addOrUpdateOTCAssets(validatedData);
    
    return res.status(200).json({ 
      success: true,
      message: `Успешно добавлено/обновлено ${successCount} OTC активов`,
      count: successCount
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    throw error;
  }
}));

// Удаление актива
assetsRouter.delete('/:id', checkAdminAuth, asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id);
  
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Некорректный ID актива' });
  }
  
  const success = await AssetService.deleteAsset(id);
  
  if (success) {
    return res.status(200).json({ 
      success: true,
      message: 'Актив успешно удален или деактивирован'
    });
  } else {
    return res.status(500).json({ 
      success: false,
      error: 'Не удалось удалить актив'
    });
  }
}));

export default assetsRouter;
