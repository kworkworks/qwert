import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function SwahiliPage() {
  useEffect(() => {
    setUserLanguage('sw');
  }, []);

  return <Redirect to="/" />;
}