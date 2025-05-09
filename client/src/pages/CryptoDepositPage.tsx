import React from 'react';
import CryptoDeposit from '@/components/crypto/CryptoDeposit';
import { Helmet } from 'react-helmet';

const CryptoDepositPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Пополнение криптовалютой | Trading Platform</title>
      </Helmet>
      <div className="container py-8">
        <h1 className="text-3xl font-bold mb-6">Пополнение счета</h1>
        <CryptoDeposit />
      </div>
    </>
  );
};

export default CryptoDepositPage;