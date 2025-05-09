import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function VietnamesePage() {
  useEffect(() => {
    setUserLanguage('vi');
  }, []);

  return <Redirect to="/" />;
}