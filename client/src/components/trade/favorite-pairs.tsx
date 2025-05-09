import React from 'react';
import { useTradeStore } from '@/store/trade-store';
import { Asset } from '@/lib/types';
import { X } from 'lucide-react';

export default function FavoritePairs() {
  const { favoriteAssets, assets, selectedAsset, selectAsset, toggleFavoriteAsset } = useTradeStore();
  
  
  const favorites: Asset[] = assets.filter(asset => favoriteAssets.includes(asset.id));
  
  
  if (favorites.length === 0) {
    return (
      <div className="text-xs text-gray-400 italic">
        Добавьте валютные пары в избранное
      </div>
    );
  }

  
  const handleRemove = (e: React.MouseEvent, assetId: string) => {
    e.stopPropagation();
    toggleFavoriteAsset(assetId);
  };

  return (
    <div className="flex items-center space-x-2 overflow-x-auto hide-scrollbar py-1 max-w-[calc(100vw-200px)] md:max-w-[calc(100vw-280px)] xxs:max-w-[calc(100vw-100px)]">
      {favorites.map(asset => (
        <div
          key={asset.id}
          className={`group relative px-3 py-1.5 rounded-lg text-xs flex items-center shadow-md ${
            selectedAsset?.id === asset.id 
              ? 'bg-gradient-to-r from-[#36DE9A]/20 to-[#36DE9A]/10 border border-[#36DE9A]/30 text-[#36DE9A]' 
              : 'bg-gradient-to-r from-[#252F33] to-[#1e2528] border border-[#384145]/50 hover:border-[#384145]'
          }`}
        >
          
          <button
            onClick={() => selectAsset(asset)}
            className="flex items-center"
          >
            <span className="font-medium">{asset.symbol}</span>
          </button>
          
          
          <button
            onClick={(e) => handleRemove(e, asset.id)}
            className="absolute -top-1.5 -right-1.5 bg-[#252F33] border border-[#384145] rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X className="w-3 h-3 text-gray-400 hover:text-white" />
          </button>
        </div>
      ))}
    </div>
  );
}