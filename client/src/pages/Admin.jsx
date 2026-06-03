import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { adminAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { HiShieldCheck, HiBan, HiSearch, HiRefresh } from 'react-icons/hi';

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

export default function AdminPage() {
  const [tab, setTab] = useState('overview');
  const [data, setData] = useState(null);
  const [users, setUsers] = useState([]);
  const [userQ, setUserQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard().then(r => { setData(r.data); setLoading(false); }).catch(() => { toast.error('Failed to load admin data'); setLoading(false); });
  }, []);

  const loadUsers = async () => {
    try {
      const res = await adminAPI.getUsers({ q: userQ || undefined });
      setUsers(res.data || []);
    } catch { toast.error('Failed to load users'); }
  };

  useEffect(() => { if (tab === 'users') loadUsers(); }, [tab]);

  const handleBan = async (id, isBanned) => {
    try {
      if (isBanned) { await adminAPI.unbanUser(id); toast.success('User unbanned'); }
      else { await adminAPI.banUser(id, 'Violated community guidelines'); toast.success('User banned'); }
      loadUsers();
    } catch { toast.error('Action failed'); }
  };

  const tabs = [
    { key: 'overview', label: '📊 Overview' },
    { key: 'users', label: '👥 Users' },
    { key: 'skills', label: '🎯 Skills' },
  ];

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" text="Loading admin data..." /></div>;

  const stats = data?.stats || {};

  return (
    <div className="animate-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-black gradient-text mb-1 flex items-center gap-2"><HiShieldCheck /> Admin Panel</h1>
          <p className="text-slate-400">Platform management and analytics</p>
        </div>
        <button onClick={() => { setLoading(true); adminAPI.getDashboard().then(r => { setData(r.data); setLoading(false); }); }} className="btn-secondary text-sm flex items-center gap-2">
          <HiRefresh size={14} /> Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === t.key ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 border border-transparent'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Users', value: stats.totalUsers, icon: '👥', sub: `${stats.newUsersToday} today` },
              { label: 'Exchanges', value: stats.totalExchanges, icon: '🔄', sub: `${stats.completedExchanges} completed` },
              { label: 'Sessions', value: stats.totalSessions, icon: '📅', sub: 'total sessions' },
              { label: 'Communities', value: stats.totalCommunities, icon: '🌐', sub: `${stats.totalPosts} posts` },
            ].map(stat => (
              <motion.div key={stat.label} whileHover={{ y: -2 }} className="card">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-2xl">{stat.icon}</span>
                  <span className="text-xs text-slate-500">{stat.sub}</span>
                </div>
                <div className="text-3xl font-black gradient-text mb-1">{stat.value?.toLocaleString() || 0}</div>
                <div className="text-sm text-slate-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Charts Row */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* User Growth */}
            <div className="card">
              <h3 className="font-bold text-slate-100 mb-5">User Growth (30 days)</h3>
              {data?.userGrowth?.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={data.userGrowth}>
                    <XAxis dataKey="_id" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9' }} />
                    <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : <div className="h-48 flex items-center justify-center text-slate-500 text-sm">No growth data yet</div>}
            </div>

            {/* Top Skills */}
            <div className="card">
              <h3 className="font-bold text-slate-100 mb-5">Top Skills</h3>
              {data?.topSkills?.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={data.topSkills.slice(0, 7)} layout="vertical">
                    <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis dataKey="_id" type="category" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} width={90} />
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9' }} />
                    <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <div className="h-48 flex items-center justify-center text-slate-500 text-sm">No skill data yet</div>}
            </div>
          </div>

          {/* KPI Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'New This Week', value: stats.newUsersThisWeek, icon: '📈', color: 'text-green-400' },
              { label: 'Active Users', value: stats.activeUsers, icon: '✅', color: 'text-primary-400' },
              { label: 'Success Rate', value: stats.totalExchanges ? `${Math.round((stats.completedExchanges / stats.totalExchanges) * 100)}%` : '0%', icon: '🎯', color: 'text-violet-400' },
              { label: 'Total Posts', value: stats.totalPosts, icon: '📝', color: 'text-yellow-400' },
            ].map(kpi => (
              <div key={kpi.label} className="glass-dark rounded-2xl p-4">
                <div className="text-xl mb-2">{kpi.icon}</div>
                <div className={`text-2xl font-bold ${kpi.color}`}>{kpi.value?.toLocaleString() || 0}</div>
                <div className="text-xs text-slate-500 mt-0.5">{kpi.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div>
          <div className="flex gap-3 mb-5">
            <div className="relative flex-1">
              <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input value={userQ} onChange={e => setUserQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && loadUsers()} placeholder="Search users..." className="input-field pl-9" />
            </div>
            <button onClick={loadUsers} className="btn-primary px-5">Search</button>
          </div>
          <div className="space-y-2">
            {users.map(u => (
              <div key={u._id} className="flex items-center gap-4 p-4 glass-dark rounded-xl">
                <img src={u.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${u.username}`} className="w-10 h-10 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-100">{u.name}</span>
                    {u.isAdmin && <span className="text-xs bg-yellow-500/20 text-yellow-400 px-1.5 py-0.5 rounded">Admin</span>}
                    {u.isBanned && <span className="text-xs bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded">Banned</span>}
                  </div>
                  <div className="text-xs text-slate-500">{u.email} · Joined {new Date(u.createdAt).toLocaleDateString()}</div>
                </div>
                <div className="text-sm text-slate-400 text-right hidden md:block">
                  <div>{u.xp || 0} XP</div>
                  <div className="text-xs text-slate-600">{u.totalSessionsCompleted || 0} sessions</div>
                </div>
                {!u.isAdmin && (
                  <button onClick={() => handleBan(u._id, u.isBanned)}
                    className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all flex items-center gap-1 ${u.isBanned ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                    <HiBan size={12} />{u.isBanned ? 'Unban' : 'Ban'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'skills' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="font-bold text-slate-100 mb-5">Top Skills Distribution</h3>
            {data?.topSkills?.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={data.topSkills.slice(0, 6)} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={100} label={({ _id, percent }) => `${_id} ${(percent * 100).toFixed(0)}%`}>
                    {data.topSkills.slice(0, 6).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="h-48 flex items-center justify-center text-slate-500">No data</div>}
          </div>
          <div className="card">
            <h3 className="font-bold text-slate-100 mb-5">Top Skills Table</h3>
            <div className="space-y-2">
              {(data?.topSkills || []).slice(0, 10).map((s, i) => (
                <div key={s._id} className="flex items-center gap-3">
                  <span className="text-xs text-slate-500 w-5">#{i+1}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-200">{s._id}</span>
                      <span className="text-primary-400 font-semibold">{s.count}</span>
                    </div>
                    <div className="h-1.5 bg-slate-700 rounded-full">
                      <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-violet-500"
                        style={{ width: `${(s.count / (data.topSkills[0]?.count || 1)) * 100}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
