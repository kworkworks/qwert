import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function ThaiPage() {
  useEffect(() => {
    setUserLanguage('th');
  }, []);

  return <Redirect to="/" />;
}