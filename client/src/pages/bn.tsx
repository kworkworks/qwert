import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function BengaliPage() {
  useEffect(() => {
    setUserLanguage('bn');
  }, []);

  return <Redirect to="/" />;
}