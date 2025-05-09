import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function HindiPage() {
  useEffect(() => {
    setUserLanguage('hi');
  }, []);

  return <Redirect to="/" />;
}