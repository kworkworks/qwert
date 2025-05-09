import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, CheckCircle, AlertCircle, Clock, ExternalLink, Link2, Eye } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useAuthStore } from '@/store/auth-store';
import { toast } from '@/hooks/use-toast';
import PaymentDetailsModal from '../finances/PaymentDetailsModal';

export interface CryptoTransaction {
  id: number;
  currency: string;
  amount: string;
  txHash: string;
  confirmations: number;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
  updatedAt: string;
  orderId?: string; // ID заказа, который будет использоваться для получения деталей платежа
}

interface CryptoTransactionsListProps {
  transactions?: CryptoTransaction[];
}

// Получение URL иконок криптовалют
const getCryptoIconUrl = (currencyCode: string): string => {
  // Нормализуем код валюты
  const normalizedCode = currencyCode.split('_')[0].toLowerCase();
  
  // Если это USDT в какой-то сети, работаем с базовым USDT
  if (normalizedCode.startsWith('usdt')) {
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

// Форматирование валюты и суммы
const formatCurrency = (amount: string, currency: string) => {
  const formattedAmount = parseFloat(amount).toFixed(
    ['BTC', 'ETH', 'LTC', 'XRP', 'SOL', 'TON', 'DOGE'].includes(currency.split('_')[0]) ? 8 : 2
  );
  
  // Для USDT на разных сетях показываем просто USDT
  const displayCurrency = currency.startsWith('USDT_') ? 'USDT' : currency.toUpperCase();
  
  return `${formattedAmount} ${displayCurrency}`;
};

const CryptoTransactionsList: React.FC<CryptoTransactionsListProps> = ({ transactions: propTransactions }) => {
  const { isAuthenticated, user } = useAuthStore();
  const [isPaymentDetailsOpen, setIsPaymentDetailsOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | undefined>();

  // Запрос на получение реальных транзакций пользователя если они не переданы из props
  const { data, isLoading, isError } = useQuery({
    queryKey: ['/api/crypto/transactions'],
    enabled: isAuthenticated && !propTransactions,
  });
  
  // Функция открытия модального окна с деталями платежа
  const openPaymentDetails = (orderId: string | undefined) => {
    if (!orderId) return; // Не открываем модальное окно, если нет orderId
    
    setSelectedOrderId(orderId);
    setIsPaymentDetailsOpen(true);
  };
  
  // Закрытие модального окна
  const closePaymentDetails = () => {
    setIsPaymentDetailsOpen(false);
  };

  // Обрабатываем ошибки загрузки
  React.useEffect(() => {
    if (isError) {
      toast({
        title: 'Ошибка загрузки транзакций',
        description: 'Не удалось получить данные о ваших транзакциях',
        variant: 'destructive'
      });
    }
  }, [isError]);

  // Типизируем ответ API
  interface ApiResponse {
    success: boolean;
    transactions?: CryptoTransaction[];
  }

  // Используем только транзакции из ответа API, убираем демо-данные
  const apiData = data as ApiResponse | undefined;
  const transactions: CryptoTransaction[] = propTransactions || 
    (apiData?.success && apiData.transactions ? apiData.transactions : []);

  // Если данные загружаются и нет данных в пропсах
  if (isLoading && !propTransactions) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="mr-2 h-6 w-6 animate-spin" />
        <span>Загрузка транзакций...</span>
      </div>
    );
  }

  // Если произошла ошибка и нет данных в пропсах
  if (isError && !propTransactions) {
    return (
      <div className="p-4 flex items-center bg-[#FF5C5C33] text-[#FF5C5C] rounded-md">
        <AlertCircle className="h-5 w-5 mr-2" />
        <span>Не удалось загрузить историю транзакций</span>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="p-6 text-center border border-dashed border-[#252F33] rounded-lg">
        <p className="text-gray-500">У вас пока нет транзакций пополнения криптовалютой</p>
      </div>
    );
  }

  return (
    <>
      <Table className="bg-[#171E21]">
        <TableCaption className="text-gray-400">История пополнений криптовалютой</TableCaption>
        <TableHeader className="bg-[#13181A]">
          <TableRow>
            <TableHead className="text-gray-400">Дата</TableHead>
            <TableHead className="text-gray-400">Валюта</TableHead>
            <TableHead className="text-gray-400">Сумма</TableHead>
            <TableHead className="text-gray-400">Статус</TableHead>
            <TableHead className="text-gray-400">Подтверждения</TableHead>
            <TableHead className="text-right text-gray-400">Действия</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((tx) => (
            <TableRow 
              key={tx.id} 
              className="hover:bg-[#1A2023] border-b border-[#252F33] cursor-pointer"
              onClick={() => {
                // Если в транзакции есть orderId, открываем детали
                if (tx.orderId) {
                  openPaymentDetails(tx.orderId);
                }
              }}
            >
              <TableCell className="font-medium text-gray-300">
                {formatDistanceToNow(new Date(tx.createdAt), { addSuffix: true, locale: ru })}
              </TableCell>
              <TableCell className="text-gray-300">
                <div className="flex items-center gap-1.5">
                  <img 
                    src={getCryptoIconUrl(tx.currency)} 
                    alt={tx.currency} 
                    className="w-5 h-5 object-contain"
                    onError={(e) => {
                      // Если иконка недоступна, скрываем её
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <span>
                    {tx.currency.startsWith('USDT_') 
                      ? <>
                          <span>USDT</span>
                          <span className="text-xs text-gray-400 ml-1">{tx.currency.split('_')[1]}</span>
                        </>
                      : tx.currency.toUpperCase()}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <span className={`font-medium ${tx.status === 'completed' ? 'text-green-500' : 'text-gray-300'}`}>
                  {formatCurrency(tx.amount, tx.currency)}
                </span>
              </TableCell>
              <TableCell>
                <StatusBadge status={tx.status} />
              </TableCell>
              <TableCell>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center">
                        {tx.status === 'pending' ? (
                          <div className="flex items-center">
                            <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse mr-1.5"></div>
                            <span className="text-yellow-500">{tx.confirmations} / {tx.currency.includes('ETH') || tx.currency.includes('USDT_ERC20') ? '12' : '3'}</span>
                          </div>
                        ) : tx.status === 'completed' ? (
                          <div className="flex items-center">
                            <div className="w-2 h-2 rounded-full bg-green-500 mr-1.5"></div>
                            <span className="text-green-500">Подтверждено</span>
                          </div>
                        ) : (
                          <span className="text-red-500">{tx.confirmations}</span>
                        )}
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>
                        {tx.status === 'pending' 
                          ? `Транзакция подтверждается в блокчейне. Текущие подтверждения: ${tx.confirmations}` 
                          : tx.status === 'completed'
                          ? 'Транзакция полностью подтверждена в блокчейне и средства зачислены'
                          : 'Произошла ошибка при обработке транзакции'}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end space-x-2">
                  {tx.orderId && (
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation(); // Предотвращаем всплытие события клика по строке
                        openPaymentDetails(tx.orderId);
                      }}
                      className="h-8 w-8 text-cyan-500 hover:text-cyan-400 hover:bg-[#252F33]"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  )}
                  {tx.txHash && (
                    <a 
                      href={`https://${
                        tx.currency.includes('ETH') || tx.currency.includes('USDT_ERC20') ? 'etherscan.io/tx/' : 
                        tx.currency.includes('BTC') ? 'blockchair.com/bitcoin/transaction/' : 
                        tx.currency.includes('USDT_TRC20') ? 'tronscan.org/#/transaction/' : 
                        tx.currency.includes('USDT_BEP20') ? 'bscscan.com/tx/' : 
                        'blockchain.com/search?search='
                      }${tx.txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()} // Предотвращаем всплытие события клика по строке
                      className="inline-flex items-center justify-center h-8 w-8 text-cyan-500 hover:text-cyan-400"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      
      {/* Модальное окно с деталями платежа */}
      <PaymentDetailsModal 
        isOpen={isPaymentDetailsOpen} 
        onClose={closePaymentDetails} 
        orderId={selectedOrderId} 
      />
    </>
  );
};

// Компонент статуса
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  switch (status) {
    case 'completed':
      return (
        <Badge variant="default" className="bg-green-500 hover:bg-green-600">
          <CheckCircle className="h-3 w-3 mr-1" /> Выполнено
        </Badge>
      );
    case 'pending':
      return (
        <Badge variant="secondary" className="bg-yellow-500/80 hover:bg-yellow-500">
          <Clock className="h-3 w-3 mr-1" /> В процессе
        </Badge>
      );
    case 'failed':
      return (
        <Badge variant="destructive">
          <AlertCircle className="h-3 w-3 mr-1" /> Ошибка
        </Badge>
      );
    default:
      return (
        <Badge variant="outline">
          {status}
        </Badge>
      );
  }
};

export default CryptoTransactionsList;