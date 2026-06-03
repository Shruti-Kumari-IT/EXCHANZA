import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { userAPI } from '../services/api';
import BadgeChip from '../components/common/Badge';
import ExchangeRequestModal from '../components/common/ExchangeRequestModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { HiLocationMarker, HiGlobeAlt, HiPencil, HiStar, HiLightningBolt, HiUserAdd, HiUserRemove } from 'react-icons/hi';
import { FaGithub, FaLinkedin, FaTwitter } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { id } = useParams();
  const { user: me } = useSelector(s => s.auth);
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showExchange, setShowExchange] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const isMe = me?._id === id || id === 'me';

  useEffect(() => {
    const userId = isMe ? me?._id : id;
    if (!userId) { navigate('/dashboard'); return; }
    setLoading(true);
    userAPI.getUser(userId)
      .then(r => {
        setProfile(r.data);
        setIsFollowing(r.data.followers?.includes(me?._id));
      })
      .catch(() => toast.error('User not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleFollow = async () => {
    setFollowLoading(true);
    try {
      const res = await userAPI.toggleFollow(profile._id);
      setIsFollowing(res.data.following);
      toast.success(res.data.following ? 'Following!' : 'Unfollowed');
      setProfile(p => ({ ...p, followers: res.data.following ? [...(p.followers || []), me._id] : (p.followers || []).filter(f => f !== me._id) }));
    } catch { toast.error('Failed to update follow'); }
    finally { setFollowLoading(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" text="Loading profile..." /></div>;
  if (!profile) return <div className="text-center py-20 text-slate-400">User not found</div>;

  const levelTitles = ['Novice', 'Apprentice', 'Practitioner', 'Expert', 'Master', 'Legend'];
  const levelTitle = levelTitles[Math.min(Math.floor((profile.level || 1) / 5), levelTitles.length - 1)];

  return (
    <div className="max-w-4xl mx-auto animate-in">
      {/* Cover */}
      <div className="relative h-48 rounded-2xl overflow-hidden mb-16 bg-gradient-to-r from-primary-900 via-slate-800 to-violet-900">
        {profile.coverImage && <img src={profile.coverImage} className="w-full h-full object-cover" alt="Cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent" />
        {isMe && (
          <Link to="/profile/edit" className="absolute top-4 right-4 btn-secondary py-1.5 px-3 text-sm flex items-center gap-1.5">
            <HiPencil size={14} /> Edit Profile
          </Link>
        )}
        {/* Avatar */}
        <div className="absolute -bottom-12 left-6">
          <div className="relative">
            <img src={profile.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${profile.username}`}
              className="w-24 h-24 rounded-2xl border-4 border-slate-900 object-cover" alt={profile.name} />
            <div className="absolute -bottom-1 -right-1 bg-primary-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              Lv.{profile.level || 1}
            </div>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8 px-0">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-black text-white">{profile.name}</h1>
            {profile.isAdmin && <span className="text-xs bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 px-2 py-0.5 rounded-full">Admin</span>}
          </div>
          <div className="text-slate-400 text-sm">@{profile.username} · <span className="text-primary-400">{levelTitle}</span></div>
          {profile.bio && <p className="text-slate-300 mt-3 max-w-xl leading-relaxed">{profile.bio}</p>}
          <div className="flex flex-wrap gap-4 mt-3 text-sm text-slate-400">
            {profile.location && <span className="flex items-center gap-1"><HiLocationMarker size={14} />{profile.location}</span>}
            {profile.college && <span className="flex items-center gap-1">🎓 {profile.college}</span>}
            {profile.website && <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary-400 transition-colors"><HiGlobeAlt size={14} />{profile.website}</a>}
          </div>
          {/* Social Links */}
          <div className="flex gap-3 mt-3">
            {profile.socialLinks?.github && <a href={`https://github.com/${profile.socialLinks.github}`} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors"><FaGithub size={18} /></a>}
            {profile.socialLinks?.linkedin && <a href={`https://linkedin.com/in/${profile.socialLinks.linkedin}`} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-400 transition-colors"><FaLinkedin size={18} /></a>}
            {profile.socialLinks?.twitter && <a href={`https://twitter.com/${profile.socialLinks.twitter}`} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-sky-400 transition-colors"><FaTwitter size={18} /></a>}
          </div>
        </div>

        {/* Actions */}
        {!isMe && me && (
          <div className="flex gap-3">
            <button onClick={handleFollow} disabled={followLoading}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${isFollowing ? 'btn-secondary' : 'btn-primary'}`}>
              {isFollowing ? <><HiUserRemove size={15} /> Unfollow</> : <><HiUserAdd size={15} /> Follow</>}
            </button>
            <button onClick={() => setShowExchange(true)} className="btn-primary text-sm">Exchange Skills</button>
          </div>
        )}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { icon: '⚡', label: 'XP', value: profile.xp || 0, color: 'text-primary-400' },
          { icon: '⭐', label: 'Rating', value: (profile.reputationScore || 0).toFixed(1), color: 'text-yellow-400' },
          { icon: '📅', label: 'Sessions', value: profile.totalSessionsCompleted || 0, color: 'text-green-400' },
          { icon: '👥', label: 'Followers', value: profile.followers?.length || 0, color: 'text-violet-400' },
        ].map(stat => (
          <div key={stat.label} className="card text-center py-4">
            <div className="text-xl mb-1">{stat.icon}</div>
            <div className={`text-xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Badges */}
      {profile.badges?.length > 0 && (
        <div className="card mb-6">
          <h3 className="font-bold text-slate-100 mb-4">🏆 Badges ({profile.badges.length})</h3>
          <div className="flex flex-wrap gap-2">
            {profile.badges.map(badge => <BadgeChip key={badge._id} badge={badge} />)}
          </div>
        </div>
      )}

      {/* Skills Grid */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h3 className="font-bold text-slate-100 mb-4">✅ Skills I Teach</h3>
          {profile.skillsToTeach?.length > 0 ? (
            <div className="space-y-2">
              {profile.skillsToTeach.map(s => (
                <div key={s._id || s.name} className="flex items-center justify-between py-2 border-b border-slate-700/30 last:border-0">
                  <span className="text-slate-200 font-medium text-sm">{s.name}</span>
                  <div className="flex items-center gap-2">
                    {s.category && <span className="text-xs text-slate-500">{s.category}</span>}
                    <span className={`text-xs px-2 py-0.5 rounded-full border
                      ${s.level === 'Expert' ? 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20' :
                        s.level === 'Advanced' ? 'bg-blue-500/10 text-blue-300 border-blue-500/20' :
                        s.level === 'Intermediate' ? 'bg-green-500/10 text-green-300 border-green-500/20' :
                        'bg-slate-700 text-slate-400 border-slate-600'}`}>
                      {s.level}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-slate-500 text-sm">No teaching skills added yet</p>}
        </div>

        <div className="card">
          <h3 className="font-bold text-slate-100 mb-4">📚 Skills I Want to Learn</h3>
          {profile.skillsToLearn?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {profile.skillsToLearn.map(s => <span key={s._id || s.name} className="skill-tag-learn">{s.name}</span>)}
            </div>
          ) : <p className="text-slate-500 text-sm">No learning goals added yet</p>}
        </div>
      </div>

      {showExchange && <ExchangeRequestModal targetUser={profile} onClose={() => setShowExchange(false)} />}
    </div>
  );
}
