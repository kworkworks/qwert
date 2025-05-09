import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function ArabicPage() {
  useEffect(() => {
    setUserLanguage('ar');
  }, []);

  return <Redirect to="/" />;
}