import React from 'react';
import { useAuth } from "../hooks/use-auth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ReferralStats from "@/components/referral/ReferralStats";
import ReferralCodeGenerator from "@/components/referral/ReferralCodeGenerator";
import ReferralRewardsList from "@/components/referral/ReferralRewardsList";

const ReferralPage: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-yellow-50 border border-yellow-100 p-4 rounded-lg text-yellow-800">
          Для доступа к реферальной программе необходимо авторизоваться
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Реферальная программа</h1>
        <p className="text-gray-500">
          Приглашайте друзей и зарабатывайте на каждой их активности. 
          Получайте 5% от всех прибылей ваших рефералов.
        </p>
      </div>

      <Tabs defaultValue="stats" className="space-y-4">
        <TabsList>
          <TabsTrigger value="stats">Статистика</TabsTrigger>
          <TabsTrigger value="invite">Пригласить друзей</TabsTrigger>
          <TabsTrigger value="rewards">Вознаграждения</TabsTrigger>
        </TabsList>
        
        <TabsContent value="stats" className="space-y-4">
          <ReferralStats userId={user.id} />
        </TabsContent>

        <TabsContent value="invite" className="space-y-4">
          <ReferralCodeGenerator userId={user.id} />
        </TabsContent>

        <TabsContent value="rewards" className="space-y-4">
          <ReferralRewardsList userId={user.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ReferralPage;