import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { X, Settings as SettingsIcon } from 'lucide-react';

interface IndicatorSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeIndicators: string[];
  indicatorSettings: {
    [key: string]: {
      color: string;
      thickness: number;
      opacity: number;
      period?: number;
      source?: string;
      upperBand?: number;
      lowerBand?: number;
      deviation?: number;
    }
  };
  onSettingsChange: (
    indicator: string, 
    settings: { 
      color: string; 
      thickness: number; 
      opacity: number; 
      period?: number;
      source?: string;
      upperBand?: number;
      lowerBand?: number;
      deviation?: number;
    }
  ) => void;
}

export default function IndicatorSettingsModal({
  isOpen,
  onClose,
  activeIndicators,
  indicatorSettings,
  onSettingsChange
}: IndicatorSettingsModalProps) {
  const [selectedIndicator, setSelectedIndicator] = useState<string>(activeIndicators[0] || "");
  const [settings, setSettings] = useState<any>(indicatorSettings[selectedIndicator] || {
    color: '#36DE9A',
    thickness: 2,
    opacity: 1,
    period: 14,
    source: 'close'
  });
  
  
  React.useEffect(() => {
    if (isOpen && activeIndicators.length > 0) {
      try {
        
        const currentIndicator = activeIndicators[0];
        console.log('Открываем настройки индикатора:', currentIndicator);
        
        setSelectedIndicator(currentIndicator);
        
        
        const defaultSettings = {
          color: '#36DE9A',
          thickness: 2,
          opacity: 1,
          period: 14,
          source: 'close'
        };
        
        
        if (currentIndicator && indicatorSettings && indicatorSettings[currentIndicator]) {
          console.log('Найдены существующие настройки для индикатора', currentIndicator);
          setSettings(indicatorSettings[currentIndicator]);
        } else {
          console.log('Применяются настройки по умолчанию для индикатора', currentIndicator);
          setSettings(defaultSettings);
        }
      } catch (error) {
        console.error('Ошибка при инициализации настроек индикатора:', error);
        
        setSettings({
          color: '#36DE9A',
          thickness: 2,
          opacity: 1,
          period: 14,
          source: 'close'
        });
      }
    }
  }, [isOpen, activeIndicators, indicatorSettings]);
  
  
  const handleIndicatorChange = (indicator: string) => {
    setSelectedIndicator(indicator);
    setSettings(indicatorSettings[indicator] || {
      color: '#36DE9A',
      thickness: 2,
      opacity: 1,
      period: 14,
      source: 'close'
    });
  };
  
  const handleSettingChange = (setting: string, value: any) => {
    setSettings((prev: any) => ({
      ...prev,
      [setting]: value
    }));
  };
  
  const handleSave = () => {
    if (selectedIndicator) {
      onSettingsChange(selectedIndicator, settings);
    }
    onClose();
  };
  
  
  if (activeIndicators.length === 0) {
    return null;
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="bg-[#131517] border-[#252F33] text-white max-w-[400px] p-0 overflow-hidden">
        <DialogHeader className="border-b border-[#252F33] p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <SettingsIcon className="w-4 h-4 text-[#36DE9A]" />
              <DialogTitle className="text-sm font-medium">Настройки индикатора</DialogTitle>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-6 w-6 rounded-full hover:bg-[#252F33]"
              onClick={onClose}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="p-4 flex flex-col space-y-4">
          
          <div className="space-y-2">
            <Label className="text-xs text-gray-400">Индикатор</Label>
            <Select 
              value={selectedIndicator} 
              onValueChange={handleIndicatorChange}
            >
              <SelectTrigger className="bg-[#1A2023] border-[#252F33] text-xs">
                <SelectValue placeholder="Выберите индикатор" />
              </SelectTrigger>
              <SelectContent className="bg-[#1A2023] border-[#252F33]">
                {activeIndicators.map(indicator => (
                  <SelectItem key={indicator} value={indicator} className="text-xs">
                    {indicator}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <Tabs defaultValue="appearance" className="w-full">
            <TabsList className="bg-[#1A2023] w-full">
              <TabsTrigger value="appearance" className="text-xs flex-1">Внешний вид</TabsTrigger>
              <TabsTrigger value="parameters" className="text-xs flex-1">Параметры</TabsTrigger>
            </TabsList>
            
            
            <TabsContent value="appearance" className="space-y-4 pt-4">
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-xs text-gray-400">Цвет</Label>
                  <div 
                    className="w-4 h-4 rounded-full" 
                    style={{ backgroundColor: settings.color }}
                  />
                </div>
                <div className="grid grid-cols-8 gap-2">
                  {['#36DE9A', '#FF5C5C', '#5D87FF', '#FFD166', '#EF476F', 
                    '#118AB2', '#06D6A0', '#9B5DE5', '#F15BB5', '#00BBF9'
                  ].map(color => (
                    <button
                      key={color}
                      className={`w-6 h-6 rounded-full ${settings.color === color ? 'ring-2 ring-white' : ''}`}
                      style={{ backgroundColor: color }}
                      onClick={() => handleSettingChange('color', color)}
                    />
                  ))}
                  <input
                    type="color"
                    value={settings.color}
                    onChange={(e) => handleSettingChange('color', e.target.value)}
                    className="w-6 h-6 rounded-full bg-transparent border border-[#252F33]"
                  />
                </div>
              </div>
              
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-xs text-gray-400">Толщина линии</Label>
                  <span className="text-xs">{settings.thickness}</span>
                </div>
                <Slider
                  value={[settings.thickness]}
                  min={1}
                  max={5}
                  step={0.5}
                  onValueChange={([value]) => handleSettingChange('thickness', value)}
                  className="py-1"
                />
              </div>
              
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-xs text-gray-400">Прозрачность</Label>
                  <span className="text-xs">{Math.round(settings.opacity * 100)}%</span>
                </div>
                <Slider
                  value={[settings.opacity * 100]}
                  min={10}
                  max={100}
                  step={5}
                  onValueChange={([value]) => handleSettingChange('opacity', value / 100)}
                  className="py-1"
                />
              </div>
            </TabsContent>
            
            
            <TabsContent value="parameters" className="space-y-4 pt-4">
              
              {settings.period !== undefined && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs text-gray-400">Период</Label>
                    <span className="text-xs">{settings.period}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Slider
                      value={[settings.period]}
                      min={1}
                      max={200}
                      step={1}
                      onValueChange={([value]) => handleSettingChange('period', value)}
                      className="py-1 flex-1"
                    />
                    <Input
                      type="number"
                      value={settings.period}
                      onChange={(e) => handleSettingChange('period', Number(e.target.value))}
                      className="w-16 h-7 text-xs bg-[#1A2023] border-[#252F33]"
                      min={1}
                    />
                  </div>
                </div>
              )}
              
              
              {settings.source !== undefined && (
                <div className="space-y-2">
                  <Label className="text-xs text-gray-400">Источник</Label>
                  <Select 
                    value={settings.source} 
                    onValueChange={(value) => handleSettingChange('source', value)}
                  >
                    <SelectTrigger className="bg-[#1A2023] border-[#252F33] text-xs h-8">
                      <SelectValue placeholder="Выберите источник" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1A2023] border-[#252F33]">
                      <SelectItem value="close" className="text-xs">Цена закрытия</SelectItem>
                      <SelectItem value="open" className="text-xs">Цена открытия</SelectItem>
                      <SelectItem value="high" className="text-xs">Максимум</SelectItem>
                      <SelectItem value="low" className="text-xs">Минимум</SelectItem>
                      <SelectItem value="hl2" className="text-xs">(H+L)/2</SelectItem>
                      <SelectItem value="hlc3" className="text-xs">(H+L+C)/3</SelectItem>
                      <SelectItem value="ohlc4" className="text-xs">(O+H+L+C)/4</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
              
              
              {settings.deviation !== undefined && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs text-gray-400">Отклонение</Label>
                    <span className="text-xs">{settings.deviation}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Slider
                      value={[settings.deviation]}
                      min={0.5}
                      max={5}
                      step={0.1}
                      onValueChange={([value]) => handleSettingChange('deviation', value)}
                      className="py-1 flex-1"
                    />
                    <Input
                      type="number"
                      value={settings.deviation}
                      onChange={(e) => handleSettingChange('deviation', Number(e.target.value))}
                      className="w-16 h-7 text-xs bg-[#1A2023] border-[#252F33]"
                      min={0.1}
                      step={0.1}
                    />
                  </div>
                </div>
              )}
              
              
              {settings.upperBand !== undefined && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs text-gray-400">Верхняя граница</Label>
                    <span className="text-xs">{settings.upperBand}</span>
                  </div>
                  <Slider
                    value={[settings.upperBand]}
                    min={50}
                    max={90}
                    step={5}
                    onValueChange={([value]) => handleSettingChange('upperBand', value)}
                    className="py-1"
                  />
                </div>
              )}
              
              
              {settings.lowerBand !== undefined && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs text-gray-400">Нижняя граница</Label>
                    <span className="text-xs">{settings.lowerBand}</span>
                  </div>
                  <Slider
                    value={[settings.lowerBand]}
                    min={10}
                    max={50}
                    step={5}
                    onValueChange={([value]) => handleSettingChange('lowerBand', value)}
                    className="py-1"
                  />
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
        
        <DialogFooter className="border-t border-[#252F33] p-3 flex-row justify-between">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onClose}
            className="text-xs border-[#252F33] hover:bg-[#252F33] hover:text-white"
          >
            Отмена
          </Button>
          <Button 
            size="sm" 
            onClick={handleSave}
            className="text-xs bg-[#36DE9A] hover:bg-[#1FC17B] text-black"
          >
            Применить
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}