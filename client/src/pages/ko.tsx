import { useEffect } from 'react';
import { Redirect } from 'wouter';
import { setUserLanguage } from '@/lib/i18n';

export default function KoreanPage() {
  useEffect(() => {
    setUserLanguage('ko');
  }, []);

  return <Redirect to="/" />;
}