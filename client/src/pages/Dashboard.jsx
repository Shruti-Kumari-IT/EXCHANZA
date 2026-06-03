import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { fetchRecommendations } from '../store/slices/userSlice';
import { fetchMyExchanges } from '../store/slices/exchangeSlice';
import StatsCard from '../components/common/StatsCard';
import UserCard from '../components/common/UserCard';
import SkeletonCard from '../components/common/SkeletonCard';
import { HiArrowRight, HiLightningBolt, HiSwitchHorizontal, HiCalendar, HiTrendingUp } from 'react-icons/hi';
import { useState } from 'react';
import ExchangeRequestModal from '../components/common/ExchangeRequestModal';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { recommendations, loading: usersLoading } = useSelector(s => s.user);
  const { items: exchanges, loading: exchLoading } = useSelector(s => s.exchanges);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    dispatch(fetchRecommendations());
    dispatch(fetchMyExchanges({ status: 'pending', limit: 5 }));
  }, []);

  const xpToNextLevel = (user?.level || 1) * 500;
  const currentXP = (user?.xp || 0) % 500;
  const xpPercent = Math.min((currentXP / xpToNextLevel) * 100, 100);

  const pendingExchanges = exchanges.filter(e => e.status === 'pending');
  const activeExchanges = exchanges.filter(e => e.status === 'accepted');

  return (
    <div className="space-y-8 animate-in">
      {/* Welcome Banner */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-900/50 via-slate-800/50 to-violet-900/50 border border-primary-500/20 p-6 md:p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/5 rounded-full blur-3xl" />
        <div className="relative">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-white mb-1">
                Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}!</span> 👋
              </h1>
              <p className="text-slate-400">
                {user?.isProfileComplete
                  ? `Level ${user?.level || 1} · ${user?.xp || 0} XP · ${user?.streak || 0} day streak 🔥`
                  : 'Complete your profile to unlock all features'}
              </p>
            </div>
            {!user?.isProfileComplete && (
              <Link to="/profile/edit" className="btn-primary text-sm">Complete Profile →</Link>
            )}
          </div>
          {/* XP Progress */}
          <div className="mt-5 max-w-md">
            <div className="flex justify-between text-xs text-slate-400 mb-1.5">
              <span className="flex items-center gap-1"><HiLightningBolt size={12} className="text-primary-400" />{currentXP} XP</span>
              <span>Level {(user?.level || 1) + 1} at {xpToNextLevel} XP</span>
            </div>
            <div className="xp-bar">
              <motion.div className="xp-fill" initial={{ width: 0 }} animate={{ width: `${xpPercent}%` }} transition={{ delay: 0.5, duration: 1 }} />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon="⚡" label="Total XP" value={user?.xp || 0} color="primary" />
        <StatsCard icon="🔄" label="Active Exchanges" value={activeExchanges.length} color="violet" />
        <StatsCard icon="📅" label="Sessions Done" value={user?.totalSessionsCompleted || 0} color="green" />
        <StatsCard icon="⭐" label="Reputation" value={(user?.reputationScore || 0).toFixed(1)} color="yellow" />
      </div>

      {/* Pending Requests Alert */}
      {pendingExchanges.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="flex items-center justify-between bg-primary-500/10 border border-primary-500/20 rounded-xl px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" />
            <span className="text-primary-300 font-medium">You have {pendingExchanges.length} pending exchange request{pendingExchanges.length > 1 ? 's' : ''}</span>
          </div>
          <Link to="/exchanges" className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1">
            View <HiArrowRight size={14} />
          </Link>
        </motion.div>
      )}

      {/* Two-column grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recommendations */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-bold text-slate-100">Recommended Matches</h2>
              <p className="text-slate-500 text-sm">Based on your skills and interests</p>
            </div>
            <Link to="/explore" className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1">
              See all <HiArrowRight size={14} />
            </Link>
          </div>
          {usersLoading ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : recommendations.length === 0 ? (
            <div className="card text-center py-12">
              <div className="text-4xl mb-3">🎯</div>
              <p className="text-slate-400">Add skills to your profile to see matches!</p>
              <Link to="/profile/edit" className="btn-primary mt-4 inline-block text-sm">Update Skills</Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {recommendations.slice(0, 4).map(u => (
                <UserCard key={u._id} user={u} showCompatibility onExchange={setSelectedUser} />
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Quick Actions */}
          <div className="card">
            <h3 className="font-bold text-slate-100 mb-4">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { to: '/explore', icon: '🔍', label: 'Find Skill Partners', desc: 'Browse users by skill' },
                { to: '/exchanges', icon: '🔄', label: 'My Exchanges', desc: `${exchanges.length} total` },
                { to: '/sessions', icon: '📅', label: 'My Sessions', desc: `${user?.totalSessionsCompleted || 0} completed` },
                { to: '/communities', icon: '🌐', label: 'Communities', desc: 'Join the conversation' },
              ].map(item => (
                <Link key={item.to} to={item.to} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors group">
                  <span className="text-xl">{item.icon}</span>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-slate-200 group-hover:text-primary-300 transition-colors">{item.label}</div>
                    <div className="text-xs text-slate-500">{item.desc}</div>
                  </div>
                  <HiArrowRight className="text-slate-600 group-hover:text-primary-400 transition-colors" size={14} />
                </Link>
              ))}
            </div>
          </div>

          {/* My Skills */}
          {user?.skillsToTeach?.length > 0 && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-100">My Skills</h3>
                <Link to="/profile/edit" className="text-xs text-primary-400">Edit</Link>
              </div>
              <div className="mb-3">
                <div className="text-xs text-slate-500 mb-2 uppercase tracking-wide">Teaching</div>
                <div className="flex flex-wrap gap-1.5">
                  {user.skillsToTeach.slice(0, 4).map(s => <span key={s.name} className="skill-tag text-xs">{s.name}</span>)}
                </div>
              </div>
              {user.skillsToLearn?.length > 0 && (
                <div>
                  <div className="text-xs text-slate-500 mb-2 uppercase tracking-wide">Learning</div>
                  <div className="flex flex-wrap gap-1.5">
                    {user.skillsToLearn.slice(0, 4).map(s => <span key={s.name} className="skill-tag-learn text-xs">{s.name}</span>)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {selectedUser && <ExchangeRequestModal targetUser={selectedUser} onClose={() => setSelectedUser(null)} />}
    </div>
  );
}
