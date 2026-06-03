import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { exchangeAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { HiArrowLeft, HiChat, HiCalendar, HiCheck, HiX } from 'react-icons/hi';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

export default function ExchangeDetailPage() {
  const { id } = useParams();
  const { user } = useSelector(s => s.auth);
  const navigate = useNavigate();
  const [exchange, setExchange] = useState(null);
  const [loading, setLoading] = useState(true);
  const [responding, setResponding] = useState(false);

  useEffect(() => {
    exchangeAPI.getExchange(id)
      .then(r => setExchange(r.data))
      .catch(() => { toast.error('Exchange not found'); navigate('/exchanges'); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleRespond = async (status) => {
    setResponding(true);
    try {
      const res = await exchangeAPI.respondToRequest(id, { status });
      setExchange(res.data);
      toast.success(`Exchange ${status}!`);
    } catch (err) { toast.error(err.message || 'Failed'); }
    finally { setResponding(false); }
  };

  const handleComplete = async () => {
    setResponding(true);
    try {
      const res = await exchangeAPI.completeExchange(id);
      setExchange(res.data);
      toast.success('Exchange completed! 🏆 XP awarded!');
    } catch (err) { toast.error(err.message || 'Failed'); }
    finally { setResponding(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  if (!exchange) return null;

  const isSender = exchange.sender?._id === user?._id;
  const partner = isSender ? exchange.receiver : exchange.sender;
  const canRespond = !isSender && exchange.status === 'pending';

  return (
    <div className="max-w-2xl mx-auto animate-in">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="text-slate-400 hover:text-white p-1"><HiArrowLeft size={20} /></button>
        <h1 className="text-2xl font-black gradient-text">Exchange Details</h1>
      </div>

      <div className="card mb-5">
        <div className="flex items-center gap-4 mb-6">
          <img src={partner?.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${partner?.username}`} className="w-14 h-14 rounded-2xl object-cover" />
          <div>
            <Link to={`/profile/${partner?._id}`} className="text-xl font-bold text-slate-100 hover:text-primary-300">{partner?.name}</Link>
            <div className="text-sm text-slate-400">@{partner?.username}</div>
          </div>
          <div className="ml-auto">
            <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${exchange.status === 'pending' ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' : exchange.status === 'accepted' ? 'text-green-400 bg-green-500/10 border-green-500/20' : exchange.status === 'completed' ? 'text-blue-400 bg-blue-500/10 border-blue-500/20' : 'text-red-400 bg-red-500/10 border-red-500/20'}`}>
              {exchange.status.charAt(0).toUpperCase() + exchange.status.slice(1)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="glass-dark rounded-xl p-4">
            <div className="text-xs text-slate-500 mb-2 uppercase tracking-wide">{isSender ? 'You Teach' : `${exchange.sender?.name} Teaches`}</div>
            <div className="text-lg font-bold text-primary-300">{exchange.senderSkill?.name}</div>
            {exchange.senderSkill?.level && <div className="text-xs text-slate-500 mt-1">{exchange.senderSkill.level}</div>}
          </div>
          <div className="glass-dark rounded-xl p-4">
            <div className="text-xs text-slate-500 mb-2 uppercase tracking-wide">{isSender ? `${exchange.receiver?.name} Teaches` : 'You Teach'}</div>
            <div className="text-lg font-bold text-violet-300">{exchange.receiverSkill?.name}</div>
            {exchange.receiverSkill?.level && <div className="text-xs text-slate-500 mt-1">{exchange.receiverSkill.level}</div>}
          </div>
        </div>

        {exchange.message && (
          <div className="glass-dark rounded-xl p-4 mb-6">
            <div className="text-xs text-slate-500 mb-2">Message</div>
            <p className="text-slate-300 italic">"{exchange.message}"</p>
          </div>
        )}

        <div className="text-xs text-slate-500">Requested {format(new Date(exchange.createdAt), 'MMMM d, yyyy')}</div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 flex-wrap">
        {canRespond && (
          <>
            <button onClick={() => handleRespond('accepted')} disabled={responding} className="btn-primary flex-1 flex items-center justify-center gap-2 py-3">
              <HiCheck size={18} /> Accept Exchange
            </button>
            <button onClick={() => handleRespond('rejected')} disabled={responding} className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 flex-1 rounded-xl py-3 font-medium text-sm flex items-center justify-center gap-2 transition-all">
              <HiX size={18} /> Reject
            </button>
          </>
        )}
        {exchange.status === 'accepted' && (
          <>
            {exchange.chatRoom && (
              <Link to={`/chat/${exchange.chatRoom}`} className="btn-primary flex-1 flex items-center justify-center gap-2 py-3 text-sm">
                <HiChat size={16} /> Open Chat
              </Link>
            )}
            <Link to="/sessions" className="btn-secondary flex-1 flex items-center justify-center gap-2 py-3 text-sm">
              <HiCalendar size={16} /> Schedule Session
            </Link>
            <button onClick={handleComplete} disabled={responding} className="btn-secondary flex-1 py-3 text-sm text-green-400 hover:text-green-300 flex items-center justify-center gap-2">
              <HiCheck size={16} /> Mark Complete
            </button>
          </>
        )}
        {isSender && exchange.status === 'pending' && (
          <button onClick={() => handleRespond('cancelled')} disabled={responding} className="btn-secondary flex-1 py-3 text-sm text-red-400 hover:text-red-300">
            Cancel Request
          </button>
        )}
      </div>
    </div>
  );
}
