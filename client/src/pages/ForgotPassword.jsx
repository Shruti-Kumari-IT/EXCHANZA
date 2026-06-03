import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { authAPI } from '../services/api';
import api from '../services/api';
import toast from 'react-hot-toast';
import { HiArrowLeft, HiMail, HiLockClosed, HiCheckCircle, HiExclamation } from 'react-icons/hi';

/* Check if server is reachable before we try */
async function pingServer() {
  try {
    await api.get('/health');
    return true;
  } catch (e) {
    // 4xx means server IS up but route returned an error — still reachable
    if (e?.response || e?.status) return true;
    return false;
  }
}

export default function ForgotPasswordPage() {
  const [email, setEmail]       = useState('');
  const [otp, setOtp]           = useState('');
  const [newPass, setNewPass]   = useState('');
  const [step, setStep]         = useState(1);
  const [loading, setLoading]   = useState(false);
  const [devOtp, setDevOtp]     = useState('');   // shown when email not configured
  const [serverDown, setServerDown] = useState(false);

  /* ── STEP 1: send OTP ── */
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setServerDown(false);

    // Pre-flight server health check
    const alive = await pingServer();
    if (!alive) {
      setServerDown(true);
      setLoading(false);
      return;
    }

    try {
      const res = await authAPI.forgotPassword(email);
      // Dev mode: server returns OTP when email is not configured
      if (res?.data?.otp) {
        setDevOtp(res.data.otp);
        toast.success('OTP generated — see it displayed below (email not configured yet)');
      } else {
        toast.success('OTP sent to your email — check your inbox!');
      }
      setStep(2);
    } catch (err) {
      const msg = err?.message || err?.error || String(err);
      if (!msg || msg.toLowerCase().includes('network') || msg.toLowerCase().includes('fetch')) {
        setServerDown(true);
      } else {
        toast.error(msg || 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  /* ── STEP 2: reset password ── */
  const handleReset = async (e) => {
    e.preventDefault();
    if (newPass.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      await authAPI.resetPassword({ email, otp, newPassword: newPass });
      toast.success('Password reset successfully!');
      setStep(3);
    } catch (err) {
      const msg = err?.message || err?.error || String(err);
      if (msg.toLowerCase().includes('network') || msg.toLowerCase().includes('fetch')) {
        setServerDown(true);
      } else {
        toast.error(msg || 'Invalid or expired OTP. Please request a new one.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">

      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black gradient-text mb-2">Reset Password</h1>
        <p className="text-slate-400 text-sm">
          {step === 1 && 'Enter your registered email to receive a one-time password'}
          {step === 2 && 'Enter the OTP and choose a new password'}
          {step === 3 && 'All done — your password has been updated!'}
        </p>
      </div>

      {/* Step dots */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 transition-all ${
              step > s ? 'bg-green-500 text-white' : step === s ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-400'
            }`}>
              {step > s ? <HiCheckCircle size={16} /> : s}
            </div>
            {i < 2 && <div className={`h-px flex-1 transition-all ${step > s ? 'bg-green-500/50' : 'bg-slate-700'}`} />}
          </div>
        ))}
      </div>

      {/* Server down banner */}
      <AnimatePresence>
        {serverDown && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mb-4 rounded-xl p-4 border border-red-500/30 bg-red-500/10">
            <div className="flex items-start gap-3">
              <HiExclamation className="text-red-400 mt-0.5 shrink-0" size={20} />
              <div>
                <p className="text-red-300 font-semibold text-sm mb-1">Backend server is not running</p>
                <p className="text-red-400/80 text-xs leading-relaxed">
                  Open a terminal, go to the <code className="bg-red-900/40 px-1 rounded">server</code> folder and run:
                </p>
                <code className="block mt-2 bg-slate-900 text-green-400 text-xs px-3 py-2 rounded-lg">
                  cd server &nbsp;&amp;&amp;&nbsp; npm start
                </code>
                <p className="text-red-400/80 text-xs mt-2">
                  Keep that terminal open, then try again.
                </p>
                <button onClick={() => setServerDown(false)} className="mt-2 text-xs text-red-400 underline hover:text-red-300">
                  Dismiss
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="glass-dark rounded-2xl p-8">
        <AnimatePresence mode="wait">

          {/* ── STEP 1 ── */}
          {step === 1 && (
            <motion.form key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              onSubmit={handleSendOTP} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 uppercase tracking-wide mb-1.5 block">Email Address</label>
                <div className="relative">
                  <HiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com" required className="input-field pl-10" />
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                {loading
                  ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Checking server…</>
                  : 'Send OTP to Email'}
              </button>
              <p className="text-slate-500 text-xs text-center">
                Use the same email you registered with on EXCHANZA.
              </p>
            </motion.form>
          )}

          {/* ── STEP 2 ── */}
          {step === 2 && (
            <motion.form key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              onSubmit={handleReset} className="space-y-4">

              {/* Dev-mode OTP banner */}
              {devOtp && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-center">
                  <p className="text-amber-400 text-xs font-bold mb-1">📧 Email not configured yet — here's your OTP:</p>
                  <p className="text-white font-mono text-3xl font-black tracking-[0.5rem] my-2">{devOtp}</p>
                  <p className="text-amber-300/70 text-xs">Set your Gmail App Password in <code>server/.env</code> to send real emails</p>
                </div>
              )}

              {!devOtp && (
                <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-4 py-3 text-center">
                  <p className="text-indigo-300 text-xs">OTP sent to <strong className="text-indigo-200">{email}</strong> — check your inbox & spam folder</p>
                </div>
              )}

              <div>
                <label className="text-xs text-slate-400 uppercase tracking-wide mb-1.5 block">6-Digit OTP</label>
                <input value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="_ _ _ _ _ _" required maxLength={6}
                  className="input-field text-center text-3xl tracking-[0.8rem] font-black" />
              </div>

              <div>
                <label className="text-xs text-slate-400 uppercase tracking-wide mb-1.5 block">New Password</label>
                <div className="relative">
                  <HiLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input type="password" value={newPass} onChange={e => setNewPass(e.target.value)}
                    placeholder="Minimum 8 characters" required minLength={8} className="input-field pl-10" />
                </div>
                {newPass.length > 0 && (
                  <div className="flex gap-1 mt-1.5">
                    <div className={`h-1 flex-1 rounded-full transition-all ${newPass.length >= 8 ? 'bg-green-500' : 'bg-slate-700'}`} />
                    <div className={`h-1 flex-1 rounded-full transition-all ${/[A-Z]/.test(newPass) ? 'bg-green-500' : 'bg-slate-700'}`} />
                    <div className={`h-1 flex-1 rounded-full transition-all ${/\d/.test(newPass) ? 'bg-green-500' : 'bg-slate-700'}`} />
                  </div>
                )}
              </div>

              <button type="submit" disabled={loading || otp.length < 6}
                className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50">
                {loading
                  ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Resetting…</>
                  : 'Reset Password →'}
              </button>

              <button type="button" onClick={() => { setStep(1); setDevOtp(''); setOtp(''); }}
                className="w-full text-slate-400 text-sm hover:text-slate-300 transition-colors py-1">
                ← Use a different email
              </button>
            </motion.form>
          )}

          {/* ── STEP 3 ── */}
          {step === 3 && (
            <motion.div key="s3" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="text-center py-4">
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-xl font-black text-white mb-2">Password Updated!</h3>
              <p className="text-slate-400 text-sm mb-6">
                Your password has been reset. Log in with your new password.
              </p>
              <Link to="/login" className="btn-primary block w-full py-3 text-center">Go to Login →</Link>
            </motion.div>
          )}

        </AnimatePresence>

        <div className="mt-5 text-center border-t border-slate-700/50 pt-4">
          <Link to="/login" className="text-slate-400 text-sm hover:text-slate-300 flex items-center justify-center gap-1 transition-colors">
            <HiArrowLeft size={14} /> Back to Login
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
