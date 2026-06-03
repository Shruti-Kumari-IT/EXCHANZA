import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { exchangeAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { HiX, HiArrowRight } from 'react-icons/hi';
import { useSelector } from 'react-redux';

export default function ExchangeRequestModal({ targetUser, onClose, onSuccess }) {
  const { user } = useSelector(s => s.auth);
  const [senderSkillName, setSenderSkillName] = useState('');
  const [receiverSkillName, setReceiverSkillName] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!senderSkillName || !receiverSkillName) { toast.error('Please select skills for both sides'); return; }
    setLoading(true);
    try {
      await exchangeAPI.sendRequest({
        receiverId: targetUser._id,
        senderSkill: { name: senderSkillName },
        receiverSkill: { name: receiverSkillName },
        message,
      });
      toast.success('Exchange request sent! 🎉');
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to send request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className="glass-dark rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold gradient-text">Request Exchange</h2>
            <p className="text-sm text-slate-400">with {targetUser.name}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1"><HiX size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* You teach */}
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">You'll Teach</label>
            <select value={senderSkillName} onChange={e => setSenderSkillName(e.target.value)} className="input-field">
              <option value="">Select your skill...</option>
              {user?.skillsToTeach?.map(s => <option key={s._id || s.name} value={s.name}>{s.name}</option>)}
            </select>
          </div>

          <div className="flex items-center justify-center text-primary-500"><HiArrowRight size={20} /></div>

          {/* You learn */}
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">You'll Learn</label>
            <select value={receiverSkillName} onChange={e => setReceiverSkillName(e.target.value)} className="input-field">
              <option value="">Select their skill...</option>
              {targetUser?.skillsToTeach?.map(s => <option key={s._id || s.name} value={s.name}>{s.name}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Message (optional)</label>
            <textarea value={message} onChange={e => setMessage(e.target.value)} rows={3}
              placeholder="Tell them why you'd like to exchange skills..."
              className="input-field resize-none" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
