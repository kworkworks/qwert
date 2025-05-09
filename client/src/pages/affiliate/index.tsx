import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Copy,
  Link,
  Users,
  BarChart3,
  Wallet,
  Gift,
  Trophy,
  ArrowRight,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";

// Типы для реферальной программы
type ReferralCode = {
  id: number;
  code: string;
  type: "standard" | "partner" | "agent";
  clicks: number;
  isActive: boolean;
};

type ReferralUser = {
  id: number;
  username: string;
  registrationDate: string;
  status: "active" | "inactive";
  totalDeposits: number;
  totalTrades: number;
};

type ReferralStatistics = {
  totalReferrals: number;
  activeReferrals: number;
  totalEarnings: string;
  pendingEarnings: string;
  monthlyEarnings: string;
};

// Компонент плашки статистики
const StatisticCard = ({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: string | number;
  icon: any;
  color: string;
}) => {
  return (
    <div className="bg-[#13181A] border border-[#1B2123] rounded-lg p-4 flex items-center">
      <div className={`rounded-full w-10 h-10 flex items-center justify-center mr-4 ${color}`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <div className="text-sm text-gray-400">{title}</div>
        <div className="text-lg font-semibold text-white">{value}</div>
      </div>
    </div>
  );
};

// Компонент для реферальной ссылки
const ReferralLinkCard = ({
  code,
  onClick,
}: {
  code: ReferralCode;
  onClick: () => void;
}) => {
  const { toast } = useToast();
  const { t } = useLanguage();
  
  const referralLink = `${window.location.origin}/register?ref=${code.code}`;
  
  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    toast({
      title: t.affiliate.linkCopied,
      description: t.affiliate.linkCopiedDesc,
    });
  };
  
  return (
    <div className="bg-[#13181A] border border-[#1B2123] rounded-lg p-4 mb-4">
      <div className="flex justify-between items-center mb-3">
        <div className="text-white font-medium">
          {code.type === "standard" ? t.affiliate.standardLink : 
           code.type === "partner" ? t.affiliate.partnerLink : 
           t.affiliate.agentLink}
        </div>
        <div className="text-sm text-gray-400">
          {t.affiliate.clicks}: {code.clicks}
        </div>
      </div>
      
      <div className="bg-[#0C0F10] border border-[#1F2527] rounded flex items-center p-2 mb-3">
        <input 
          type="text" 
          value={referralLink}
          readOnly
          className="bg-transparent border-none outline-none text-gray-300 flex-grow text-sm"
        />
        <button 
          onClick={copyToClipboard}
          className="bg-[#1F2527] hover:bg-[#2A3437] text-white p-2 rounded"
        >
          <Copy size={16} />
        </button>
      </div>
      
      <div className="flex justify-between">
        <div className="text-sm text-gray-400">
          {code.isActive ? (
            <span className="text-green-500">{t.affiliate.active}</span>
          ) : (
            <span className="text-red-500">{t.affiliate.inactive}</span>
          )}
        </div>
        <button 
          onClick={onClick} 
          className="text-blue-400 hover:text-blue-300 text-sm flex items-center"
        >
          {t.affiliate.details} <ArrowRight size={14} className="ml-1" />
        </button>
      </div>
    </div>
  );
};

// Компонент для отображения реферала
const ReferralUserCard = ({ user }: { user: ReferralUser }) => {
  const { t } = useLanguage();
  
  return (
    <div className="bg-[#13181A] border border-[#1B2123] rounded-lg p-4 mb-3">
      <div className="flex justify-between items-center">
        <div className="text-white font-medium">{user.username}</div>
        <div className="text-sm text-gray-400">
          {new Date(user.registrationDate).toLocaleDateString()}
        </div>
      </div>
      
      <div className="my-2 flex items-center">
        <div className={`w-2 h-2 rounded-full mr-2 ${
          user.status === "active" ? "bg-green-500" : "bg-red-500"
        }`}></div>
        <div className="text-sm text-gray-400">
          {user.status === "active" ? t.affiliate.active : t.affiliate.inactive}
        </div>
      </div>
      
      <div className="flex justify-between mt-3">
        <div className="text-sm">
          <span className="text-gray-400">{t.affiliate.deposits}: </span>
          <span className="text-white">${user.totalDeposits}</span>
        </div>
        <div className="text-sm">
          <span className="text-gray-400">{t.affiliate.trades}: </span>
          <span className="text-white">{user.totalTrades}</span>
        </div>
      </div>
    </div>
  );
};

// Главный компонент страницы реферальной программы
const AffiliatePage = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("overview");
  
  // Запрос на получение реферальных кодов
  const { data: codes = [] } = useQuery<ReferralCode[]>({
    queryKey: ["/api/affiliate/codes"],
    enabled: activeTab === "links" || activeTab === "overview",
  });
  
  // Запрос на получение статистики
  const { data: statistics } = useQuery<ReferralStatistics>({
    queryKey: ["/api/affiliate/statistics"],
    enabled: activeTab === "overview",
  });
  
  // Запрос на получение рефералов
  const { data: referrals = [] } = useQuery<ReferralUser[]>({
    queryKey: ["/api/affiliate/referrals"],
    enabled: activeTab === "referrals" || activeTab === "overview",
  });
  
  return (
    <div className="bg-[#0C0F10] min-h-screen">
      <div className="container mx-auto py-6 px-4">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">{t.affiliate.title}</h1>
          <p className="text-gray-400">{t.affiliate.description}</p>
        </div>
        
        {/* Табы */}
        <div className="flex mb-6 border-b border-[#1B2123]">
          <button 
            className={`pb-2 px-4 text-sm font-medium mr-6 ${
              activeTab === "overview" 
                ? "text-blue-400 border-b-2 border-blue-400" 
                : "text-gray-400 hover:text-gray-300"
            }`}
            onClick={() => setActiveTab("overview")}
          >
            {t.affiliate.overview}
          </button>
          <button 
            className={`pb-2 px-4 text-sm font-medium mr-6 ${
              activeTab === "links" 
                ? "text-blue-400 border-b-2 border-blue-400" 
                : "text-gray-400 hover:text-gray-300"
            }`}
            onClick={() => setActiveTab("links")}
          >
            {t.affiliate.links}
          </button>
          <button 
            className={`pb-2 px-4 text-sm font-medium mr-6 ${
              activeTab === "referrals" 
                ? "text-blue-400 border-b-2 border-blue-400" 
                : "text-gray-400 hover:text-gray-300"
            }`}
            onClick={() => setActiveTab("referrals")}
          >
            {t.affiliate.referrals}
          </button>
          <button 
            className={`pb-2 px-4 text-sm font-medium mr-6 ${
              activeTab === "rewards" 
                ? "text-blue-400 border-b-2 border-blue-400" 
                : "text-gray-400 hover:text-gray-300"
            }`}
            onClick={() => setActiveTab("rewards")}
          >
            {t.affiliate.rewards}
          </button>
        </div>
        
        {/* Содержимое вкладки "Обзор" */}
        {activeTab === "overview" && statistics && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              <StatisticCard 
                title={t.affiliate.totalReferrals}
                value={statistics.totalReferrals}
                icon={Users}
                color="bg-blue-600"
              />
              <StatisticCard 
                title={t.affiliate.activeReferrals}
                value={statistics.activeReferrals}
                icon={Trophy}
                color="bg-green-600"
              />
              <StatisticCard 
                title={t.affiliate.totalEarnings}
                value={`$${statistics.totalEarnings}`}
                icon={Wallet}
                color="bg-purple-600"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div>
                <h2 className="text-lg font-medium text-white mb-4">{t.affiliate.yourReferralLinks}</h2>
                {codes.slice(0, 2).map(code => (
                  <ReferralLinkCard 
                    key={code.id} 
                    code={code} 
                    onClick={() => setActiveTab("links")}
                  />
                ))}
                {codes.length > 2 && (
                  <button 
                    onClick={() => setActiveTab("links")}
                    className="text-blue-400 hover:text-blue-300 text-sm flex items-center"
                  >
                    {t.affiliate.viewAllLinks} <ArrowRight size={14} className="ml-1" />
                  </button>
                )}
              </div>
              
              <div>
                <h2 className="text-lg font-medium text-white mb-4">{t.affiliate.recentReferrals}</h2>
                {referrals.slice(0, 3).map(user => (
                  <ReferralUserCard key={user.id} user={user} />
                ))}
                {referrals.length > 3 && (
                  <button 
                    onClick={() => setActiveTab("referrals")}
                    className="text-blue-400 hover:text-blue-300 text-sm flex items-center"
                  >
                    {t.affiliate.viewAllReferrals} <ArrowRight size={14} className="ml-1" />
                  </button>
                )}
              </div>
            </div>
            
            <div className="bg-[#13181A] border border-[#1B2123] rounded-lg p-6">
              <h2 className="text-lg font-medium text-white mb-4">{t.affiliate.earningsSummary}</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <div className="text-gray-400 text-sm mb-1">{t.affiliate.pendingEarnings}</div>
                  <div className="text-xl font-semibold text-white">${statistics.pendingEarnings}</div>
                </div>
                <div>
                  <div className="text-gray-400 text-sm mb-1">{t.affiliate.monthlyEarnings}</div>
                  <div className="text-xl font-semibold text-white">${statistics.monthlyEarnings}</div>
                </div>
                <div>
                  <div className="text-gray-400 text-sm mb-1">{t.affiliate.nextPayoutDate}</div>
                  <div className="text-xl font-semibold text-white">15.05.2025</div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Содержимое вкладки "Ссылки" */}
        {activeTab === "links" && (
          <div>
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-lg font-medium text-white">{t.affiliate.yourReferralLinks}</h2>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm">
                {t.affiliate.createNewLink}
              </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {codes.map(code => (
                <ReferralLinkCard 
                  key={code.id} 
                  code={code} 
                  onClick={() => console.log("View details for code", code.id)}
                />
              ))}
            </div>
          </div>
        )}
        
        {/* Содержимое вкладки "Рефералы" */}
        {activeTab === "referrals" && (
          <div>
            <h2 className="text-lg font-medium text-white mb-4">{t.affiliate.referrals}</h2>
            
            <div className="bg-[#13181A] border border-[#1B2123] rounded-lg p-4 mb-6">
              <div className="flex items-center">
                <input
                  type="text"
                  placeholder={t.affiliate.searchByUsername}
                  className="bg-[#0C0F10] border border-[#1F2527] rounded p-2 text-white text-sm w-full focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
            
            <div>
              {referrals.map(user => (
                <ReferralUserCard key={user.id} user={user} />
              ))}
            </div>
          </div>
        )}
        
        {/* Содержимое вкладки "Вознаграждения" */}
        {activeTab === "rewards" && (
          <div>
            <h2 className="text-lg font-medium text-white mb-4">{t.affiliate.rewardsAndCommissions}</h2>
            
            <div className="bg-[#13181A] border border-[#1B2123] rounded-lg p-6 mb-6">
              <h3 className="text-md font-medium text-white mb-4">{t.affiliate.commissionStructure}</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#0C0F10] border border-[#1F2527] rounded-lg p-4">
                  <div className="text-blue-400 font-medium mb-2">{t.affiliate.registrationBonus}</div>
                  <div className="text-2xl font-bold text-white mb-1">$5</div>
                  <div className="text-sm text-gray-400">{t.affiliate.perRegisteredUser}</div>
                </div>
                
                <div className="bg-[#0C0F10] border border-[#1F2527] rounded-lg p-4">
                  <div className="text-green-400 font-medium mb-2">{t.affiliate.depositCommission}</div>
                  <div className="text-2xl font-bold text-white mb-1">5%</div>
                  <div className="text-sm text-gray-400">{t.affiliate.ofReferralDeposits}</div>
                </div>
                
                <div className="bg-[#0C0F10] border border-[#1F2527] rounded-lg p-4">
                  <div className="text-purple-400 font-medium mb-2">{t.affiliate.tradingCommission}</div>
                  <div className="text-2xl font-bold text-white mb-1">2%</div>
                  <div className="text-sm text-gray-400">{t.affiliate.ofTradingVolume}</div>
                </div>
              </div>
            </div>
            
            <div className="bg-[#13181A] border border-[#1B2123] rounded-lg p-6">
              <h3 className="text-md font-medium text-white mb-4">{t.affiliate.paymentInformation}</h3>
              
              <div className="bg-[#0C0F10] border border-[#1F2527] rounded-lg p-4 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-gray-400">{t.affiliate.minimumPayout}</div>
                  <div className="text-white font-medium">$50</div>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <div className="text-gray-400">{t.affiliate.payoutFrequency}</div>
                  <div className="text-white font-medium">{t.affiliate.monthly}</div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-gray-400">{t.affiliate.payoutMethod}</div>
                  <div className="text-white font-medium">{t.affiliate.tradeBalance}</div>
                </div>
              </div>
              
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm">
                {t.affiliate.requestPayout}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AffiliatePage;