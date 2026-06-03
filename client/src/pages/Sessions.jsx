import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { sessionAPI, exchangeAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { HiCalendar, HiClock, HiExternalLink, HiCheck, HiX, HiStar } from 'react-icons/hi';
import { format, isPast, isFuture } from 'date-fns';

const STATUS_STYLE = {
  scheduled: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  'in-progress': 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  completed: 'text-green-400 bg-green-500/10 border-green-500/20',
  cancelled: 'text-red-400 bg-red-500/10 border-red-500/20',
  'no-show': 'text-slate-400 bg-slate-700/20 border-slate-600/20',
};

function ScheduleModal({ exchanges, onClose, onScheduled }) {
  const [form, setForm] = useState({ exchangeId: '', title: '', scheduledAt: '', duration: 60, platform: 'Google Meet', meetingLink: '', description: '', skill: { name: '' } });
  const [loading, setLoading] = useState(false);
  const accepted = exchanges.filter(e => e.status === 'accepted');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await sessionAPI.scheduleSession(form);
      toast.success('Session scheduled! 📅');
      onScheduled();
      onClose();
    } catch (err) { toast.error(err.message || 'Failed to schedule'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        onClick={e => e.stopPropagation()} className="glass-dark rounded-2xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold gradient-text">Schedule Session</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><HiX size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Exchange</label>
            <select value={form.exchangeId} onChange={e => setForm({...form, exchangeId: e.target.value})} required className="input-field">
              <option value="">Select active exchange...</option>
              {accepted.map(ex => {
                const partner = ex.sender?._id !== undefined ? ex.receiver : ex.sender;
                return <option key={ex._id} value={ex._id}>{partner?.name || 'Partner'} — {ex.senderSkill?.name} ↔ {ex.receiverSkill?.name}</option>;
              })}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Session Title</label>
            <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required placeholder="e.g. React Hooks Deep Dive" className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Date & Time</label>
              <input type="datetime-local" value={form.scheduledAt} onChange={e => setForm({...form, scheduledAt: e.target.value})} required className="input-field" min={new Date().toISOString().slice(0,16)} />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Duration (min)</label>
              <select value={form.duration} onChange={e => setForm({...form, duration: parseInt(e.target.value)})} className="input-field">
                {[30, 45, 60, 90, 120].map(d => <option key={d} value={d}>{d} min</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Platform</label>
              <select value={form.platform} onChange={e => setForm({...form, platform: e.target.value})} className="input-field">
                {['Google Meet', 'Zoom', 'Microsoft Teams', 'Discord', 'Other'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Meeting Link</label>
              <input value={form.meetingLink} onChange={e => setForm({...form, meetingLink: e.target.value})} placeholder="https://..." className="input-field" />
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Skill to Cover</label>
            <input value={form.skill.name} onChange={e => setForm({...form, skill: {...form.skill, name: e.target.value}})} placeholder="e.g. React Hooks" className="input-field" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading || accepted.length === 0} className="btn-primary flex-1">
              {loading ? 'Scheduling...' : 'Schedule Session'}
            </button>
          </div>
          {accepted.length === 0 && <p className="text-xs text-yellow-400 text-center">You need an accepted exchange to schedule a session</p>}
        </form>
      </motion.div>
    </div>
  );
}

function RateModal({ session, userId, onClose, onRated }) {
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await sessionAPI.rateSession(session._id, { rating, review });
      toast.success('Rating submitted! ⭐');
      onRated();
      onClose();
    } catch (err) { toast.error(err.message || 'Failed to rate'); }
    finally { setLoading(false); }
  };
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={e => e.stopPropagation()} className="glass-dark rounded-2xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold gradient-text mb-4">Rate Session</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex justify-center gap-2">
            {[1,2,3,4,5].map(s => (
              <button key={s} type="button" onClick={() => setRating(s)}>
                <HiStar size={32} className={s <= rating ? 'text-yellow-400' : 'text-slate-600'} />
              </button>
            ))}
          </div>
          <textarea value={review} onChange={e => setReview(e.target.value)} rows={3} placeholder="Write a review (optional)..." className="input-field resize-none" />
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">{loading ? 'Submitting...' : 'Submit Rating'}</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function SessionsPage() {
  const { user } = useSelector(s => s.auth);
  const [sessions, setSessions] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showSchedule, setShowSchedule] = useState(false);
  const [rateSession, setRateSession] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [sessRes, exchRes] = await Promise.all([sessionAPI.getMySessions({}), exchangeAPI.getMyExchanges({ status: 'accepted' })]);
      setSessions(sessRes.data || []);
      setExchanges(exchRes.data || []);
    } catch { toast.error('Failed to load sessions'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = filter === 'all' ? sessions : sessions.filter(s => s.status === filter);

  const handleComplete = async (id) => {
    try {
      await sessionAPI.completeSession(id);
      toast.success('Session marked as completed! 🎉 XP awarded!');
      load();
    } catch (err) { toast.error(err.message || 'Failed'); }
  };

  return (
    <div className="animate-in">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black gradient-text mb-1">Sessions</h1>
          <p className="text-slate-400">Schedule and track your learning sessions</p>
        </div>
        <button onClick={() => setShowSchedule(true)} className="btn-primary text-sm">+ Schedule Session</button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total', value: sessions.length, icon: '📅' },
          { label: 'Scheduled', value: sessions.filter(s => s.status === 'scheduled').length, icon: '⏳' },
          { label: 'Completed', value: sessions.filter(s => s.status === 'completed').length, icon: '✅' },
          { label: 'Hours Taught', value: `${Math.round((user?.totalHoursTaught || 0) * 10) / 10}h`, icon: '⏱️' },
        ].map(stat => (
          <div key={stat.label} className="card text-center py-4">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-xl font-bold text-primary-400">{stat.value}</div>
            <div className="text-xs text-slate-500">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {[{k:'all',l:'All'},{k:'scheduled',l:'Upcoming'},{k:'completed',l:'Completed'},{k:'cancelled',l:'Cancelled'}].map(t => (
          <button key={t.k} onClick={() => setFilter(t.k)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === t.k ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 border border-transparent'}`}>
            {t.l}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" text="Loading sessions..." /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📅</div>
          <h3 className="text-xl font-bold text-slate-300 mb-2">No sessions yet</h3>
          <p className="text-slate-400 mb-6">Schedule your first session with an active exchange partner</p>
          <button onClick={() => setShowSchedule(true)} className="btn-primary">Schedule Session</button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(session => {
            const isTeacher = session.teacher?._id === user?._id;
            const partner = isTeacher ? session.learner : session.teacher;
            const upcoming = isFuture(new Date(session.scheduledAt));
            const canComplete = session.status === 'scheduled' && isPast(new Date(session.scheduledAt));
            const canRate = session.status === 'completed' && (isTeacher ? !session.teacherRating?.value : !session.learnerRating?.value);
            return (
              <motion.div key={session._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
                <div className="flex items-start gap-4 flex-wrap">
                  <div className={`p-3 rounded-xl ${upcoming ? 'bg-primary-500/10' : 'bg-slate-700/30'}`}>
                    <HiCalendar size={22} className={upcoming ? 'text-primary-400' : 'text-slate-400'} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 flex-wrap mb-1">
                      <div>
                        <h3 className="font-bold text-slate-100">{session.title}</h3>
                        <div className="flex items-center gap-3 text-sm text-slate-400 mt-1">
                          <span className="flex items-center gap-1"><HiCalendar size={13} />{format(new Date(session.scheduledAt), 'MMM d, yyyy HH:mm')}</span>
                          <span className="flex items-center gap-1"><HiClock size={13} />{session.duration}min</span>
                          {partner && <span className="flex items-center gap-1">👤 with {partner.name}</span>}
                        </div>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-xs text-slate-500">{session.platform}</span>
                          {session.skill?.name && <span className="skill-tag text-xs">{session.skill.name}</span>}
                          {isTeacher && <span className="text-xs bg-primary-500/10 text-primary-400 border border-primary-500/20 px-2 py-0.5 rounded-full">Teaching</span>}
                        </div>
                      </div>
                      <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${STATUS_STYLE[session.status]}`}>
                        {session.status.charAt(0).toUpperCase() + session.status.slice(1)}
                      </span>
                    </div>
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {session.meetingLink && upcoming && (
                        <a href={session.meetingLink} target="_blank" rel="noopener noreferrer" className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1">
                          Join Meeting <HiExternalLink size={12} />
                        </a>
                      )}
                      {canComplete && (
                        <button onClick={() => handleComplete(session._id)} className="flex items-center gap-1 bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/20 rounded-lg px-3 py-1.5 text-xs font-medium transition-all">
                          <HiCheck size={14} /> Mark Complete
                        </button>
                      )}
                      {canRate && (
                        <button onClick={() => setRateSession(session)} className="flex items-center gap-1 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border border-yellow-500/20 rounded-lg px-3 py-1.5 text-xs font-medium transition-all">
                          <HiStar size={14} /> Rate Session
                        </button>
                      )}
                      {session.status === 'completed' && session.learnerRating?.value && (
                        <div className="flex items-center gap-1 text-xs text-yellow-400">
                          {[...Array(Math.round(session.learnerRating.value))].map((_,i) => <HiStar key={i} size={13} />)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {showSchedule && <ScheduleModal exchanges={exchanges} onClose={() => setShowSchedule(false)} onScheduled={load} />}
      {rateSession && <RateModal session={rateSession} userId={user?._id} onClose={() => setRateSession(null)} onRated={load} />}
    </div>
  );
}
