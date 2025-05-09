import React, { useState } from 'react';
import { FaCreditCard, FaLock } from 'react-icons/fa';
import { Check, Info, AlertTriangle } from 'lucide-react';

interface CardFormProps {
  onValidityChange: (isValid: boolean, cardData: CardData) => void;
}

export interface CardData {
  cardNumber: string;
  expiry: string;
  cvv: string;
  holderName: string;
}

export default function CardForm({ onValidityChange }: CardFormProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [holderName, setHolderName] = useState('');
  
  
  const [cardNumberValid, setCardNumberValid] = useState(false);
  const [expiryValid, setExpiryValid] = useState(false);
  const [cvvValid, setCvvValid] = useState(false);
  const [holderNameValid, setHolderNameValid] = useState(false);
  
  
  const [cardNumberError, setCardNumberError] = useState('');
  const [expiryError, setExpiryError] = useState('');
  const [cvvError, setCvvError] = useState('');
  const [holderNameError, setHolderNameError] = useState('');

  
  const getCardType = (number: string) => {
    const firstDigit = number.charAt(0);
    const firstTwoDigits = number.substring(0, 2);
    const firstFourDigits = number.substring(0, 4);
    
    
    if (firstDigit === '4') return 'visa';
    if (['51', '52', '53', '54', '55'].includes(firstTwoDigits)) return 'mastercard';
    if (['34', '37'].includes(firstTwoDigits)) return 'amex';
    if (['60', '62', '64', '65'].includes(firstTwoDigits)) return 'discover';
    if (firstFourDigits === '2200' || firstFourDigits === '2201' || firstFourDigits === '2202' || firstFourDigits === '2203' || firstFourDigits === '2204') return 'mir';
    
    return '';
  };
  
  
  const formatCardNumber = (value: string) => {
    const digitsOnly = value.replace(/\D/g, '');
    let formattedValue = '';
    
    
    const cardType = getCardType(digitsOnly);
    if (cardType === 'amex') {
      
      for (let i = 0; i < digitsOnly.length; i++) {
        if (i === 4 || i === 10) formattedValue += ' ';
        formattedValue += digitsOnly[i];
      }
    } else {
      
      for (let i = 0; i < digitsOnly.length; i++) {
        if (i > 0 && i % 4 === 0) formattedValue += ' ';
        formattedValue += digitsOnly[i];
      }
    }
    
    return formattedValue;
  };
  
  
  const formatExpiry = (value: string) => {
    const digitsOnly = value.replace(/\D/g, '');
    
    if (digitsOnly.length > 2) {
      return digitsOnly.substring(0, 2) + '/' + digitsOnly.substring(2, 4);
    }
    
    return digitsOnly;
  };
  
  
  const validateCardNumber = (number: string) => {
    const digitsOnly = number.replace(/\D/g, '');
    
    
    if (digitsOnly.length < 13 || digitsOnly.length > 19) {
      setCardNumberError('Номер карты должен содержать от 13 до 19 цифр');
      setCardNumberValid(false);
      return false;
    }
    
    
    let sum = 0;
    let shouldDouble = false;
    
    
    for (let i = digitsOnly.length - 1; i >= 0; i--) {
      let digit = parseInt(digitsOnly.charAt(i));
      
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    
    const isValid = (sum % 10) === 0;
    
    if (!isValid) {
      setCardNumberError('Неверный номер карты');
      setCardNumberValid(false);
      return false;
    }
    
    setCardNumberError('');
    setCardNumberValid(true);
    return true;
  };
  
  
  const validateExpiry = (value: string) => {
    const pattern = /^(0[1-9]|1[0-2])\/([0-9]{2})$/;
    
    if (!pattern.test(value)) {
      setExpiryError('Формат: MM/YY');
      setExpiryValid(false);
      return false;
    }
    
    const [month, year] = value.split('/');
    const expiryDate = new Date(2000 + parseInt(year), parseInt(month), 0);
    const today = new Date();
    
    if (expiryDate < today) {
      setExpiryError('Срок действия истек');
      setExpiryValid(false);
      return false;
    }
    
    setExpiryError('');
    setExpiryValid(true);
    return true;
  };
  
  
  const validateCVV = (value: string) => {
    const cvvPattern = /^[0-9]{3,4}$/;
    
    if (!cvvPattern.test(value)) {
      setCvvError('CVV должен содержать 3 или 4 цифры');
      setCvvValid(false);
      return false;
    }
    
    setCvvError('');
    setCvvValid(true);
    return true;
  };
  
  
  const validateHolderName = (value: string) => {
    if (value.trim().length < 3) {
      setHolderNameError('Укажите полное имя владельца карты');
      setHolderNameValid(false);
      return false;
    }
    
    const namePattern = /^[A-Za-zА-Яа-яЁё\s'-]+$/;
    if (!namePattern.test(value)) {
      setHolderNameError('Имя содержит недопустимые символы');
      setHolderNameValid(false);
      return false;
    }
    
    setHolderNameError('');
    setHolderNameValid(true);
    return true;
  };
  
  
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const formattedValue = formatCardNumber(value);
    setCardNumber(formattedValue);
    validateCardNumber(formattedValue);
    
    checkFormValidity();
  };
  
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const formattedValue = formatExpiry(value);
    setExpiry(formattedValue);
    validateExpiry(formattedValue);
    
    checkFormValidity();
  };
  
  const handleCVVChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').substring(0, 4);
    setCvv(value);
    validateCVV(value);
    
    checkFormValidity();
  };
  
  const handleHolderNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setHolderName(value);
    validateHolderName(value);
    
    checkFormValidity();
  };
  
  
  const checkFormValidity = () => {
    const isValid = cardNumberValid && expiryValid && cvvValid && holderNameValid;
    
    onValidityChange(isValid, {
      cardNumber,
      expiry,
      cvv,
      holderName
    });
  };
  
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm text-gray-400">Номер карты</label>
        <div className="relative">
          <input 
            type="text" 
            placeholder="1234 5678 9012 3456" 
            value={cardNumber}
            onChange={handleCardNumberChange}
            className={`w-full bg-[#1A2023] border ${
              cardNumber && (cardNumberValid 
                ? 'border-[#36DE9A]' 
                : 'border-[#FF5C5C]')
              } rounded-lg px-4 py-3 focus:outline-none`}
            maxLength={23}
          />
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
            {cardNumber && (
              cardNumberValid 
                ? <Check className="w-4 h-4 text-[#36DE9A]" /> 
                : <AlertTriangle className="w-4 h-4 text-[#FF5C5C]" />
            )}
            <FaCreditCard className="text-gray-400" />
          </div>
        </div>
        {cardNumberError && (
          <p className="text-xs text-[#FF5C5C] mt-1">{cardNumberError}</p>
        )}
      </div>
      
      <div className="flex gap-4">
        <div className="space-y-2 flex-1">
          <label className="text-sm text-gray-400">Срок действия</label>
          <div className="relative">
            <input 
              type="text" 
              placeholder="MM/YY" 
              value={expiry}
              onChange={handleExpiryChange}
              className={`w-full bg-[#1A2023] border ${
                expiry && (expiryValid 
                  ? 'border-[#36DE9A]' 
                  : 'border-[#FF5C5C]')
                } rounded-lg px-4 py-3 focus:outline-none`}
              maxLength={5}
            />
            {expiry && (
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                {expiryValid 
                  ? <Check className="w-4 h-4 text-[#36DE9A]" /> 
                  : <AlertTriangle className="w-4 h-4 text-[#FF5C5C]" />
                }
              </div>
            )}
          </div>
          {expiryError && (
            <p className="text-xs text-[#FF5C5C] mt-1">{expiryError}</p>
          )}
        </div>
        
        <div className="space-y-2 flex-1">
          <label className="text-sm text-gray-400">CVV/CVC</label>
          <div className="relative">
            <input 
              type="password" 
              placeholder="***" 
              value={cvv}
              onChange={handleCVVChange}
              className={`w-full bg-[#1A2023] border ${
                cvv && (cvvValid 
                  ? 'border-[#36DE9A]' 
                  : 'border-[#FF5C5C]')
                } rounded-lg px-4 py-3 focus:outline-none`}
              maxLength={4}
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
              {cvv && (
                cvvValid 
                  ? <Check className="w-4 h-4 text-[#36DE9A]" /> 
                  : <AlertTriangle className="w-4 h-4 text-[#FF5C5C]" />
              )}
              <FaLock className="text-gray-400" />
            </div>
          </div>
          {cvvError && (
            <p className="text-xs text-[#FF5C5C] mt-1">{cvvError}</p>
          )}
        </div>
      </div>
      
      <div className="space-y-2">
        <label className="text-sm text-gray-400">Имя владельца</label>
        <div className="relative">
          <input 
            type="text" 
            placeholder="IVAN IVANOV" 
            value={holderName}
            onChange={handleHolderNameChange}
            className={`w-full bg-[#1A2023] border ${
              holderName && (holderNameValid 
                ? 'border-[#36DE9A]' 
                : 'border-[#FF5C5C]')
              } rounded-lg px-4 py-3 focus:outline-none uppercase`}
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
      
      <div className="p-3 bg-[#1A2023] rounded-lg border border-[#252F33] flex items-center">
        <Info className="w-4 h-4 text-[#36DE9A] mr-2 flex-shrink-0" />
        <span className="text-xs text-gray-400">
          Ваши данные защищены. Мы используем шифрование SSL для безопасной передачи информации.
        </span>
      </div>
    </div>
  );
}
