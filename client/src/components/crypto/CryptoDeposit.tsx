import React, { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useTradeStore } from '@/store/trade-store';
import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Copy, Check, AlertCircle, RefreshCw, ExternalLink } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { QRCodeSVG } from 'qrcode.react';
import CryptoTransactionsList from './CryptoTransactionsList';

// Типы криптовалют и транзакций
interface Currency {
  currency: string;
  name: string;
  icon: string;
  min_amount?: number;
}

interface DepositAddress {
  address: string;
  currency: string;
  addressId: number;
}

interface CryptoTransaction {
  id: number;
  currency: string;
  amount: string;
  txHash: string;
  confirmations: number;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
  updatedAt: string;
}

interface CryptoDepositProps {
  selectedInitialCrypto?: string;
}

const CryptoDeposit: React.FC<CryptoDepositProps> = ({ selectedInitialCrypto }) => {
  const { isAuthenticated, user } = useAuthStore();
  const { updateUserBalance } = useTradeStore();
  const [selectedCurrency, setSelectedCurrency] = useState<string>('');
  const [depositAddress, setDepositAddress] = useState<string>('');
  const [addressId, setAddressId] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [depositInProgress, setDepositInProgress] = useState(false);
  const [refreshingTransactions, setRefreshingTransactions] = useState(false);

  // Получение списка поддерживаемых криптовалют
  const { data: currenciesData, isLoading: loadingCurrencies } = useQuery({
    queryKey: ['/api/crypto/supported-currencies'],
    enabled: isAuthenticated,
  });

  // Получение списка транзакций пользователя
  const { 
    data: transactionsData, 
    isLoading: loadingTransactions,
    isError: transactionsError,
    refetch: refetchTransactions 
  } = useQuery({
    queryKey: ['/api/crypto/transactions'],
    enabled: isAuthenticated,
    refetchInterval: 30000, // Автоматически обновляем каждые 30 секунд
  });

  // Типизируем ответы API
  interface TransactionsResponse {
    success: boolean;
    transactions: CryptoTransaction[];
  }
  
  interface CurrenciesResponse {
    success: boolean;
    currencies: Currency[];
  }

  // Извлекаем транзакции из ответа API с правильной типизацией
  const apiTransactionsData = transactionsData as TransactionsResponse | undefined;
  const transactions: CryptoTransaction[] = apiTransactionsData?.success ? 
    (apiTransactionsData.transactions || []) : [];
  
  // Используем поддерживаемые криптовалюты из API с правильной типизацией
  const apiCurrenciesData = currenciesData as CurrenciesResponse | undefined;
  const currencies: Currency[] = apiCurrenciesData?.success ? 
    (apiCurrenciesData.currencies || []) : [
    { currency: 'BTC', name: 'Bitcoin', icon: 'bitcoin' },
    { currency: 'ETH', name: 'Ethereum', icon: 'ethereum' }
  ];
  
  // Выбор валюты без автоматической генерации адреса
  useEffect(() => {
    if (currencies.length > 0 && !selectedCurrency && isAuthenticated) {
      const initialCurrency = selectedInitialCrypto || currencies[0].currency;
      setSelectedCurrency(initialCurrency);
      
      // Проверяем, есть ли уже сохраненный адрес для этой валюты
      checkExistingAddress(initialCurrency);
    }
  }, [currencies, isAuthenticated, selectedInitialCrypto]);

  // Проверка наличия уже созданного адреса для пользователя
  const checkExistingAddress = useCallback((currency: string) => {
    fetch(`/api/crypto/user-address?currency=${currency}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      }
    })
    .then(response => response.json())
    .then(data => {
      console.log('Проверка адреса:', data);
      if (data.success && data.exists && data.address) {
        setDepositAddress(data.address);
        setAddressId(data.addressId);
        console.log('Найден существующий адрес:', data.address);
      } else {
        // Если адрес не существует, очищаем поле адреса, чтобы показать кнопку создания
        setDepositAddress('');
        setAddressId(null);
        console.log('Адрес не найден, требуется генерация');
      }
    })
    .catch(error => {
      console.error('Ошибка при проверке существующего адреса:', error);
      // В случае ошибки также очищаем адрес, чтобы показать кнопку создания
      setDepositAddress('');
      setAddressId(null);
    });
  }, []);

  // Мутация для генерации уникального адреса депозита для пользователя
  const generateAddressMutation = useMutation({
    mutationFn: (currency: string) => {
      return fetch('/api/crypto/generate-address', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({ currency }),
      }).then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json();
      });
    },
    onSuccess: (data) => {
      if (data.success) {
        setDepositAddress(data.address);
        setAddressId(data.addressId);
        toast({
          title: 'Адрес создан',
          description: `Ваш уникальный адрес для ${selectedCurrency} создан и закреплен за вашим аккаунтом.`,
        });
      } else {
        throw new Error(data.error || 'Ошибка генерации адреса');
      }
    },
    onError: (error) => {
      toast({
        title: 'Ошибка генерации адреса',
        description: 'Не удалось создать адрес для депозита. Пожалуйста, попробуйте позже.',
        variant: 'destructive'
      });
      console.error('Error generating address:', error);
    }
  });

  // Выбор валюты
  const handleCurrencySelect = (currency: string) => {
    setSelectedCurrency(currency);
    setDepositAddress('');
    setAddressId(null);
    
    // Проверяем, есть ли уже сохраненный адрес для этой валюты
    checkExistingAddress(currency);
  };
  
  // Запрос на получение адреса
  const handleGetAddress = () => {
    if (!selectedCurrency) return;
    generateAddressMutation.mutate(selectedCurrency);
  };

  // Копирование адреса в буфер обмена
  const copyToClipboard = () => {
    navigator.clipboard.writeText(depositAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    
    toast({
      title: 'Адрес скопирован',
      description: 'Адрес для пополнения скопирован в буфер обмена',
    });
  };

  // Ручное обновление транзакций
  const handleRefreshTransactions = useCallback(async () => {
    setRefreshingTransactions(true);
    await refetchTransactions();
    
    // Обновляем баланс пользователя
    await updateUserBalance();
    
    setTimeout(() => {
      setRefreshingTransactions(false);
    }, 1000);
  }, [refetchTransactions, updateUserBalance]);

  // Проверка наличия новых пополнений и обновление баланса
  useEffect(() => {
    if (transactions.length > 0) {
      // Проверяем, есть ли новые завершенные транзакции
      const completedTransactions = transactions.filter(tx => tx.status === 'completed');
      
      if (completedTransactions.length > 0) {
        // Обновляем баланс пользователя
        updateUserBalance();
      }
    }
  }, [transactions, updateUserBalance]);

  // Установка для автоматического периодического обновления транзакций
  useEffect(() => {
    if (isAuthenticated && depositAddress) {
      // Запускаем периодическую проверку статуса транзакций каждые 30 секунд
      const interval = setInterval(() => {
        refetchTransactions();
      }, 30000);
      
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, depositAddress, refetchTransactions]);

  // Получение URL иконок криптовалют
  const getCryptoIconUrl = (currencyCode: string): string => {
    // Нормализуем код валюты
    const normalizedCode = currencyCode.toLowerCase();
    
    // Если это USDT в какой-то сети, работаем с базовым USDT
    if (normalizedCode.startsWith('usdt_') || normalizedCode.startsWith('usdt')) {
      return 'https://cryptologos.cc/logos/tether-usdt-logo.svg?v=026';
    }
    
    // Карта соответствия кодов валют и их идентификаторов в URL
    const codeMapping: Record<string, string> = {
      'btc': 'bitcoin-btc',
      'eth': 'ethereum-eth',
      'xrp': 'xrp-xrp',
      'ltc': 'litecoin-ltc',
      'sol': 'solana-sol',
      'ton': 'toncoin-ton',
      'doge': 'dogecoin-doge',
      'bnb': 'bnb-bnb',
      'usdc': 'usd-coin-usdc',
      'ada': 'cardano-ada',
      'avax': 'avalanche-avax',
      'dot': 'polkadot-new-dot',
      'matic': 'polygon-matic',
      'link': 'chainlink-link',
      'shib': 'shiba-inu-shib',
      'trx': 'tron-trx',
      'dai': 'multi-collateral-dai-dai',
      'atom': 'cosmos-atom',
      'uni': 'uniswap-uni',
      'etc': 'ethereum-classic-etc',
      'hbar': 'hedera-hbar',
      'icp': 'internet-computer-icp',
      'mkr': 'maker-mkr',
      'zec': 'zcash-zec',
      'vet': 'vechain-vet',
      'ftm': 'fantom-ftm',
      'aave': 'aave-aave',
      'sui': 'sui-sui',
      'ape': 'apecoin-ape',
      'algo': 'algorand-algo'
    };
    
    // Базовый URL для иконок
    const baseUrl = 'https://cryptologos.cc/logos/';
    
    // Определяем идентификатор для URL
    const currId = codeMapping[normalizedCode] || `${normalizedCode}-${normalizedCode}`;
    
    // Формируем полный URL
    return `${baseUrl}${currId}-logo.svg?v=026`;
  };

  // Минимальные суммы для депозита по валютам
  const getMinDepositAmount = (currency: string): string => {
    // Ищем валюту в списке по коду
    const curr = currencies.find(c => c.currency === currency);
    
    // Если есть минимальная сумма и она задана в API, используем её
    if (curr && curr.min_amount) {
      return `${curr.min_amount} ${currency.split('_')[0]}`;
    }
    
    // Иначе используем зашитые значения по умолчанию
    switch (currency) {
      case 'BTC':
        return '0.0005 BTC';
      case 'ETH':
        return '0.01 ETH';
      case 'USDT_ERC20':
      case 'USDT_TRC20':
      case 'USDT_BEP20':
      case 'USDT_SOL':
      case 'USDT_TON':
      case 'USDT':
        return '10 USDT';
      case 'XRP':
        return '20 XRP';
      case 'LTC':
        return '0.1 LTC';
      case 'SOL':
        return '0.1 SOL';
      case 'TON':
        return '1 TON';
      case 'DOGE':
        return '100 DOGE';
      default:
        return '10 USD';
    }
  };

  return (
    <div className="w-full">
      {!isAuthenticated ? (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Требуется авторизация</AlertTitle>
          <AlertDescription>
            Для доступа к функции пополнения необходимо войти в систему.
          </AlertDescription>
        </Alert>
      ) : (
        <>
          <Tabs defaultValue={selectedCurrency || (currencies[0]?.currency)} className="w-full">
            {loadingCurrencies ? (
              <div className="flex items-center justify-center p-4 bg-[#171E21] rounded-lg">
                <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                <span className="text-gray-300">Загрузка доступных криптовалют...</span>
              </div>
            ) : (
              <>
                <div className="mb-6 p-4 bg-[#171E21] rounded-lg border border-[#252F33]">
                  <h3 className="text-lg font-medium mb-3">Выберите криптовалюту для пополнения</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {currencies.map((currency) => {
                      const isSelected = currency.currency === selectedCurrency;
                      const baseCode = currency.currency.split('_')[0];
                      const network = currency.currency.includes('_') ? currency.currency.split('_')[1] : null;
                      
                      return (
                        <button
                          key={currency.currency}
                          onClick={() => handleCurrencySelect(currency.currency)}
                          className={`flex flex-col items-center justify-center p-3 rounded-lg transition-all duration-200 ${isSelected 
                            ? 'bg-[#36DE9A20] border border-[#36DE9A] text-white' 
                            : 'bg-[#13181A] border border-[#252F33] hover:border-[#36DE9A60] text-gray-300'}`}
                        >
                          <div className={`w-12 h-12 flex items-center justify-center p-2 rounded-full mb-2 overflow-hidden ${isSelected ? 'bg-[#36DE9A30]' : 'bg-[#252F3333]'}`}>
                            <img 
                              src={currency.icon || getCryptoIconUrl(currency.currency)}
                              alt={currency.name}
                              className="w-8 h-8 object-contain"
                              onError={(e) => {
                                e.currentTarget.src = getCryptoIconUrl(currency.currency);
                              }}
                            />
                          </div>
                          <span className="font-medium text-sm">{baseCode}</span>
                          {network && (
                            <span className="text-xs text-gray-500 mt-0.5">{network}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
                
                <TabsList className="hidden">  {/* Скрываем оригинальный TabsList, но оставляем для функциональности */}
                  {currencies.map((currency) => (
                    <TabsTrigger
                      key={currency.currency}
                      value={currency.currency}
                    >
                      {currency.currency}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </>
            )}

            {currencies.map((currency) => (
              <TabsContent key={currency.currency} value={currency.currency} className="space-y-4 mt-4">
                <div className="text-center">
                  <p className="text-sm text-gray-400">
                    Отправьте {currency.currency} на адрес ниже для пополнения вашего счета
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Минимальная сумма пополнения: {getMinDepositAmount(currency.currency)}
                  </p>
                </div>

                {generateAddressMutation.isPending && currency.currency === selectedCurrency ? (
                  <div className="flex flex-col items-center justify-center p-6 bg-[#171E21] rounded-lg">
                    <Loader2 className="h-6 w-6 animate-spin mb-3" />
                    <p>Создаем ваш уникальный адрес для депозита...</p>
                  </div>
                ) : depositAddress && currency.currency === selectedCurrency ? (
                  <div className="flex flex-col md:flex-row items-center gap-6 p-4 bg-[#171E21] rounded-lg border border-[#252F33]">
                    <div className="flex-shrink-0 relative">
                      <div className="absolute -top-5 -left-5 w-14 h-14 flex items-center justify-center rounded-full bg-[#171E21] border-4 border-[#171E21] z-10">
                        <img 
                          src={currency.icon || getCryptoIconUrl(currency.currency)}
                          alt={currency.name}
                          className="w-8 h-8 object-contain"
                          onError={(e) => {
                            e.currentTarget.src = getCryptoIconUrl(currency.currency);
                          }}
                        />
                      </div>
                      <div className="bg-white p-3 rounded-lg shadow-[0_0_15px_rgba(54,222,154,0.2)]">
                        <QRCodeSVG
                          value={depositAddress}
                          size={140}
                          level="H"
                          includeMargin={true}
                          className="rounded-md"
                        />
                      </div>
                      <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 bg-[#36DE9A] text-black text-xs font-medium px-3 py-1 rounded-full">
                        {currency.currency.split('_')[0]}
                        {currency.currency.includes('_') && 
                          <span className="ml-1 opacity-75">({currency.currency.split('_')[1]})</span>
                        }
                      </div>
                    </div>
                    <div className="flex-1 space-y-3">
                      <div>
                        <div className="flex justify-between mb-1">
                          <p className="text-sm font-medium text-gray-400">Ваш адрес для пополнения {currency.currency}:</p>
                          <span className="text-xs bg-green-500/20 text-green-500 px-1.5 py-0.5 rounded-md">
                            Активен
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="bg-[#13181A] p-2 rounded-md text-xs break-all text-gray-200">
                            {depositAddress}
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={copyToClipboard}
                            disabled={copied}
                            className="bg-[#252F33] hover:bg-[#333F44] text-white border-[#333F44]"
                          >
                            {copied ? (
                              <Check className="h-4 w-4 text-[#36DE9A]" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                      <Alert className="py-2 bg-[#13181A] border-[#FF5C5C33]">
                        <AlertCircle className="h-4 w-4 text-[#FF5C5C]" />
                        <AlertDescription className="text-xs text-gray-300 ml-2">
                          <strong>Важно:</strong> Отправляйте только {currency.currency.includes('_') ? currency.currency.split('_')[0] : currency.currency} на этот адрес. 
                          {currency.currency.includes('_') && 
                            ` Используйте сеть ${currency.currency.split('_')[1]} для отправки.`} 
                          Отправка других криптовалют или через неправильную сеть может привести к потере средств.
                        </AlertDescription>
                      </Alert>
                      
                      {/* Подтверждения в блокчейне */}
                      <div className="flex items-center gap-2 text-xs text-white bg-[#252F3355] p-2 rounded-md">
                        <div className="flex items-center">
                          <div className="w-3 h-3 rounded-full bg-[#36DE9A] mr-1.5"></div>
                          <span>Прямое отслеживание блокчейна</span>
                        </div>
                        <div className="flex-1 flex justify-end">
                          <a 
                            href={`https://${currency.currency.includes('ETH') ? 'etherscan.io/address/' : 
                                  currency.currency.includes('BTC') ? 'blockchair.com/bitcoin/address/' : 
                                  currency.currency.includes('TRC20') ? 'tronscan.org/#/address/' : 
                                  currency.currency.includes('BEP20') ? 'bscscan.com/address/' : 
                                  'blockchain.com/search?search='}${depositAddress}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center text-[#36DE9A] hover:underline"
                          >
                            <span className="mr-1">Проверить в блокчейне</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                      
                      {/* Информация о депозите и мониторинге */}
                      <div className="text-xs text-gray-400 space-y-1 p-2 bg-[#13181A] rounded-md">
                        <p>• Этот адрес постоянно отслеживается нашей системой напрямую через блокчейн</p>
                        <p>• Транзакция будет автоматически обработана после получения необходимых подтверждений в сети ({currency.currency === 'BTC' ? '3 подтверждения' : currency.currency.includes('ETH') || currency.currency.includes('USDT_ERC20') ? '12 подтверждений' : '3-6 подтверждений'})</p>
                        <p>• Средства будут зачислены на ваш счет сразу после подтверждения транзакции</p>
                        <p>• Время зачисления зависит от загруженности сети {currency.currency.includes('_') ? currency.currency.split('_')[1] : currency.currency}</p>
                      </div>
                      
                      {/* Информация о сети */}
                      {currency.currency.includes('_') && (
                        <div className="text-xs rounded-md p-2 bg-[#36DE9A22] text-[#36DE9A] mt-2">
                          <strong>Сеть:</strong> {currency.currency.split('_')[1]} — убедитесь, что вы отправляете токены через правильную сеть, иначе средства могут быть потеряны.
                        </div>
                      )}
                      
                      {/* Кнопка обновления транзакций */}
                      <Button 
                        onClick={handleRefreshTransactions}
                        disabled={refreshingTransactions}
                        variant="outline"
                        className="w-full bg-[#252F33] hover:bg-[#333F44] text-white border-[#333F44]"
                      >
                        <RefreshCw className={`h-4 w-4 mr-2 ${refreshingTransactions ? 'animate-spin' : ''}`} />
                        {refreshingTransactions ? 'Проверка транзакций...' : 'Проверить поступление платежа'}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-8 bg-gradient-to-b from-[#171E21] to-[#13181A] rounded-lg border border-dashed border-[#252F33] relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-10">
                      <div className="absolute -top-10 -left-10 w-40 h-40 bg-[#36DE9A] rounded-full filter blur-3xl"></div>
                      <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-[#36DE9A] rounded-full filter blur-3xl"></div>
                    </div>
                    
                    <div className="relative flex flex-col items-center">
                      <div className="flex items-center justify-center mb-6 relative">
                        <div className="w-20 h-20 flex items-center justify-center rounded-full bg-[#36DE9A10] border border-[#36DE9A40]">
                          <img 
                            src={currency.icon || getCryptoIconUrl(currency.currency)}
                            alt={currency.name}
                            className="w-10 h-10 object-contain"
                            onError={(e) => {
                              e.currentTarget.src = getCryptoIconUrl(currency.currency);
                            }}
                          />
                        </div>
                        <div className="absolute -right-3 -top-3 w-8 h-8 flex items-center justify-center bg-[#252F33] rounded-full border border-[#36DE9A]">
                          <AlertCircle className="h-4 w-4 text-[#36DE9A]" />
                        </div>
                      </div>
                      
                      <h3 className="text-xl font-medium mb-2 text-white">Получить адрес для {currency.name}</h3>
                      <p className="text-gray-400 text-center mb-6 text-sm max-w-lg">
                        Нажмите кнопку ниже, чтобы получить уникальный адрес для пополнения
                        {currency.currency.includes('_') ? ` через сеть ${currency.currency.split('_')[1]}` : ''}. 
                        Этот адрес будет закреплен за вашим аккаунтом и будет постоянно отслеживаться системой.
                      </p>
                      
                      {/* Информация о безопасности */}
                      <div className="text-xs bg-[#13181A] p-4 rounded-md text-gray-400 mb-5 w-full max-w-lg border border-[#252F33]">
                        <div className="flex items-center mb-2">
                          <div className="w-4 h-4 rounded-full bg-[#36DE9A20] flex items-center justify-center mr-2">
                            <div className="w-2 h-2 rounded-full bg-[#36DE9A]"></div>
                          </div>
                          <p className="font-medium text-gray-300">Информация о безопасности:</p>
                        </div>
                        <ul className="list-none space-y-2 pl-6">
                          <li className="flex items-start">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#36DE9A] mt-1.5 mr-2 flex-shrink-0"></div>
                            <span>Все адреса генерируются индивидуально для каждого пользователя</span>
                          </li>
                          <li className="flex items-start">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#36DE9A] mt-1.5 mr-2 flex-shrink-0"></div>
                            <span>Система напрямую отслеживает все транзакции в блокчейне</span>
                          </li>
                          <li className="flex items-start">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#36DE9A] mt-1.5 mr-2 flex-shrink-0"></div>
                            <span className="text-white font-medium">Минимальная сумма пополнения: <span className="text-[#36DE9A]">{getMinDepositAmount(currency.currency)}</span></span>
                          </li>
                          {currency.currency.includes('_') && (
                            <li className="flex items-start">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#FF5C5C] mt-1.5 mr-2 flex-shrink-0"></div>
                              <span className="text-[#FF5C5C]">Обязательно используйте сеть <strong>{currency.currency.split('_')[1]}</strong> для отправки</span>
                            </li>
                          )}
                        </ul>
                      </div>
                      
                      <Button 
                        onClick={handleGetAddress} 
                        className="bg-[#36DE9A] hover:bg-[#2BC385] text-black font-medium px-6 relative overflow-hidden group"
                      >
                        <span className="absolute inset-0 w-full h-full transition-all duration-300 ease-out transform translate-x-full bg-white opacity-30 group-hover:translate-x-0"></span>
                        <span className="relative flex items-center">
                          <span className="mr-2">Получить адрес для</span>
                          <span className="flex items-center">
                            {currency.currency.split('_')[0]}
                            {currency.currency.includes('_') && 
                              <span className="ml-1 opacity-75">({currency.currency.split('_')[1]})</span>
                            }
                          </span>
                        </span>
                      </Button>
                    </div>
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>

          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <div className="font-medium text-sm">История пополнений</div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleRefreshTransactions}
                disabled={refreshingTransactions}
                className="bg-[#1A2023] hover:bg-[#252F33] text-gray-300 border-[#252F33]"
              >
                <RefreshCw className={`h-4 w-4 mr-1 ${refreshingTransactions ? 'animate-spin' : ''}`} />
                {refreshingTransactions ? 'Обновление...' : 'Обновить'}
              </Button>
            </div>
            
            {loadingTransactions ? (
              <div className="flex items-center justify-center p-8 bg-[#171E21] rounded-lg">
                <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                <span>Загрузка истории транзакций...</span>
              </div>
            ) : transactionsError ? (
              <div className="p-4 flex items-center bg-[#FF5C5C33] text-[#FF5C5C] rounded-md">
                <AlertCircle className="h-5 w-5 mr-2" />
                <span>Не удалось загрузить историю транзакций</span>
              </div>
            ) : transactions.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-[#252F33] rounded-lg bg-[#171E21] relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-5">
                  <div className="absolute top-0 left-0 w-full h-20 bg-gradient-to-b from-[#36DE9A20] to-transparent"></div>
                  <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 w-40 h-40 bg-[#36DE9A] rounded-full filter blur-3xl opacity-10"></div>
                </div>
                
                <div className="relative">
                  {/* Иконки криптовалют */}
                  <div className="flex items-center justify-center mb-4 gap-1">
                    {currencies.slice(0, 5).map((currency, index) => (
                      <div 
                        key={currency.currency}
                        className="w-10 h-10 rounded-full bg-[#13181A] flex items-center justify-center border border-[#252F33]"
                        style={{ marginLeft: index !== 0 ? '-10px' : '0', zIndex: 10 - index }}
                      >
                        <img 
                          src={currency.icon || getCryptoIconUrl(currency.currency)}
                          alt={currency.name}
                          className="w-5 h-5 object-contain"
                        />
                      </div>
                    ))}
                  </div>
                  
                  <h4 className="text-lg font-medium text-white mb-2">У вас пока нет транзакций</h4>
                  <p className="text-gray-400 mb-5">Отправьте любую поддерживаемую криптовалюту на сгенерированный адрес</p>
                  
                  <div className="max-w-md mx-auto text-xs p-3 bg-[#13181A] rounded border border-[#252F33] text-left">
                    <div className="flex items-start mb-2">
                      <div className="w-4 h-4 rounded-full bg-[#36DE9A20] flex items-center justify-center mt-0.5 mr-2 flex-shrink-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#36DE9A]"></div>
                      </div>
                      <p className="text-gray-300">1. Выберите криптовалюту для пополнения и нажмите кнопку "Получить адрес"</p>
                    </div>
                    <div className="flex items-start mb-2">
                      <div className="w-4 h-4 rounded-full bg-[#36DE9A20] flex items-center justify-center mt-0.5 mr-2 flex-shrink-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#36DE9A]"></div>
                      </div>
                      <p className="text-gray-300">2. Отправьте криптовалюту на полученный адрес (учитывайте минимальную сумму)</p>
                    </div>
                    <div className="flex items-start">
                      <div className="w-4 h-4 rounded-full bg-[#36DE9A20] flex items-center justify-center mt-0.5 mr-2 flex-shrink-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#36DE9A]"></div>
                      </div>
                      <p className="text-gray-300">3. Средства будут автоматически зачислены после подтверждения транзакции</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-[#171E21] rounded-lg border border-[#252F33] overflow-hidden">
                <CryptoTransactionsList transactions={transactions} />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default CryptoDeposit;