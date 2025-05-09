import React from 'react';
import { Info } from 'lucide-react';

export default function DemoAccountHeader() {
  return (
    <div className="bg-[#FFD166]/10 border-b border-[#FFD166]/20 py-1.5 px-3 md:px-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-[#FFD166] rounded-full w-4 h-4 flex items-center justify-center">
            <Info className="text-black w-3 h-3" />
          </div>
          <span className="text-[#FFD166] text-xs md:text-sm font-medium">
            Демо-режим: Вы торгуете на виртуальные средства
          </span>
        </div>
        <div className="hidden md:block">
          <span className="text-gray-400 text-xs">
            Результаты торговли в демо-режиме могут отличаться от реальной торговли.
          </span>
        </div>
      </div>
    </div>
  );
}