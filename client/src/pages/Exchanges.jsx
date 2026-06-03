import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { fetchMyExchanges } from '../store/slices/exchangeSlice';
import { exchangeAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { HiCheck, HiX, HiClock, HiCheckCircle, HiArrowRight } from 'react-icons/hi';
import { formatDistanceToNow } from 'date-fns';

const STATUS_COLORS = {
  pending: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  accepted: 'text-green-400 bg-green-500/10 border-green-500/20',
  rejected: 'text-red-400 bg-red-500/10 border-red-500/20',
  completed: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  cancelled: 'text-slate-400 bg-slate-700/30 border-slate-600/30',
};
const STATUS_LABELS = { pending: '⏳ Pending', accepted: '✅ Active', rejected: '❌ Rejected', completed: '🏆 Completed', cancelled: 'Cancelled' };

export default function ExchangesPage() {
  const dispatch = useDispatch();
  const { items, loading } = useSelector(s => s.exchanges);
  const { user } = useSelector(s => s.auth);
  const [filter, setFilter] = useState('all');
  const [responding, setResponding] = useState(null);

  useEffect(() => {
    dispatch(fetchMyExchanges({}));
  }, []);

  const filtered = filter === 'all' ? items : items.filter(e => e.status === filter);
  const tabs = [
    { key: 'all', label: 'All', count: items.length },
    { key: 'pending', label: 'Pending', count: items.filter(e => e.status === 'pending').length },
    { key: 'accepted', label: 'Active', count: items.filter(e => e.status === 'accepted').length },
    { key: 'completed', label: 'Done', count: items.filter(e => e.status === 'completed').length },
  ];

  const handleRespond = async (exchangeId, status, reason = '') => {
    setResponding(exchangeId);
    try {
      await exchangeAPI.respondToRequest(exchangeId, { status, rejectionReason: reason });
      toast.success(`Exchange ${status}!`);
      dispatch(fetchMyExchanges({}));
    } catch (err) { toast.error(err.message || 'Failed to respond'); }
    finally { setResponding(null); }
  };

  return (
    <div className="animate-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-black gradient-text mb-1">Exchanges</h1>
          <p className="text-slate-400">Manage your skill exchange requests</p>
        </div>
        <Link to="/explore" className="btn-primary text-sm">Find Partners →</Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${filter === tab.key ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 border border-transparent'}`}>
            {tab.label}
            {tab.count > 0 && <span className={`text-xs rounded-full px-1.5 min-w-[20px] text-center ${filter === tab.key ? 'bg-primary-500/30' : 'bg-slate-700'}`}>{tab.count}</span>}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" text="Loading exchanges..." /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔄</div>
          <h3 className="text-xl font-bold text-slate-300 mb-2">No exchanges found</h3>
          <p className="text-slate-400 mb-6">Start by exploring and requesting a skill exchange!</p>
          <Link to="/explore" className="btn-primary">Find Partners</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(exchange => {
            const isSender = exchange.sender?._id === user?._id;
            const partner = isSender ? exchange.receiver : exchange.sender;
            return (
              <motion.div key={exchange._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="card hover:border-primary-500/20 transition-all">
                <div className="flex items-start gap-4 flex-wrap">
                  <img src={partner?.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${partner?.username}`}
                    className="w-12 h-12 rounded-xl object-cover shrink-0" alt={partner?.name} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 flex-wrap mb-2">
                      <div>
                        <h3 className="font-bold text-slate-100">{partner?.name}</h3>
                        <p className="text-sm text-slate-400">
                          {isSender ? 'You offered' : 'They offered'}: <span className="text-primary-300">{exchange.senderSkill?.name}</span>
                          {' '} ↔ {isSender ? 'want to learn' : 'wants to learn'}: <span className="text-violet-300">{exchange.receiverSkill?.name}</span>
                        </p>
                        {exchange.message && <p className="text-xs text-slate-500 mt-1 italic">"{exchange.message}"</p>}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${STATUS_COLORS[exchange.status]}`}>
                          {STATUS_LABELS[exchange.status]}
                        </span>
                        <span className="text-xs text-slate-500">{formatDistanceToNow(new Date(exchange.createdAt), { addSuffix: true })}</span>
                      </div>
                    </div>

                    <div className="flex gap-2 flex-wrap">
                      <Link to={`/exchanges/${exchange._id}`} className="btn-ghost text-xs py-1.5 px-3">View Details</Link>

                      {/* Accept/Reject for receiver on pending */}
                      {!isSender && exchange.status === 'pending' && (
                        <>
                          <button onClick={() => handleRespond(exchange._id, 'accepted')} disabled={responding === exchange._id}
                            className="flex items-center gap-1 bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/20 rounded-lg px-3 py-1.5 text-xs font-medium transition-all">
                            <HiCheck size={14} /> Accept
                          </button>
                          <button onClick={() => handleRespond(exchange._id, 'rejected')} disabled={responding === exchange._id}
                            className="flex items-center gap-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg px-3 py-1.5 text-xs font-medium transition-all">
                            <HiX size={14} /> Reject
                          </button>
                        </>
                      )}

                      {exchange.status === 'accepted' && (
                        <>
                          <Link to={`/chat/${exchange.chatRoom}`} className="btn-primary text-xs py-1.5 px-3">Open Chat</Link>
                          <Link to="/sessions" className="btn-secondary text-xs py-1.5 px-3">Schedule Session</Link>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
