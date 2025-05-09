import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function ChinesePage() {
  useEffect(() => {
    setUserLanguage('zh');
  }, []);

  return <Redirect to="/" />;
}