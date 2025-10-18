import React, { useState, useMemo } from 'react';
import { Copy, MessageCircle, ChevronDown, ChevronRight, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

export type ReferralTreeNode = {
  id: number;
  username: string;
  level: number;
  children?: ReferralTreeNode[];
  totalDeposits?: number;
  totalReferrals?: number;
  isVip?: boolean;
  isActive?: boolean;
};

interface ReferralUserTreeProps {
  tree: ReferralTreeNode[];
  maxLevel?: number;
  levelPercents?: number[]; // [30, 50, 70, ...]
}

const colors = [
  'bg-blue-100 text-blue-800',
  'bg-green-100 text-green-800',
  'bg-purple-100 text-purple-800',
  'bg-yellow-100 text-yellow-800',
  'bg-pink-100 text-pink-800',
];

export const ReferralUserTree: React.FC<ReferralUserTreeProps> = ({ tree, maxLevel = 5, levelPercents = [30, 50, 70, 70, 70] }) => {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'deposits' | 'referrals'>('deposits');

  // Фильтрация и поиск
  const filteredTree = useMemo(() => {
    function filter(nodes: ReferralTreeNode[]): ReferralTreeNode[] {
      return nodes
        .filter(n =>
          (!search || n.username.toLowerCase().includes(search.toLowerCase())) &&
          (!levelFilter || n.level === levelFilter)
        )
        .map(n => ({
          ...n,
          children: n.children ? filter(n.children) : [],
        }))
        .sort((a, b) => (sortBy === 'deposits' ? (b.totalDeposits || 0) - (a.totalDeposits || 0) : (b.totalReferrals || 0) - (a.totalReferrals || 0)));
    }
    return filter(tree);
  }, [tree, search, levelFilter, sortBy]);

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        <input
          type="text"
          placeholder="Поиск по имени..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="px-3 py-1 rounded border bg-[#0C0F10] text-white text-sm focus:outline-none focus:border-blue-400"
        />
        <select
          value={levelFilter ?? ''}
          onChange={e => setLevelFilter(e.target.value ? Number(e.target.value) : null)}
          className="px-3 py-1 rounded border bg-[#0C0F10] text-white text-sm"
        >
          <option value="">Все уровни</option>
          {levelPercents.map((_, i) => (
            <option key={i} value={i + 1}>Уровень {i + 1}</option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as any)}
          className="px-3 py-1 rounded border bg-[#0C0F10] text-white text-sm"
        >
          <option value="deposits">Сортировать по обороту</option>
          <option value="referrals">Сортировать по количеству</option>
        </select>
      </div>
      <div className="space-y-2">
        {filteredTree.map((node) => (
          <ReferralTreeNodeView key={node.id} node={node} levelPercents={levelPercents} />
        ))}
      </div>
    </div>
  );
};

const ReferralTreeNodeView: React.FC<{ node: ReferralTreeNode; levelPercents: number[]; }> = ({ node, levelPercents }) => {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const hasChildren = node.children && node.children.length > 0;
  const percent = levelPercents[node.level - 1] || 0;
  const handleCopy = () => {
    navigator.clipboard.writeText(node.username);
    toast({ title: 'Скопировано', description: `Имя пользователя ${node.username} скопировано!` });
  };
  return (
    <div className={`ml-${(node.level - 1) * 4} border-l-2 border-gray-200 pl-4 py-2 transition-all duration-200`}> 
      <div className="flex items-center gap-2 group">
        {hasChildren && (
          <button onClick={() => setOpen((v) => !v)} className="text-xs text-gray-400 hover:text-blue-500 transition-all">
            {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        )}
        <span className={`px-2 py-1 rounded ${colors[(node.level - 1) % colors.length]} font-semibold`}>Уровень {node.level}</span>
        <span className="font-medium text-gray-800 flex items-center gap-1">
          {node.username}
          {node.isVip && <Star className="text-yellow-400" size={14} title="VIP" />}
          {node.isActive && <Badge className="ml-1" variant="secondary">Active</Badge>}
        </span>
        <span className="ml-2 text-xs text-gray-500">{percent}%</span>
        {node.totalDeposits !== undefined && (
          <span className="ml-2 text-xs text-green-600">Оборот: ${node.totalDeposits}</span>
        )}
        {node.totalReferrals !== undefined && (
          <span className="ml-2 text-xs text-blue-600">Рефералы: {node.totalReferrals}</span>
        )}
        <button onClick={handleCopy} className="ml-2 text-gray-400 hover:text-blue-500" title="Скопировать имя">
          <Copy size={14} />
        </button>
        <button className="ml-1 text-gray-400 hover:text-green-500" title="Отправить сообщение (скоро)">
          <MessageCircle size={14} />
        </button>
      </div>
      {hasChildren && open && (
        <div className="ml-4 mt-1 transition-all duration-200">
          {node.children!.map((child) => (
            <ReferralTreeNodeView key={child.id} node={child} levelPercents={levelPercents} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ReferralUserTree; 