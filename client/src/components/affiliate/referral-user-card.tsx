import React from "react";
import { User, Wallet, BarChart } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

type ReferralUserProps = {
  username: string;
  registrationDate: string;
  status: "active" | "inactive";
  totalDeposits: number;
  totalTrades: number;
  onClick?: () => void;
};

/**
 * Компонент карточки реферала, используемый в системе партнерской программы
 */
export const ReferralUserCard = ({
  username,
  registrationDate,
  status,
  totalDeposits,
  totalTrades,
  onClick,
}: ReferralUserProps) => {
  const { t } = useLanguage();
  
  return (
    <div 
      className="bg-[#13181A] border border-[#1B2123] rounded-lg p-4 mb-3 hover:border-[#2A3437] transition-colors cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center mb-3">
        <div className="w-10 h-10 rounded-full bg-[#0C0F10] flex items-center justify-center mr-3">
          <User size={18} className="text-gray-400" />
        </div>
        <div>
          <div className="text-white font-medium">{username}</div>
          <div className="text-xs text-gray-400">
            {new Date(registrationDate).toLocaleDateString()}
          </div>
        </div>
        <div className="ml-auto">
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
            status === "active" 
              ? "bg-green-900/30 text-green-400" 
              : "bg-red-900/30 text-red-400"
          }`}>
            {status === "active" ? t.affiliate.active : t.affiliate.inactive}
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center">
          <div className="mr-2">
            <Wallet size={14} className="text-blue-400" />
          </div>
          <div>
            <div className="text-xs text-gray-400">{t.affiliate.deposits}</div>
            <div className="text-sm text-white">${totalDeposits}</div>
          </div>
        </div>
        
        <div className="flex items-center">
          <div className="mr-2">
            <BarChart size={14} className="text-green-400" />
          </div>
          <div>
            <div className="text-xs text-gray-400">{t.affiliate.trades}</div>
            <div className="text-sm text-white">{totalTrades}</div>
          </div>
        </div>
      </div>
    </div>
  );
};