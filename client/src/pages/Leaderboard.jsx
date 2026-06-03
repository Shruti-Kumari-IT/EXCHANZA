import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { fetchLeaderboard } from '../store/slices/userSlice';
import BadgeChip from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { HiLightningBolt, HiStar, HiCalendar, HiFire } from 'react-icons/hi';

const TABS = [
  { key: 'xp', label: 'XP Points', icon: <HiLightningBolt />, color: 'text-primary-400' },
  { key: 'sessions', label: 'Sessions', icon: <HiCalendar />, color: 'text-green-400' },
  { key: 'reputation', label: 'Reputation', icon: <HiStar />, color: 'text-yellow-400' },
];

const RANK_STYLE = (rank) => {
  if (rank === 1) return 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/40';
  if (rank === 2) return 'bg-gradient-to-br from-slate-300/10 to-slate-400/10 border-slate-400/30';
  if (rank === 3) return 'bg-gradient-to-br from-orange-700/20 to-orange-800/10 border-orange-700/30';
  return '';
};

const MEDAL = (rank) => rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;

export default function LeaderboardPage() {
  const dispatch = useDispatch();
  const { leaderboard, loading } = useSelector(s => s.user);
  const { user } = useSelector(s => s.auth);
  const [type, setType] = useState('xp');

  useEffect(() => { dispatch(fetchLeaderboard({ type, limit: 50 })); }, [type]);

  const getValue = (u) => type === 'xp' ? `${u.xp || 0} XP` : type === 'sessions' ? `${u.totalSessionsCompleted || 0} sessions` : `${(u.reputationScore || 0).toFixed(1)} ★`;

  return (
    <div className="max-w-3xl mx-auto animate-in">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black gradient-text mb-1">Leaderboard</h1>
        <p className="text-slate-400">Top skill exchangers on EXCHANZA</p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center gap-2 mb-8">
        {TABS.map(tab => (
          <button key={tab.key} onClick={() => setType(tab.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${type === tab.key ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 border border-transparent'}`}>
            <span className={tab.color}>{tab.icon}</span>{tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" text="Loading leaderboard..." /></div>
      ) : (
        <div className="space-y-2">
          {/* Top 3 Podium */}
          {leaderboard.slice(0, 3).length >= 3 && (
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[leaderboard[1], leaderboard[0], leaderboard[2]].map((u, podiumIdx) => {
                if (!u) return <div key={podiumIdx} />;
                const rank = podiumIdx === 1 ? 1 : podiumIdx === 0 ? 2 : 3;
                const heights = ['h-28', 'h-36', 'h-24'];
                return (
                  <motion.div key={u._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: podiumIdx * 0.15 }}
                    className={`flex flex-col items-center justify-end glass-dark rounded-2xl p-4 border ${RANK_STYLE(rank)} ${heights[podiumIdx]}`}>
                    <img src={u.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${u.username}`} className="w-12 h-12 rounded-full mb-2 ring-2 ring-slate-600" />
                    <div className="text-xl mb-1">{MEDAL(rank)}</div>
                    <div className="text-xs font-semibold text-slate-200 text-center truncate w-full">{u.name}</div>
                    <div className="text-xs text-primary-400 font-bold">{getValue(u)}</div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Full List */}
          {leaderboard.map((u, i) => {
            const rank = i + 1;
            const isMe = u._id === user?._id;
            return (
              <motion.div key={u._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${isMe ? 'border-primary-500/40 bg-primary-500/5' : 'border-slate-700/40 hover:border-slate-600/50'} ${RANK_STYLE(rank)}`}>
                <div className="w-8 text-center font-bold text-lg">
                  {rank <= 3 ? MEDAL(rank) : <span className="text-slate-500 text-sm">#{rank}</span>}
                </div>
                <img src={u.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${u.username}`} className="w-10 h-10 rounded-xl object-cover" alt={u.name} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Link to={`/profile/${u._id}`} className="font-semibold text-slate-100 hover:text-primary-300 transition-colors truncate">{u.name}</Link>
                    {isMe && <span className="text-xs bg-primary-500/20 text-primary-400 px-2 py-0.5 rounded-full">You</span>}
                    <span className="text-xs text-slate-500">Lv.{u.level || 1}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    {u.badges?.slice(0, 2).map(b => <BadgeChip key={b._id} badge={b} size="sm" />)}
                    {u.streak > 0 && <span className="text-xs text-orange-400 flex items-center gap-0.5"><HiFire size={11} />{u.streak}d</span>}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-primary-400">{getValue(u)}</div>
                  {type === 'xp' && <div className="text-xs text-slate-500">{u.totalSessionsCompleted || 0} sessions</div>}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
