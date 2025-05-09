import React from 'react';
import { 
  FaBitcoin, FaEthereum, FaDollarSign, FaCoins, FaMonero, 
  FaRocket, FaCube, FaFire, FaGem, FaChartLine, FaWallet,
  FaWaveSquare, FaCircle, FaPaperPlane, FaCog, FaShieldAlt
} from 'react-icons/fa';
import { 
  SiTether, SiLitecoin, SiBinance, SiSolana, SiCardano, 
  SiRipple, SiPolkadot, SiPolygon, SiChainlink, SiStellar, 
  SiDogecoin, SiDash, SiZcash, SiMonero, SiAlgorand,
  SiElasticsearch, SiHuawei, SiShopware, SiCoinbase
} from 'react-icons/si';
import { HiCurrencyDollar } from 'react-icons/hi';
import { 
  RiCoinsLine, RiCoinsFill, RiExchangeDollarLine, RiStockLine,
  RiCoinLine, RiBitCoinLine, RiVipDiamondLine, RiCopperCoinLine,
  RiCopperDiamondLine, RiExchangeLine, RiShoppingBag3Line
} from 'react-icons/ri';

interface CryptoIconProps {
  currency: string;
  size?: number;
  className?: string;
}

// Mapping of currency codes to colors for consistent branding
const CRYPTO_COLORS: Record<string, string> = {
  // Major cryptocurrencies
  btc: '#F7931A',   // Bitcoin orange
  eth: '#627EEA',   // Ethereum blue
  usdt: '#26A17B',  // Tether green
  bnb: '#F3BA2F',   // Binance yellow
  sol: '#14F195',   // Solana green
  usdc: '#2775CA',  // USDC blue
  usdcerc20: '#2775CA', // USDC ERC20 blue
  xrp: '#23292F',   // Ripple black
  steth: '#00A3FF', // Lido blue
  ada: '#0033AD',   // Cardano blue
  avax: '#E84142',  // Avalanche red
  doge: '#C2A633',  // Dogecoin gold
  dot: '#E6007A',   // Polkadot pink
  shib: '#E42D04',  // Shiba Inu red
  trx: '#FF0013',   // Tron red
  ton: '#0098EA',   // TON blue
  matic: '#8247E5', // Polygon purple
  wbtc: '#F7931A',  // Wrapped Bitcoin orange
  ltc: '#BFBBBB',   // Litecoin silver
  bch: '#8DC351',   // Bitcoin Cash green
  link: '#2A5ADA',  // Chainlink blue
  atom: '#2E3148',  // Cosmos dark blue
  xmr: '#FF6600',   // Monero orange
  
  // Layer 2 and scaling solutions
  op: '#FF0420',    // Optimism red
  arb: '#28A0F0',   // Arbitrum blue
  zksync: '#4E529A', // zkSync purple
  starknet: '#17171E', // StarkNet dark
  
  // File storage
  fil: '#0090FF',   // Filecoin blue
  storj: '#2683FF',  // Storj blue
  ar: '#222326',     // Arweave dark
  
  // DeFi tokens
  aave: '#B6509E',   // Aave purple
  comp: '#00D395',   // Compound green
  crv: '#3766e8',    // Curve blue
  mkr: '#1AAB9B',    // Maker green
  uni: '#FF007A',    // Uniswap pink
  sushi: '#FA52A0',  // SushiSwap pink
  
  // Stablecoins
  dai: '#F5AC37',    // Dai gold
  busd: '#F0B90B',   // BUSD gold
  usdd: '#8DC53D',   // USDD green
  tusd: '#2B2E7F',   // TrueUSD blue
  frax: '#000000',   // Frax black
  
  // Cross-chain
  xlm: '#14B6E7',    // Stellar blue
  near: '#000000',   // NEAR black
  apt: '#0FA55A',    // Aptos green
  icp: '#2A2A2A',    // Internet Computer dark
  etc: '#328332',    // Ethereum Classic green
  algo: '#000000',   // Algorand black
  hbar: '#00BAAE',   // Hedera teal
  egld: '#1D40FF',   // MultiversX (Elrond) blue
  
  // Other networks
  ftm: '#1969FF',    // Fantom blue
  one: '#00AEE9',    // Harmony blue
  kava: '#FF564F',   // Kava red
  neo: '#58BF00',    // NEO green
  zec: '#ECB244',    // Zcash gold
  xtz: '#2C7DF7',    // Tezos blue
  eos: '#000000',    // EOS black
  vet: '#15BDFF',    // VeChain blue
  icx: '#1EB5FA',    // ICON blue
  klay: '#FF1F44',   // Klaytn red
  
  // USDT on different networks
  usdt_erc20: '#26A17B',  // Ethereum network
  usdt_trc20: '#FF0013',  // Tron network
  usdt_bep20: '#F3BA2F',  // Binance network
  usdt_sol: '#14F195',    // Solana network
  usdt_ton: '#0098EA',    // TON network
  usdt_matic: '#8247E5',  // Polygon network
  usdt_arb: '#28A0F0',    // Arbitrum network
  usdt_avax: '#E84142',   // Avalanche network
};

/**
 * A component that displays cryptocurrency icons with appropriate colors.
 * Supports a wide range of cryptocurrencies with fallback for unsupported ones.
 * 
 * Usage examples:
 * <CryptoIcon currency="btc" size={32} />
 * <CryptoIcon currency="eth" size={24} className="my-custom-class" />
 * <CryptoIcon currency="usdt_trc20" size={18} />
 */
export const CryptoIcon: React.FC<CryptoIconProps> = ({ 
  currency, 
  size = 24, 
  className = ''
}) => {
  if (!currency) {
    return <FaCoins size={size} className={`text-gray-400 ${className}`} />;
  }
  
  const currencyLower = currency.toLowerCase();
  const color = CRYPTO_COLORS[currencyLower] || '#CCCCCC';
  
  // Defines the style for the icon
  const iconStyle = {
    color,
    fontSize: size,
  };
  
  // Switch based on cryptocurrency symbol
  switch (currencyLower) {
    // Major cryptocurrencies
    case 'btc': return <FaBitcoin size={size} style={iconStyle} className={className} />;
    case 'eth': return <FaEthereum size={size} style={iconStyle} className={className} />;
    case 'usdt': return <SiTether size={size} style={iconStyle} className={className} />;
    case 'bnb': return <SiBinance size={size} style={iconStyle} className={className} />;
    case 'sol': return <SiSolana size={size} style={iconStyle} className={className} />;
    case 'usdc': case 'usdcerc20': return <HiCurrencyDollar size={size} style={iconStyle} className={className} />;
    case 'xrp': return <SiRipple size={size} style={iconStyle} className={className} />;
    case 'steth': return <FaEthereum size={size} style={iconStyle} className={className} />;
    case 'ada': return <SiCardano size={size} style={iconStyle} className={className} />;
    case 'avax': return <FaFire size={size} style={iconStyle} className={className} />;
    
    // Next tier by market cap
    case 'doge': return <SiDogecoin size={size} style={iconStyle} className={className} />;
    case 'dot': return <SiPolkadot size={size} style={iconStyle} className={className} />;
    case 'trx': return <FaRocket size={size} style={iconStyle} className={className} />;
    case 'matic': return <SiPolygon size={size} style={iconStyle} className={className} />;
    case 'wbtc': return <FaBitcoin size={size} style={iconStyle} className={className} />;
    case 'ltc': return <SiLitecoin size={size} style={iconStyle} className={className} />;
    case 'bch': return <FaBitcoin size={size} style={iconStyle} className={className} />;
    case 'link': return <SiChainlink size={size} style={iconStyle} className={className} />;
    
    // USDT on different networks
    case 'usdt_erc20': case 'usdterc20': return <SiTether size={size} style={iconStyle} className={className} />;
    case 'usdt_trc20': case 'usdttrc20': return <SiTether size={size} style={iconStyle} className={className} />;
    case 'usdt_bep20': case 'usdtbsc': return <SiTether size={size} style={iconStyle} className={className} />;
    case 'usdt_sol': case 'usdtsol': return <SiTether size={size} style={iconStyle} className={className} />;
    case 'usdt_ton': case 'usdtton': return <SiTether size={size} style={iconStyle} className={className} />;
    case 'usdt_matic': case 'usdtmatic': return <SiTether size={size} style={iconStyle} className={className} />;
    case 'usdt_arb': case 'usdtarb': return <SiTether size={size} style={iconStyle} className={className} />;
    case 'usdt_avax': case 'usdtavax': return <SiTether size={size} style={iconStyle} className={className} />;
    
    // Stablecoins
    case 'busd': return <FaDollarSign size={size} style={iconStyle} className={className} />;
    case 'dai': return <FaDollarSign size={size} style={iconStyle} className={className} />;
    case 'tusd': return <FaDollarSign size={size} style={iconStyle} className={className} />;
    case 'frax': return <FaDollarSign size={size} style={iconStyle} className={className} />;
    case 'usdd': return <FaDollarSign size={size} style={iconStyle} className={className} />;
    
    // Layer 2 and scaling solutions
    case 'arb': return <FaWaveSquare size={size} style={iconStyle} className={className} />;
    case 'op': return <FaCircle size={size} style={iconStyle} className={className} />;
    case 'zksync': return <FaShieldAlt size={size} style={iconStyle} className={className} />;
    case 'starknet': return <FaCog size={size} style={iconStyle} className={className} />;
    
    // DeFi tokens
    case 'uni': return <RiExchangeDollarLine size={size} style={iconStyle} className={className} />;
    case 'aave': return <RiExchangeLine size={size} style={iconStyle} className={className} />;
    case 'comp': return <RiVipDiamondLine size={size} style={iconStyle} className={className} />;
    case 'crv': return <RiCopperCoinLine size={size} style={iconStyle} className={className} />;
    case 'mkr': return <FaDollarSign size={size} style={iconStyle} className={className} />;
    case 'sushi': return <RiShoppingBag3Line size={size} style={iconStyle} className={className} />;
    
    // File storage and other utilities
    case 'fil': return <RiCoinsFill size={size} style={iconStyle} className={className} />;
    case 'storj': return <FaWallet size={size} style={iconStyle} className={className} />;
    case 'ar': return <FaShieldAlt size={size} style={iconStyle} className={className} />;
    
    // Other popular altcoins
    case 'etc': return <FaEthereum size={size} style={iconStyle} className={className} />;
    case 'atom': return <FaCube size={size} style={iconStyle} className={className} />;
    case 'xmr': return <SiMonero size={size} style={iconStyle} className={className} />;
    case 'apt': return <FaGem size={size} style={iconStyle} className={className} />;
    case 'xlm': return <SiStellar size={size} style={iconStyle} className={className} />;
    case 'near': return <FaChartLine size={size} style={iconStyle} className={className} />;
    case 'ton': return <RiCoinLine size={size} style={iconStyle} className={className} />;
    case 'zec': return <SiZcash size={size} style={iconStyle} className={className} />;
    case 'vet': return <RiCoinsLine size={size} style={iconStyle} className={className} />;
    case 'algo': return <FaCube size={size} style={iconStyle} className={className} />;
    case 'dash': return <SiDash size={size} style={iconStyle} className={className} />;
    
    // Other altcoins
    case 'mana': return <FaGem size={size} style={iconStyle} className={className} />;
    case 'grt': return <RiStockLine size={size} style={iconStyle} className={className} />;
    case 'ftm': return <FaPaperPlane size={size} style={iconStyle} className={className} />;
    case 'one': return <RiBitCoinLine size={size} style={iconStyle} className={className} />;
    case 'kava': return <FaFire size={size} style={iconStyle} className={className} />;
    case 'neo': return <FaGem size={size} style={iconStyle} className={className} />;
    case 'xtz': return <FaCube size={size} style={iconStyle} className={className} />;
    case 'eos': return <FaCircle size={size} style={iconStyle} className={className} />;
    case 'hbar': return <FaWaveSquare size={size} style={iconStyle} className={className} />;
    case 'egld': return <FaShieldAlt size={size} style={iconStyle} className={className} />;
    case 'icx': return <FaCircle size={size} style={iconStyle} className={className} />;
    case 'klay': return <FaFire size={size} style={iconStyle} className={className} />;
    
    // Fall back to a text representation for unsupported currencies
    default: 
      return (
        <div 
          className={`rounded-full flex items-center justify-center ${className}`} 
          style={{
            background: `linear-gradient(135deg, #1D2328, #131819)`,
            boxShadow: `0 2px 4px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.1)`,
            width: size,
            height: size,
            fontSize: size / 2,
            color: color,
            fontWeight: 'bold',
            border: `1px solid ${color}40`
          }}
        >
          {currencyLower.slice(0, 2).toUpperCase()}
        </div>
      );
  }
};

export default CryptoIcon;
