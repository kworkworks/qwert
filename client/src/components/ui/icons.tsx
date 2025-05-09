import React from 'react';
import { Check, X, ArrowRight, Search, ChevronDown, ChevronLeft, ChevronRight,
  Menu, User, LogOut, Settings, Home, Plus, Minus, Calendar, Clock, 
  ArrowUp, ArrowDown, CreditCard, Repeat, Gift, DollarSign,
  AlertTriangle, ExternalLink, Copy, Wallet, BarChart2, PieChart, 
  RefreshCw, Filter, Eye, EyeOff, Lock, Unlock, Shield,
  Bell, BellOff, Info, HelpCircle, Circle, Zap,
  Book, Users, ChevronsUp, ChevronsDown, ChevronUp,
  Cloud, CloudOff, Upload, Download, Trash2, Edit, MoreVertical,
  Star, Send, Layers, Map, MapPin, Compass, Flag, Phone,
  Mail, MessageSquare, Share2, Link, Link2, Globe, Monitor, Activity,
  Heart, HeartOff, ThumbsUp, ThumbsDown, Play, Pause, Share,
  Briefcase, ShoppingBag, ShoppingCart, Tag, Tags, Percent
} from 'lucide-react';

export type IconName = keyof typeof Icons;

export const Icons = {
  logo: ({ ...props }) => (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-5-9h10v2H7z"
        fill="currentColor"
      />
    </svg>
  ),
  close: X,
  spinner: ({ ...props }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  ),
  check: Check,
  arrowRight: ArrowRight,
  search: Search,
  chevronDown: ChevronDown,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  menu: Menu,
  user: User,
  logOut: LogOut,
  settings: Settings,
  home: Home,
  plus: Plus,
  minus: Minus,
  calendar: Calendar,
  clock: Clock,
  arrowUp: ArrowUp,
  arrowDown: ArrowDown,
  creditCard: CreditCard,
  repeat: Repeat,
  gift: Gift,
  dollarSign: DollarSign,
  alertTriangle: AlertTriangle,
  externalLink: ExternalLink,
  copy: Copy,
  wallet: Wallet,
  barChart2: BarChart2,
  pieChart: PieChart,
  refreshCw: RefreshCw,
  filter: Filter,
  eye: Eye,
  eyeOff: EyeOff,
  lock: Lock,
  unlock: Unlock,
  shield: Shield,
  bell: Bell,
  bellOff: BellOff,
  info: Info,
  helpCircle: HelpCircle,
  circle: Circle,
  zap: Zap,
  book: Book,
  users: Users,
  chevronsUp: ChevronsUp,
  chevronsDown: ChevronsDown,
  chevronUp: ChevronUp,
  cloud: Cloud,
  cloudOff: CloudOff,
  upload: Upload,
  download: Download,
  trash2: Trash2,
  edit: Edit,
  moreVertical: MoreVertical,
  star: Star,
  send: Send,
  layers: Layers,
  map: Map,
  mapPin: MapPin,
  compass: Compass,
  flag: Flag,
  phone: Phone,
  mail: Mail,
  messageSquare: MessageSquare,
  share2: Share2,
  link: Link,
  link2: Link2,
  globe: Globe,
  monitor: Monitor,
  activity: Activity,
  heart: Heart,
  heartOff: HeartOff,
  thumbsUp: ThumbsUp,
  thumbsDown: ThumbsDown,
  play: Play,
  pause: Pause,
  share: Share,
  briefcase: Briefcase,
  shoppingBag: ShoppingBag,
  shoppingCart: ShoppingCart,
  tag: Tag,
  tags: Tags,
  percent: Percent
};