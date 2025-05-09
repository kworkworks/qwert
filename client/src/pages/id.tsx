import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function IndonesianPage() {
  useEffect(() => {
    setUserLanguage('id');
  }, []);

  return <Redirect to="/" />;
}