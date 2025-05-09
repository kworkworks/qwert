import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function RomanianPage() {
  useEffect(() => {
    setUserLanguage('ro');
  }, []);

  return <Redirect to="/" />;
}