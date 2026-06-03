import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchExploreUsers } from '../store/slices/userSlice';
import UserCard from '../components/common/UserCard';
import SkeletonCard from '../components/common/SkeletonCard';
import ExchangeRequestModal from '../components/common/ExchangeRequestModal';
import { HiSearch, HiFilter, HiX } from 'react-icons/hi';
import { skillAPI } from '../services/api';

const LEVELS = ['', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];
const RATINGS = [{ value: '', label: 'Any Rating' }, { value: '4', label: '4+ Stars' }, { value: '4.5', label: '4.5+ Stars' }];

export default function ExplorePage() {
  const dispatch = useDispatch();
  const { explore: users, loading, meta } = useSelector(s => s.user);
  const [q, setQ] = useState('');
  const [skill, setSkill] = useState('');
  const [level, setLevel] = useState('');
  const [minRating, setMinRating] = useState('');
  const [location, setLocation] = useState('');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [popularSkills, setPopularSkills] = useState([]);

  useEffect(() => {
    skillAPI.getPopularSkills().then(r => setPopularSkills(r.data?.predefined?.slice(0, 12) || [])).catch(() => {});
  }, []);

  const doSearch = useCallback(() => {
    dispatch(fetchExploreUsers({ q: q || undefined, skill: skill || undefined, level: level || undefined, minRating: minRating || undefined, location: location || undefined, page, limit: 12 }));
  }, [q, skill, level, minRating, location, page]);

  useEffect(() => { doSearch(); }, [page]);
  useEffect(() => { setPage(1); doSearch(); }, [skill, level, minRating, location]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    doSearch();
  };

  const clearFilters = () => { setSkill(''); setLevel(''); setMinRating(''); setLocation(''); setPage(1); };
  const hasFilters = skill || level || minRating || location;

  return (
    <div className="animate-in">
      <div className="mb-8">
        <h1 className="text-3xl font-black gradient-text mb-1">Explore</h1>
        <p className="text-slate-400">Find your perfect skill exchange partner</p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by name, skill, or bio..."
            className="input-field pl-11" />
        </div>
        <button type="submit" className="btn-primary px-5">Search</button>
        <button type="button" onClick={() => setShowFilters(!showFilters)}
          className={`btn-secondary px-4 flex items-center gap-2 ${hasFilters ? 'border-primary-500/50 text-primary-400' : ''}`}>
          <HiFilter size={16} /> {hasFilters ? 'Filtered' : 'Filter'}
        </button>
      </form>

      {/* Filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 p-5 glass-dark rounded-2xl">
              <div>
                <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Skill</label>
                <input value={skill} onChange={e => setSkill(e.target.value)} placeholder="e.g. React" className="input-field text-sm" />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Level</label>
                <select value={level} onChange={e => setLevel(e.target.value)} className="input-field text-sm">
                  {LEVELS.map(l => <option key={l} value={l}>{l || 'Any Level'}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Min Rating</label>
                <select value={minRating} onChange={e => setMinRating(e.target.value)} className="input-field text-sm">
                  {RATINGS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Location</label>
                <input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Mumbai" className="input-field text-sm" />
              </div>
              {hasFilters && (
                <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                  <button onClick={clearFilters} className="text-sm text-slate-400 hover:text-red-400 flex items-center gap-1.5 transition-colors">
                    <HiX size={14} /> Clear filters
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popular Skills Quick Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {popularSkills.map(s => (
          <button key={s} onClick={() => { setSkill(s === skill ? '' : s); setPage(1); }}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all ${skill === s ? 'bg-primary-500/20 border-primary-500/50 text-primary-300' : 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-300'}`}>
            {s}
          </button>
        ))}
      </div>

      {/* Results count */}
      {meta && !loading && (
        <p className="text-sm text-slate-400 mb-5">{meta.total} users found</p>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="text-xl font-bold text-slate-300 mb-2">No users found</h3>
          <p className="text-slate-400">Try a different skill or remove some filters</p>
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {users.map(u => (
              <UserCard key={u._id} user={u} showCompatibility={false} onExchange={setSelectedUser} />
            ))}
          </div>
          {meta && meta.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {[...Array(meta.totalPages)].map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${page === i + 1 ? 'bg-primary-500 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {selectedUser && <ExchangeRequestModal targetUser={selectedUser} onClose={() => setSelectedUser(null)} />}
    </div>
  );
}
