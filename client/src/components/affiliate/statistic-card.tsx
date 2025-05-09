import React from "react";
import { LucideIcon } from "lucide-react";

type StatisticCardProps = {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  bgColor?: string;
  onChange?: () => void;
};

/**
 * Компонент плашки статистики для реферальной программы
 */
export const StatisticCard = ({
  title,
  value,
  icon: Icon,
  color,
  bgColor = "bg-[#13181A]",
  onChange,
}: StatisticCardProps) => {
  return (
    <div 
      className={`${bgColor} border border-[#1B2123] rounded-lg p-4 flex items-center ${onChange ? 'cursor-pointer hover:border-[#2A3437] transition-colors' : ''}`}
      onClick={onChange}
    >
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