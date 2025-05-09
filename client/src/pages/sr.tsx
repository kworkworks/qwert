import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function SerbianPage() {
  useEffect(() => {
    setUserLanguage('sr');
  }, []);

  return <Redirect to="/" />;
}