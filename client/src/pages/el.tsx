import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function GreekPage() {
  useEffect(() => {
    setUserLanguage('el');
  }, []);

  return <Redirect to="/" />;
}