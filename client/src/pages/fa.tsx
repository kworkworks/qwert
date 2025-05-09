import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function PersianPage() {
  useEffect(() => {
    setUserLanguage('fa');
  }, []);

  return <Redirect to="/" />;
}