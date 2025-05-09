import React, { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";
import { AffiliateService } from "@/lib/affiliate-service";

type SettingsModalProps = {
  children: React.ReactNode;
};

/**
 * Модальное окно настроек реферальной программы
 */
export const AffiliateSettingsModal = ({ children }: SettingsModalProps) => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [apiKey, setApiKey] = useState("");
  const [notifications, setNotifications] = useState(true);
  const [autoPayouts, setAutoPayouts] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSaveApiKey = async () => {
    if (!apiKey.trim()) {
      toast({
        title: t.affiliate.error,
        description: t.affiliate.apiKeyRequired,
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await AffiliateService.setApiKey(apiKey);
      
      toast({
        title: t.affiliate.success,
        description: t.affiliate.apiKeySaved,
      });
    } catch (error) {
      toast({
        title: t.affiliate.error,
        description: t.affiliate.apiKeyError,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleSaveNotificationSettings = () => {
    toast({
      title: t.affiliate.success,
      description: t.affiliate.settingsSaved,
    });
  };
  
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[500px] bg-[#13181A] border-[#1B2123] text-white">
        <DialogHeader>
          <DialogTitle>{t.affiliate.settingsTitle}</DialogTitle>
          <DialogDescription className="text-gray-400">
            {t.affiliate.settingsDescription}
          </DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="api">
          <TabsList className="grid grid-cols-2 bg-[#0C0F10]">
            <TabsTrigger value="api" className="data-[state=active]:bg-[#1F2527]">
              {t.affiliate.apiSettings}
            </TabsTrigger>
            <TabsTrigger value="notifications" className="data-[state=active]:bg-[#1F2527]">
              {t.affiliate.notificationSettings}
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="api" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="apiKey">{t.affiliate.apiKey}</Label>
              <Input
                id="apiKey"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={t.affiliate.enterApiKey}
                className="bg-[#0C0F10] border-[#1F2527] text-white"
              />
              <p className="text-xs text-gray-400">
                {t.affiliate.apiKeyDescription}
              </p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="autoPayouts">{t.affiliate.autoPayouts}</Label>
                <Switch
                  id="autoPayouts"
                  checked={autoPayouts}
                  onCheckedChange={setAutoPayouts}
                />
              </div>
              <p className="text-xs text-gray-400">
                {t.affiliate.autoPayoutsDescription}
              </p>
            </div>
            
            <Button 
              onClick={handleSaveApiKey} 
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? t.affiliate.saving : t.affiliate.saveApiSettings}
            </Button>
          </TabsContent>
          
          <TabsContent value="notifications" className="space-y-4 mt-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="notifications">{t.affiliate.notificationsEnabled}</Label>
                <Switch
                  id="notifications"
                  checked={notifications}
                  onCheckedChange={setNotifications}
                />
              </div>
              <p className="text-xs text-gray-400">
                {t.affiliate.notificationsDescription}
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="notificationEmail">{t.affiliate.notificationEmail}</Label>
              <Input
                id="notificationEmail"
                type="email"
                placeholder="example@domain.com"
                className="bg-[#0C0F10] border-[#1F2527] text-white"
              />
            </div>
            
            <Button 
              onClick={handleSaveNotificationSettings}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {t.affiliate.saveNotificationSettings}
            </Button>
          </TabsContent>
        </Tabs>
        
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="bg-[#0C0F10] hover:bg-[#1F2527] text-white border-[#1F2527]">
              {t.affiliate.close}
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};