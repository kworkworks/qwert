import React from "react";
import { Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";

type ReferralCodeProps = {
  code: string;
  type: "standard" | "partner" | "agent";
  clicks: number;
  isActive: boolean;
  onShare?: () => void;
};

/**
 * Компонент карточки реферальной ссылки, используемый в системе партнерской программы
 */
export const ReferralLinkCard = ({
  code,
  type,
  clicks,
  isActive,
  onShare,
}: ReferralCodeProps) => {
  const { toast } = useToast();
  const { t } = useLanguage();
  
  const referralLink = `${window.location.origin}/register?ref=${code}`;
  
  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    toast({
      title: t.affiliate.linkCopied,
      description: t.affiliate.linkCopiedDesc,
    });
  };
  
  const openShareDialog = () => {
    if (onShare) {
      onShare();
    } else {
      // Если не передан обработчик, используем нативный API
      if (navigator.share) {
        navigator.share({
          title: t.affiliate.shareTitle,
          text: t.affiliate.shareText,
          url: referralLink,
        });
      } else {
        copyToClipboard();
      }
    }
  };
  
  return (
    <div className="bg-[#13181A] border border-[#1B2123] rounded-lg p-4 mb-4">
      <div className="flex justify-between items-center mb-3">
        <div className="text-white font-medium">
          {type === "standard" ? t.affiliate.standardLink : 
           type === "partner" ? t.affiliate.partnerLink : 
           t.affiliate.agentLink}
        </div>
        <div className="text-sm text-gray-400">
          {t.affiliate.clicks}: {clicks}
        </div>
      </div>
      
      <div className="flex mb-3">
        <div className="bg-[#0C0F10] border border-[#1F2527] rounded flex-grow flex items-center p-2">
          <input 
            type="text" 
            value={referralLink}
            readOnly
            className="bg-transparent border-none outline-none text-gray-300 flex-grow text-sm"
          />
        </div>
        <Button 
          onClick={copyToClipboard}
          className="ml-2 bg-[#1F2527] hover:bg-[#2A3437] text-white"
          size="icon"
          variant="outline"
        >
          <Copy size={16} />
        </Button>
        <Button 
          onClick={openShareDialog}
          className="ml-2 bg-[#1F2527] hover:bg-[#2A3437] text-white"
          size="icon"
          variant="outline"
        >
          <ExternalLink size={16} />
        </Button>
      </div>
      
      <div className="flex justify-between">
        <div className="text-sm text-gray-400">
          {isActive ? (
            <span className="text-green-500">{t.affiliate.active}</span>
          ) : (
            <span className="text-red-500">{t.affiliate.inactive}</span>
          )}
        </div>
        <div className="text-xs text-gray-500">
          {type === "partner" && t.affiliate.partnerCommission}
          {type === "agent" && t.affiliate.agentCommission}
        </div>
      </div>
    </div>
  );
};