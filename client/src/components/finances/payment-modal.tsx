import React from 'react';
import { X, ChevronRight, CreditCard, Wallet, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title: string;
  step: number;
  totalSteps: number;
}

export default function PaymentModal({
  isOpen,
  onClose,
  children,
  title,
  step,
  totalSteps
}: PaymentModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div 
        className="bg-[#171E21] rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-[#2A3437] flex items-center justify-between sticky top-0 bg-[#171E21] z-10">
          <h3 className="text-lg font-medium">{title}</h3>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-white rounded-full p-1 hover:bg-[#252F33] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {totalSteps > 1 && (
          <div className="px-5 pt-3 pb-2 flex items-center">
            <div className="flex-1 flex items-center">
              {Array.from({ length: totalSteps }).map((_, index) => (
                <React.Fragment key={index}>
                  <div 
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-300",
                      index < step 
                        ? "bg-[#36DE9A]" 
                        : index === step 
                          ? "bg-[#36DE9A]/50"
                          : "bg-[#252F33]",
                      index === 0 ? "rounded-l-full w-5" : "",
                      index === totalSteps - 1 ? "rounded-r-full w-5" : "",
                      index > 0 && index < totalSteps - 1 ? "w-8" : ""
                    )}
                  />
                  {index < totalSteps - 1 && (
                    <div className="w-1"></div>
                  )}
                </React.Fragment>
              ))}
            </div>
            <div className="pl-4 text-sm text-gray-400">
              Шаг {step + 1}/{totalSteps}
            </div>
          </div>
        )}
        
        <div className="p-5">
          {children}
        </div>
      </div>
    </div>
  );
}

export function PaymentOption({
  icon,
  title,
  description,
  onClick,
  selected,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  onClick: () => void;
  selected?: boolean;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full bg-[#1A2023] hover:bg-[#212A2D] rounded-xl p-4 flex items-center border transition-all group",
        selected ? "border-[#36DE9A] border-2" : "border-[#252F33] hover:border-[#36DE9A]/50",
        className
      )}
    >
      <div className={cn(
        "w-12 h-12 rounded-lg flex items-center justify-center mr-4",
        selected ? "bg-[#36DE9A]/20" : "bg-[#252F33] group-hover:bg-[#2A3437]"
      )}>
        {icon}
      </div>
      <div className="flex-1 text-left">
        <div className="text-base font-medium">{title}</div>
        {description && (
          <div className="text-xs text-gray-400 mt-1">{description}</div>
        )}
      </div>
      <ChevronRight className={cn(
        "w-5 h-5 text-gray-400 transition-transform",
        selected ? "text-[#36DE9A] rotate-90" : "group-hover:translate-x-1"
      )} />
    </button>
  );
}

export function AmountItem({
  amount,
  selected,
  onClick,
}: {
  amount: number;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex-1 min-w-20 rounded-lg p-2.5 transition-all border",
        selected 
          ? "bg-[#36DE9A]/10 border-[#36DE9A] text-[#36DE9A]"
          : "bg-[#1A2023] border-[#252F33] hover:border-[#36DE9A]/30 hover:bg-[#212A2D]"
      )}
    >
      ${amount}
    </button>
  );
}

export function PaymentCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn(
      "bg-[#1A2023] rounded-xl border border-[#252F33] p-4 shadow-sm",
      className
    )}>
      {children}
    </div>
  );
}

export function PaymentButton({
  children,
  onClick,
  disabled,
  variant = "primary",
  icon,
  className,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "outline";
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "w-full rounded-xl py-3.5 px-4 font-medium flex items-center justify-center transition-all",
        variant === "primary" && !disabled && "bg-[#36DE9A] text-black hover:bg-[#2dc987]",
        variant === "secondary" && !disabled && "bg-[#3168D5] text-white hover:bg-[#2857be]",
        variant === "outline" && !disabled && "bg-transparent border border-[#36DE9A] text-[#36DE9A] hover:bg-[#36DE9A]/10",
        disabled && "bg-[#252F33] text-[#728C94] cursor-not-allowed",
        className
      )}
    >
      {children}
      {icon && <div className="ml-2">{icon}</div>}
    </button>
  );
}

export function PaymentStatusIcon({
  type,
  size = "normal",
}: {
  type: "success" | "warning" | "error" | "info" | "loading";
  size?: "small" | "normal" | "large";
}) {
  const sizeClasses = {
    small: "w-8 h-8",
    normal: "w-12 h-12",
    large: "w-16 h-16",
  };
  
  const iconSizes = {
    small: "w-4 h-4",
    normal: "w-6 h-6",
    large: "w-8 h-8",
  };
  
  const iconColors = {
    success: "bg-[#36DE9A]/20 text-[#36DE9A]",
    warning: "bg-[#FFD166]/20 text-[#FFD166]",
    error: "bg-[#FF5C5C]/20 text-[#FF5C5C]",
    info: "bg-[#3168D5]/20 text-[#3168D5]",
    loading: "bg-[#36DE9A]/10 text-[#36DE9A]",
  };
  
  let IconComponent;
  switch (type) {
    case "success":
      IconComponent = () => <svg viewBox="0 0 24 24" fill="none" className={iconSizes[size]}>
        <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>;
      break;
    case "warning":
      IconComponent = () => <svg viewBox="0 0 24 24" fill="none" className={iconSizes[size]}>
        <path d="M12 9V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        <path d="M12 16.01L12.01 15.9989" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        <path d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21Z" stroke="currentColor" strokeWidth="2"/>
      </svg>;
      break;
    case "error":
      IconComponent = () => <svg viewBox="0 0 24 24" fill="none" className={iconSizes[size]}>
        <path d="M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        <path d="M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>;
      break;
    case "info":
      IconComponent = () => <svg viewBox="0 0 24 24" fill="none" className={iconSizes[size]}>
        <path d="M12 8V12M12 16H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21Z" stroke="currentColor" strokeWidth="2"/>
      </svg>;
      break;
    case "loading":
      IconComponent = () => <svg viewBox="0 0 24 24" fill="none" className={`${iconSizes[size]} animate-spin`}>
        <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>;
      break;
  }
  
  return (
    <div className={`${sizeClasses[size]} rounded-full ${iconColors[type]} flex items-center justify-center`}>
      <IconComponent />
    </div>
  );
}