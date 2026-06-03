import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { logout } from '../../store/slices/authSlice';
import {
  HiHome, HiSearch, HiUser, HiSwitchHorizontal, HiChat,
  HiCalendar, HiUserGroup, HiTrendingUp, HiShieldCheck,
  HiLogout, HiX, HiLightningBolt
} from 'react-icons/hi';

const navItems = [
  { to: '/dashboard', icon: HiHome, label: 'Dashboard' },
  { to: '/explore', icon: HiSearch, label: 'Explore' },
  { to: '/exchanges', icon: HiSwitchHorizontal, label: 'Exchanges' },
  { to: '/chat', icon: HiChat, label: 'Messages' },
  { to: '/sessions', icon: HiCalendar, label: 'Sessions' },
  { to: '/communities', icon: HiUserGroup, label: 'Communities' },
  { to: '/leaderboard', icon: HiTrendingUp, label: 'Leaderboard' },
];

export default function Sidebar({ open, onClose }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(s => s.auth);
  const unread = useSelector(s => s.notifications.unreadCount);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const xpToNextLevel = ((user?.level || 1) * 500);
  const currentXP = (user?.xp || 0) % 500;
  const xpPercent = Math.round((currentXP / xpToNextLevel) * 100 * 5);

  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-64 bg-slate-900/95 border-r border-slate-700/50 z-30 backdrop-blur-xl">
        <SidebarContent user={user} navItems={navItems} unread={unread} xpPercent={xpPercent} currentXP={currentXP} onLogout={handleLogout} />
      </aside>

      {/* Mobile */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="flex lg:hidden flex-col fixed left-0 top-0 h-full w-72 bg-slate-900 border-r border-slate-700/50 z-30"
          >
            <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white p-1">
              <HiX size={20} />
            </button>
            <SidebarContent user={user} navItems={navItems} unread={unread} xpPercent={xpPercent} currentXP={currentXP} onLogout={handleLogout} onNavClick={onClose} />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

function SidebarContent({ user, navItems, unread, xpPercent, currentXP, onLogout, onNavClick }) {
  return (
    <div className="flex flex-col h-full p-4">
      {/* Logo */}
      <div className="mb-8 px-2 pt-2">
        <div className="text-2xl font-black gradient-text tracking-tight">EXCHANZA</div>
        <div className="text-xs text-slate-500 mt-0.5">Skill Exchange Platform</div>
      </div>

      {/* User Card */}
      {user && (
        <NavLink to={`/profile/${user._id}`} onClick={onNavClick} className="flex items-center gap-3 p-3 rounded-xl glass-dark hover:border-primary-500/30 transition-all mb-6 group">
          <div className="relative">
            <img src={user.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${user.username}`} className="w-10 h-10 rounded-full object-cover ring-2 ring-primary-500/30" alt={user.name} />
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-slate-900" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-slate-100 truncate">{user.name}</div>
            <div className="text-xs text-primary-400 flex items-center gap-1">
              <HiLightningBolt size={10} /> Level {user.level || 1} · {user.xp || 0} XP
            </div>
          </div>
        </NavLink>
      )}

      {/* XP Bar */}
      {user && (
        <div className="px-1 mb-6">
          <div className="flex justify-between text-xs text-slate-500 mb-1.5">
            <span>{currentXP} XP</span>
            <span>Next: {(user.level || 1) * 500} XP</span>
          </div>
          <div className="xp-bar">
            <motion.div className="xp-fill" initial={{ width: 0 }} animate={{ width: `${Math.min(xpPercent, 100)}%` }} transition={{ delay: 0.3, duration: 0.8 }} />
          </div>
        </div>
      )}

      {/* Nav Items */}
      <nav className="flex-1 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} onClick={onNavClick}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''} relative`}>
            <Icon size={20} />
            <span>{label}</span>
            {label === 'Messages' && unread > 0 && (
              <span className="ml-auto bg-primary-500 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[20px] text-center">{unread > 9 ? '9+' : unread}</span>
            )}
          </NavLink>
        ))}

        {user?.isAdmin && (
          <NavLink to="/admin" onClick={onNavClick} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <HiShieldCheck size={20} />
            <span>Admin</span>
          </NavLink>
        )}
      </nav>

      {/* Bottom */}
      <div className="pt-4 border-t border-slate-700/50 space-y-1">
        <NavLink to={`/profile/${user?._id}`} onClick={onNavClick} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <HiUser size={20} /><span>My Profile</span>
        </NavLink>
        <button onClick={onLogout} className="nav-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
          <HiLogout size={20} /><span>Log Out</span>
        </button>
      </div>
    </div>
  );
}
