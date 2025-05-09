import React, { useRef, useState } from 'react';
import { LogIn, User } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import AuthModal from './auth-modal';
import CabinetModal from './cabinet-modal';
import { Button } from '@/components/ui/button';

export default function UserAuthButton() {
  const { isAuthenticated, getUsername, toggleAuthModal, isAuthModalOpen } = useAuthStore();
  const [isCabinetOpen, setIsCabinetOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  
  const handleAuthButtonClick = () => {
    if (isAuthenticated) {
      setIsCabinetOpen(true);
    } else {
      toggleAuthModal(true);
    }
  };
  
  return (
    <>
      <Button
        ref={buttonRef}
        variant="ghost"
        size="sm"
        className="h-9 w-9 px-0 text-[#728C94] hover:text-white hover:bg-[#1F2628]"
        onClick={handleAuthButtonClick}
      >
        {isAuthenticated ? (
          <User size={20} className="text-[#5D87FF]" />
        ) : (
          <LogIn size={20} />
        )}
      </Button>
      
      
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => toggleAuthModal(false)}
        onSuccess={() => {
          toggleAuthModal(false);
          setIsCabinetOpen(true);
        }}
      />
      
      
      <CabinetModal 
        isOpen={isCabinetOpen} 
        onClose={() => setIsCabinetOpen(false)}
        anchorRef={buttonRef}
      />
    </>
  );
}