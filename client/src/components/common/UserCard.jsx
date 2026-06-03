import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiStar, HiLightningBolt, HiLocationMarker, HiArrowRight } from 'react-icons/hi';
import { useState } from 'react';
import { exchangeAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function UserCard({ user, showCompatibility = false, onExchange }) {
  const [requesting, setRequesting] = useState(false);

  const handleExchange = async (e) => {
    e.preventDefault();
    if (onExchange) { onExchange(user); return; }
  };

  return (
    <motion.div whileHover={{ y: -4, scale: 1.01 }} transition={{ duration: 0.2 }} className="card-hover group relative overflow-hidden">
      {/* Gradient accent */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 to-violet-500/0 group-hover:from-primary-500/5 group-hover:to-violet-500/5 transition-all duration-300 rounded-2xl" />

      {showCompatibility && user.compatibilityScore !== undefined && (
        <div className="absolute top-3 right-3 bg-primary-500/20 border border-primary-500/30 text-primary-300 text-xs font-bold px-2 py-1 rounded-lg">
          {user.compatibilityScore}% match
        </div>
      )}

      <Link to={`/profile/${user._id}`} className="block">
        <div className="flex items-start gap-4 mb-4">
          <div className="relative shrink-0">
            <img src={user.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${user.username}`}
              className="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-700 group-hover:ring-primary-500/40 transition-all" alt={user.name} />
            <div className="absolute -bottom-1 -right-1 bg-slate-900 rounded-full p-0.5">
              <div className="bg-primary-500/20 text-primary-400 text-[9px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap">
                Lv.{user.level || 1}
              </div>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-slate-100 truncate group-hover:text-primary-300 transition-colors">{user.name}</h3>
            <div className="text-xs text-slate-500 mb-1">@{user.username}</div>
            {user.location && (
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <HiLocationMarker size={11} />{user.location}
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 mb-4 text-xs">
          <div className="flex items-center gap-1 text-yellow-400">
            <HiStar size={13} />
            <span className="font-semibold">{user.reputationScore?.toFixed(1) || '0.0'}</span>
          </div>
          <div className="flex items-center gap-1 text-primary-400">
            <HiLightningBolt size={13} />
            <span className="font-semibold">{user.xp || 0} XP</span>
          </div>
          <div className="text-slate-500">
            {user.totalSessionsCompleted || 0} sessions
          </div>
        </div>

        {/* Bio */}
        {user.bio && <p className="text-xs text-slate-400 mb-4 line-clamp-2">{user.bio}</p>}

        {/* Skills Teaching */}
        {user.skillsToTeach?.length > 0 && (
          <div className="mb-2">
            <div className="text-[10px] text-slate-500 mb-1.5 uppercase tracking-wide font-medium">Teaches</div>
            <div className="flex flex-wrap gap-1.5">
              {user.skillsToTeach.slice(0, 3).map(s => (
                <span key={s._id || s.name} className="skill-tag text-xs">{s.name}</span>
              ))}
              {user.skillsToTeach.length > 3 && <span className="text-xs text-slate-500 self-center">+{user.skillsToTeach.length - 3}</span>}
            </div>
          </div>
        )}

        {/* Skills Learning */}
        {user.skillsToLearn?.length > 0 && (
          <div>
            <div className="text-[10px] text-slate-500 mb-1.5 uppercase tracking-wide font-medium">Wants to Learn</div>
            <div className="flex flex-wrap gap-1.5">
              {user.skillsToLearn.slice(0, 3).map(s => (
                <span key={s._id || s.name} className="skill-tag-learn text-xs">{s.name}</span>
              ))}
            </div>
          </div>
        )}
      </Link>

      {/* CTA */}
      <button onClick={handleExchange}
        className="mt-4 w-full btn-primary py-2 text-sm flex items-center justify-center gap-2 group/btn">
        Request Exchange <HiArrowRight className="group-hover/btn:translate-x-1 transition-transform" size={14} />
      </button>
    </motion.div>
  );
}
