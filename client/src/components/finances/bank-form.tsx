import React, { useState } from 'react';
import { formatCurrency } from '@/lib/utils';
import { Check, Info, AlertTriangle } from 'lucide-react';
import { FaUniversity } from 'react-icons/fa';

interface BankFormProps {
  onValidityChange: (isValid: boolean, data: BankData) => void;
}

export interface BankData {
  bank: string;
  accountNumber: string;
  bic: string;
  holderName: string;
}

interface Bank {
  id: string;
  name: string;
  icon: React.ReactNode;
  bic: string;
}

export default function BankForm({ onValidityChange }: BankFormProps) {
  const [selectedBank, setSelectedBank] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [bic, setBic] = useState('');
  const [holderName, setHolderName] = useState('');
  
  
  const [accountNumberValid, setAccountNumberValid] = useState(false);
  const [bicValid, setBicValid] = useState(false);
  const [holderNameValid, setHolderNameValid] = useState(false);
  
  
  const [accountNumberError, setAccountNumberError] = useState('');
  const [bicError, setBicError] = useState('');
  const [holderNameError, setHolderNameError] = useState('');
  
  
  const banks: Bank[] = [
    { id: 'sberbank', name: 'Сбербанк', icon: <FaUniversity className="text-green-500" />, bic: '044525225' },
    { id: 'tinkoff', name: 'Тинькофф', icon: <FaUniversity className="text-yellow-400" />, bic: '044525974' },
    { id: 'vtb', name: 'ВТБ', icon: <FaUniversity className="text-blue-500" />, bic: '044525187' },
    { id: 'alfabank', name: 'Альфа-Банк', icon: <FaUniversity className="text-red-500" />, bic: '044525593' },
    { id: 'raiffeisen', name: 'Райффайзен', icon: <FaUniversity className="text-yellow-500" />, bic: '044525700' },
    { id: 'other', name: 'Другой банк', icon: <FaUniversity className="text-gray-400" />, bic: '' }
  ];
  
  
  const validateAccountNumber = (value: string) => {
    
    const cleanValue = value.replace(/\s/g, '');
    
    
    if (!/^\d{20}$/.test(cleanValue)) {
      setAccountNumberError('Номер счета должен содержать 20 цифр');
      setAccountNumberValid(false);
      return false;
    }
    
    setAccountNumberError('');
    setAccountNumberValid(true);
    return true;
  };
  
  
  const validateBIC = (value: string) => {
    
    const cleanValue = value.replace(/\s/g, '');
    
    
    if (!/^\d{9}$/.test(cleanValue)) {
      setBicError('БИК должен содержать 9 цифр');
      setBicValid(false);
      return false;
    }
    
    setBicError('');
    setBicValid(true);
    return true;
  };
  
  
  const validateHolderName = (value: string) => {
    if (value.trim().length < 3) {
      setHolderNameError('Укажите ФИО получателя полностью');
      setHolderNameValid(false);
      return false;
    }
    
    const namePattern = /^[A-Za-zА-Яа-яЁё\s'-]+$/;
    if (!namePattern.test(value)) {
      setHolderNameError('ФИО содержит недопустимые символы');
      setHolderNameValid(false);
      return false;
    }
    
    setHolderNameError('');
    setHolderNameValid(true);
    return true;
  };
  
  
  const handleAccountNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    
    
    let formattedValue = '';
    for (let i = 0; i < value.length; i++) {
      if (i > 0 && i % 5 === 0) formattedValue += ' ';
      formattedValue += value[i];
    }
    
    setAccountNumber(formattedValue);
    validateAccountNumber(value);
    
    checkFormValidity();
  };
  
  const handleBICChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    setBic(value);
    validateBIC(value);
    
    checkFormValidity();
  };
  
  const handleHolderNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setHolderName(value);
    validateHolderName(value);
    
    checkFormValidity();
  };
  
  
  const handleBankChange = (bankId: string) => {
    setSelectedBank(bankId);
    
    
    const selectedBankInfo = banks.find(b => b.id === bankId);
    if (selectedBankInfo && selectedBankInfo.bic) {
      setBic(selectedBankInfo.bic);
      validateBIC(selectedBankInfo.bic);
    } else if (bankId === 'other') {
      setBic('');
      setBicValid(false);
    }
    
    checkFormValidity();
  };
  
  
  const checkFormValidity = () => {
    const isValid = 
      selectedBank !== '' && 
      accountNumberValid && 
      (selectedBank !== 'other' || bicValid) && 
      holderNameValid;
    
    onValidityChange(isValid, {
      bank: selectedBank,
      accountNumber: accountNumber.replace(/\s/g, ''),
      bic,
      holderName
    });
  };
  
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm text-gray-400">Выберите банк</label>
        <div className="grid grid-cols-3 gap-3">
          {banks.map(bank => (
            <button
              key={bank.id}
              onClick={() => handleBankChange(bank.id)}
              className={`bg-[#1A2023] hover:bg-[#252F33] rounded-lg p-3 flex flex-col items-center justify-center border transition-all ${
                selectedBank === bank.id 
                  ? 'border-[#36DE9A] border-2' 
                  : 'border-[#252F33] hover:border-[#36DE9A]/30'
              }`}
            >
              <div className="w-9 h-9 rounded-full bg-[#252F33] flex items-center justify-center mb-2">
                {bank.icon}
              </div>
              <div className="text-xs font-medium text-center">{bank.name}</div>
            </button>
          ))}
        </div>
      </div>
      
      <div className="space-y-2">
        <label className="text-sm text-gray-400">Номер счета</label>
        <div className="relative">
          <input 
            type="text" 
            placeholder="XXXX XXXX XXXX XXXX XXXX"
            value={accountNumber}
            onChange={handleAccountNumberChange}
            className={`w-full bg-[#1A2023] border ${
              accountNumber && (accountNumberValid 
                ? 'border-[#36DE9A]' 
                : 'border-[#FF5C5C]')
              } rounded-lg px-4 py-3 focus:outline-none`}
            maxLength={24} 
          />
          {accountNumber && (
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              {accountNumberValid 
                ? <Check className="w-4 h-4 text-[#36DE9A]" /> 
                : <AlertTriangle className="w-4 h-4 text-[#FF5C5C]" />
              }
            </div>
          )}
        </div>
        {accountNumberError && (
          <p className="text-xs text-[#FF5C5C] mt-1">{accountNumberError}</p>
        )}
      </div>
      
      {selectedBank === 'other' && (
        <div className="space-y-2">
          <label className="text-sm text-gray-400">БИК банка</label>
          <div className="relative">
            <input 
              type="text" 
              placeholder="XXXXXXXXX"
              value={bic}
              onChange={handleBICChange}
              className={`w-full bg-[#1A2023] border ${
                bic && (bicValid 
                  ? 'border-[#36DE9A]' 
                  : 'border-[#FF5C5C]')
                } rounded-lg px-4 py-3 focus:outline-none`}
              maxLength={9}
            />
            {bic && (
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                {bicValid 
                  ? <Check className="w-4 h-4 text-[#36DE9A]" /> 
                  : <AlertTriangle className="w-4 h-4 text-[#FF5C5C]" />
                }
              </div>
            )}
          </div>
          {bicError && (
            <p className="text-xs text-[#FF5C5C] mt-1">{bicError}</p>
          )}
        </div>
      )}
      
      <div className="space-y-2">
        <label className="text-sm text-gray-400">ФИО получателя</label>
        <div className="relative">
          <input 
            type="text" 
            placeholder="Иванов Иван Иванович"
            value={holderName}
            onChange={handleHolderNameChange}
            className={`w-full bg-[#1A2023] border ${
              holderName && (holderNameValid 
                ? 'border-[#36DE9A]' 
                : 'border-[#FF5C5C]')
              } rounded-lg px-4 py-3 focus:outline-none`}
          />
          {holderName && (
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              {holderNameValid 
                ? <Check className="w-4 h-4 text-[#36DE9A]" /> 
                : <AlertTriangle className="w-4 h-4 text-[#FF5C5C]" />
              }
            </div>
          )}
        </div>
        {holderNameError && (
          <p className="text-xs text-[#FF5C5C] mt-1">{holderNameError}</p>
        )}
      </div>
      
      <div className="p-3 bg-[#1A2023] rounded-lg border border-[#252F33]">
        <div className="flex items-start">
          <Info className="w-4 h-4 text-[#FFD166] mr-2 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-gray-400">
            <p>Вывод средств возможен только на ваши личные счета. ФИО получателя должно совпадать с данными аккаунта.</p>
            <p className="mt-1">Средства будут зачислены в течение 1-3 банковских дней.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
