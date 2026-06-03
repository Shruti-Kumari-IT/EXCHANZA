import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { notificationAPI } from '../../services/api';
import { markAllRead } from '../../store/slices/notificationSlice';
import { HiMenu, HiBell, HiSearch, HiX } from 'react-icons/hi';
import { userAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function Navbar({ onMenuClick }) {
  const { user } = useSelector(s => s.auth);
  const { unreadCount, items: notifications } = useSelector(s => s.notifications);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [showNotif, setShowNotif] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const searchRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSearch(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = async (q) => {
    setSearchQ(q);
    if (q.length < 2) { setSearchResults([]); return; }
    try {
      const res = await userAPI.exploreUsers({ q, limit: 5 });
      setSearchResults(res.data || []);
    } catch {}
  };

  const handleMarkAllRead = async () => {
    await notificationAPI.markAllRead();
    dispatch(markAllRead());
    toast.success('All notifications marked as read');
  };

  return (
    <header className="sticky top-0 z-20 bg-slate-900/80 backdrop-blur-xl border-b border-slate-700/50 px-4 md:px-6 h-16 flex items-center justify-between gap-4">
      {/* Mobile menu */}
      <button onClick={onMenuClick} className="lg:hidden text-slate-400 hover:text-white p-1">
        <HiMenu size={22} />
      </button>

      {/* Search */}
      <div ref={searchRef} className="flex-1 max-w-md relative">
        <div className="relative">
          <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input
            value={searchQ}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => setShowSearch(true)}
            placeholder="Search skills, users..."
            className="w-full bg-slate-800/60 border border-slate-700/50 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-500/50 focus:ring-1 focus:ring-primary-500/20 transition-all"
          />
          {searchQ && <button onClick={() => { setSearchQ(''); setSearchResults([]); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"><HiX size={14} /></button>}
        </div>
        <AnimatePresence>
          {showSearch && searchResults.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
              className="absolute top-full mt-2 left-0 right-0 glass-dark rounded-xl overflow-hidden z-50 shadow-2xl">
              {searchResults.map(u => (
                <Link key={u._id} to={`/profile/${u._id}`} onClick={() => { setShowSearch(false); setSearchQ(''); setSearchResults([]); }}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors">
                  <img src={u.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${u.username}`} className="w-8 h-8 rounded-full" alt={u.name} />
                  <div>
                    <div className="text-sm font-medium text-slate-200">{u.name}</div>
                    <div className="text-xs text-slate-500">{u.skillsToTeach?.map(s => s.name).slice(0, 2).join(', ')}</div>
                  </div>
                </Link>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button onClick={() => setShowNotif(!showNotif)}
            className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all">
            <HiBell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-primary-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotif && (
              <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 top-full mt-2 w-80 glass-dark rounded-2xl overflow-hidden shadow-2xl z-50">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50">
                  <span className="font-semibold text-slate-200">Notifications</span>
                  {unreadCount > 0 && <button onClick={handleMarkAllRead} className="text-xs text-primary-400 hover:text-primary-300">Mark all read</button>}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="text-center py-8 text-slate-500 text-sm">No notifications yet</div>
                  ) : notifications.slice(0, 10).map(n => (
                    <div key={n._id} className={`px-4 py-3 hover:bg-white/5 transition-colors border-b border-slate-700/20 ${!n.isRead ? 'bg-primary-500/5' : ''}`}>
                      <div className="flex items-start gap-3">
                        {n.sender?.avatar && <img src={n.sender.avatar} className="w-8 h-8 rounded-full shrink-0 mt-0.5" />}
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-slate-200 font-medium">{n.title}</div>
                          <div className="text-xs text-slate-400 mt-0.5 line-clamp-2">{n.body}</div>
                          <div className="text-xs text-slate-600 mt-1">{new Date(n.createdAt).toLocaleDateString()}</div>
                        </div>
                        {!n.isRead && <div className="w-2 h-2 bg-primary-500 rounded-full shrink-0 mt-1.5" />}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Avatar */}
        <Link to={`/profile/${user?._id}`} className="flex items-center gap-2 group">
          <img src={user?.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${user?.username}`}
            className="w-8 h-8 rounded-full ring-2 ring-transparent group-hover:ring-primary-500/50 transition-all object-cover" alt={user?.name} />
        </Link>
      </div>
    </header>
  );
}
