import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { communityAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { HiSearch, HiUserGroup, HiPlus, HiX } from 'react-icons/hi';
import { useSelector } from 'react-redux';

const CATEGORIES = ['All', 'Programming', 'Design', 'AI/ML', 'Communication', 'Data Science', 'Mobile Development', 'Other'];

function CreateCommunityModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', description: '', category: 'Programming', tags: '', isPublic: true });
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
      await communityAPI.createCommunity({ ...form, tags });
      toast.success('Community created! 🎉');
      onCreated(); onClose();
    } catch (err) { toast.error(err.message || 'Failed to create community'); }
    finally { setLoading(false); }
  };
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={e => e.stopPropagation()} className="glass-dark rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold gradient-text">Create Community</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><HiX size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Community Name</label>
            <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required placeholder="e.g. Web Dev Enthusiasts" className="input-field" maxLength={80} />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Description</label>
            <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} placeholder="What's this community about?" className="input-field resize-none" maxLength={500} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Category</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="input-field">
                {CATEGORIES.slice(1).map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Visibility</label>
              <select value={form.isPublic ? 'true' : 'false'} onChange={e => setForm({...form, isPublic: e.target.value === 'true'})} className="input-field">
                <option value="true">Public</option>
                <option value="false">Private</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Tags (comma separated)</label>
            <input value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} placeholder="react, javascript, web" className="input-field" />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">{loading ? 'Creating...' : 'Create Community'}</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function CommunitiesPage() {
  const { user } = useSelector(s => s.auth);
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [q, setQ] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [joining, setJoining] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await communityAPI.getCommunities({ category: category !== 'All' ? category : undefined, q: q || undefined, limit: 20 });
      setCommunities(res.data || []);
    } catch { toast.error('Failed to load communities'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [category]);

  const handleSearch = (e) => { e.preventDefault(); load(); };

  const handleJoin = async (communityId) => {
    setJoining(communityId);
    try {
      const res = await communityAPI.toggleMembership(communityId);
      setCommunities(prev => prev.map(c => c._id === communityId
        ? { ...c, memberCount: res.data.member ? c.memberCount + 1 : c.memberCount - 1, members: res.data.member ? [...(c.members||[]), user._id] : (c.members||[]).filter(m => m !== user._id) }
        : c));
      toast.success(res.data.member ? 'Joined community! 🎉' : 'Left community');
    } catch { toast.error('Failed to update membership'); }
    finally { setJoining(null); }
  };

  return (
    <div className="animate-in">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black gradient-text mb-1">Communities</h1>
          <p className="text-slate-400">Join skill-based communities and grow together</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary text-sm flex items-center gap-2">
          <HiPlus size={16} /> Create Community
        </button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-5">
        <div className="relative flex-1">
          <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search communities..." className="input-field pl-10" />
        </div>
        <button type="submit" className="btn-primary px-5">Search</button>
      </form>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${category === cat ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30' : 'border border-slate-700 text-slate-400 hover:border-slate-500'}`}>
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
      ) : communities.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🌐</div>
          <h3 className="text-xl font-bold text-slate-300 mb-2">No communities found</h3>
          <button onClick={() => setShowCreate(true)} className="btn-primary mt-4">Create one!</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {communities.map(community => {
            const isMember = community.members?.includes(user?._id);
            return (
              <motion.div key={community._id} whileHover={{ y: -3 }} className="card group relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 to-violet-500/0 group-hover:from-primary-500/3 group-hover:to-violet-500/3 transition-all" />
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/30 to-violet-500/30 flex items-center justify-center text-2xl shrink-0">
                    {community.avatar || '🌐'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link to={`/communities/${community._id}`} className="font-bold text-slate-100 hover:text-primary-300 transition-colors truncate">{community.name}</Link>
                      {community.isVerified && <span className="text-xs text-blue-400">✓</span>}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span className="text-primary-400">{community.category}</span>
                      <span>·</span>
                      <HiUserGroup size={11} />{community.memberCount} members
                    </div>
                  </div>
                </div>
                <p className="text-sm text-slate-400 mb-4 line-clamp-2">{community.description}</p>
                {community.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {community.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="text-xs px-2 py-0.5 bg-slate-700/50 text-slate-400 rounded-full">#{tag}</span>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <Link to={`/communities/${community._id}`} className="btn-secondary text-xs py-1.5 flex-1 text-center">View</Link>
                  <button onClick={() => handleJoin(community._id)} disabled={joining === community._id}
                    className={`text-xs py-1.5 px-4 rounded-xl font-medium transition-all flex-1 ${isMember ? 'bg-green-500/20 text-green-400 border border-green-500/20 hover:bg-red-500/10 hover:text-red-400' : 'btn-primary'}`}>
                    {joining === community._id ? '...' : isMember ? '✓ Joined' : 'Join'}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {showCreate && <CreateCommunityModal onClose={() => setShowCreate(false)} onCreated={load} />}
    </div>
  );
}
