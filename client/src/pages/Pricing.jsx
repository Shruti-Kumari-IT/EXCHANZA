import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiCheck, HiX, HiLightningBolt, HiStar, HiShieldCheck, HiCreditCard, HiQrcode, HiArrowLeft } from 'react-icons/hi';
import { useTheme } from '../context/ThemeContext';
import ExchanzaLogo from '../components/ExchanzaLogo';
import toast from 'react-hot-toast';

/* ───────────────────────────────────────────────────────────
   PLAN DATA
─────────────────────────────────────────────────────────── */
const PLANS = [
  {
    id: 'free', name: 'Free', icon: '🌱',
    price: { monthly: 0, yearly: 0 },
    desc: 'Perfect for getting started with skill exchange.',
    color: '#64748b', grad: 'from-slate-500 to-slate-600',
    border: 'border-slate-600/40',
    features: [
      { t: '5 exchange requests/month', ok: true },
      { t: 'Basic skill matching', ok: true },
      { t: 'Community access (read-only)', ok: true },
      { t: 'Real-time chat (limited)', ok: true },
      { t: '2 active sessions/month', ok: true },
      { t: 'XP & badges', ok: true },
      { t: 'Priority matching', ok: false },
      { t: 'Unlimited exchanges', ok: false },
      { t: 'Advanced analytics', ok: false },
      { t: 'Verified badge', ok: false },
    ],
  },
  {
    id: 'pro', name: 'Pro', icon: '⚡', popular: true,
    price: { monthly: 299, yearly: 249 },
    desc: 'For serious learners who want to exchange faster.',
    color: '#6366f1', grad: 'from-indigo-500 to-violet-600',
    border: 'border-indigo-500/50',
    features: [
      { t: 'Unlimited exchange requests', ok: true },
      { t: 'Smart AI-powered matching', ok: true },
      { t: 'Full community access + posting', ok: true },
      { t: 'Unlimited real-time chat', ok: true },
      { t: 'Unlimited sessions', ok: true },
      { t: 'XP & badges (2× multiplier)', ok: true },
      { t: 'Priority matching', ok: true },
      { t: 'Profile analytics', ok: true },
      { t: 'Advanced analytics', ok: false },
      { t: 'Verified badge', ok: false },
    ],
  },
  {
    id: 'elite', name: 'Elite', icon: '👑',
    price: { monthly: 699, yearly: 579 },
    desc: 'For power users, educators & community builders.',
    color: '#f59e0b', grad: 'from-amber-400 to-orange-500',
    border: 'border-amber-500/50',
    features: [
      { t: 'Everything in Pro', ok: true },
      { t: 'Verified ✓ badge on profile', ok: true },
      { t: 'Create & monetise communities', ok: true },
      { t: 'Advanced analytics dashboard', ok: true },
      { t: 'XP multiplier 3×', ok: true },
      { t: 'Priority support', ok: true },
      { t: 'Early access to new features', ok: true },
      { t: 'Custom profile theme', ok: true },
      { t: 'Export session reports', ok: true },
      { t: 'API access', ok: true },
    ],
  },
];

const FAQ = [
  { q: 'Can I switch plans anytime?', a: 'Yes — upgrade or downgrade at any time. Changes take effect immediately.' },
  { q: 'Is there a free trial for paid plans?', a: 'Yes! Pro and Elite come with a 7-day free trial. No payment info required to start.' },
  { q: 'What payment methods are accepted?', a: 'PhonePe, Paytm, Google Pay, and Credit / Debit cards (Visa, Mastercard, RuPay).' },
  { q: 'Do unused exchanges carry over?', a: 'On Free, limits reset monthly. Pro and Elite have unlimited exchanges so nothing expires.' },
  { q: 'Can I cancel anytime?', a: 'Absolutely. No lock-ins, no cancellation fees. Cancel from your profile settings.' },
];

/* ───────────────────────────────────────────────────────────
   PAYMENT METHODS CONFIG
─────────────────────────────────────────────────────────── */
const PAY_METHODS = [
  { id: 'phonepe',  label: 'PhonePe',   emoji: '💜', color: '#6B3FA0', bg: '#f3eeff', borderColor: '#6B3FA0' },
  { id: 'gpay',     label: 'Google Pay', emoji: '🅖',  color: '#1a73e8', bg: '#e8f0fe', borderColor: '#1a73e8' },
  { id: 'paytm',    label: 'Paytm',     emoji: '💙', color: '#00b9f1', bg: '#e0f7ff', borderColor: '#00b9f1' },
  { id: 'card',     label: 'Card',      emoji: '💳', color: '#10b981', bg: '#ecfdf5', borderColor: '#10b981' },
];

/* ───────────────────────────────────────────────────────────
   PAYMENT MODAL
─────────────────────────────────────────────────────────── */
function PaymentModal({ plan, billing, dark, onClose }) {
  const [method, setMethod] = useState(null);
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvv: '' });
  const [paid, setPaid] = useState(false);
  const amount = plan.price[billing];

  const bg     = dark ? '#0a0f1e' : '#ffffff';
  const text   = dark ? '#f1f5f9' : '#0f172a';
  const muted  = dark ? '#94a3b8' : '#64748b';
  const border = dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  const inputBg = dark ? 'rgba(255,255,255,0.05)' : '#f8faff';
  const inputBorder = dark ? 'rgba(255,255,255,0.12)' : '#c7d2fe';

  const handleCardPay = (e) => {
    e.preventDefault();
    toast.success('Payment details submitted! We will verify and activate your plan within 2–4 hours.');
    setPaid(true);
  };

  const handleUpiPaid = () => {
    toast.success('Thank you! Send the screenshot to WhatsApp +91 82714 60401 to activate your plan.');
    setPaid(true);
  };

  const inp = (placeholder, value, onChange, type = 'text', maxLen) => (
    <input type={type} placeholder={placeholder} value={value} onChange={onChange} maxLength={maxLen}
      required style={{ width: '100%', background: inputBg, border: `1.5px solid ${inputBorder}`, borderRadius: 12,
        padding: '10px 14px', color: text, fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
  );

  return (
    <motion.div className="fixed inset-0 z-[300] flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(12px)' }} />
      <motion.div initial={{ scale: 0.85, opacity: 0, y: 40 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0 }} transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        onClick={e => e.stopPropagation()}
        style={{ background: bg, border: `2px solid ${plan.color}40`, boxShadow: `0 0 80px ${plan.color}30, 0 24px 60px rgba(0,0,0,0.4)`,
          borderRadius: 24, width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto', position: 'relative', zIndex: 10 }}>

        {/* Header */}
        <div style={{ background: `linear-gradient(135deg, ${plan.color}22, ${plan.color}10)`, borderBottom: `1px solid ${border}`, padding: '24px 28px' }}>
          <button onClick={onClose}
            style={{ position: 'absolute', top: 16, right: 16, width: 32, height: 32, borderRadius: '50%', background: `${plan.color}20`, border: 'none',
              color: plan.color, cursor: 'pointer', fontSize: 18, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 32 }}>{plan.icon}</span>
            <div>
              <h2 style={{ color: text, fontWeight: 900, fontSize: 22, margin: 0 }}>{plan.name} Plan</h2>
              <p style={{ color: muted, margin: '2px 0 0', fontSize: 13 }}>
                ₹{amount}/mo · Billed {billing === 'yearly' ? 'annually' : 'monthly'}
              </p>
            </div>
            <div style={{ marginLeft: 'auto', background: `linear-gradient(135deg, ${plan.color}, ${plan.color}cc)`,
              color: '#fff', fontWeight: 900, fontSize: 22, padding: '4px 12px', borderRadius: 10 }}>
              ₹{amount}
            </div>
          </div>
        </div>

        <div style={{ padding: '24px 28px' }}>
          {paid ? (
            /* ── SUCCESS ── */
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
              <h3 style={{ color: text, fontWeight: 900, fontSize: 22, margin: '0 0 8px' }}>Payment Submitted!</h3>
              <p style={{ color: muted, fontSize: 14, lineHeight: 1.6, margin: '0 0 24px' }}>
                Your {plan.name} plan will be activated within <strong style={{ color: text }}>2–4 hours</strong> after we verify your payment.
                Questions? WhatsApp <a href="https://wa.me/918271460401" style={{ color: plan.color }}>+91 82714 60401</a>
              </p>
              <button onClick={onClose}
                style={{ background: `linear-gradient(135deg, ${plan.color}, ${plan.color}cc)`, color: '#fff', border: 'none',
                  borderRadius: 12, padding: '12px 32px', fontWeight: 900, fontSize: 15, cursor: 'pointer' }}>
                Got it ✓
              </button>
            </div>
          ) : !method ? (
            /* ── SELECT METHOD ── */
            <div>
              <p style={{ color: muted, fontSize: 14, marginBottom: 20 }}>Choose your preferred payment method:</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {PAY_METHODS.map(m => (
                  <button key={m.id} onClick={() => setMethod(m)}
                    style={{ background: dark ? 'rgba(255,255,255,0.04)' : m.bg, border: `2px solid ${dark ? 'rgba(255,255,255,0.1)' : m.borderColor + '50'}`,
                      borderRadius: 16, padding: '18px 12px', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}
                    onMouseEnter={e => { e.currentTarget.style.border = `2px solid ${m.borderColor}`; e.currentTarget.style.transform = 'scale(1.03)'; }}
                    onMouseLeave={e => { e.currentTarget.style.border = `2px solid ${dark ? 'rgba(255,255,255,0.1)' : m.borderColor + '50'}`; e.currentTarget.style.transform = 'scale(1)'; }}>
                    <span style={{ fontSize: 30 }}>{m.emoji}</span>
                    <span style={{ color: text, fontWeight: 800, fontSize: 14 }}>{m.label}</span>
                    {m.id !== 'card' && <span style={{ color: muted, fontSize: 11 }}>UPI / QR</span>}
                    {m.id === 'card'  && <span style={{ color: muted, fontSize: 11 }}>Visa / MC / RuPay</span>}
                  </button>
                ))}
              </div>
              <p style={{ color: muted, fontSize: 12, textAlign: 'center', marginTop: 16 }}>
                🔒 Secure payment · No data stored on our servers
              </p>
            </div>
          ) : method.id === 'card' ? (
            /* ── CARD PAYMENT ── */
            <form onSubmit={handleCardPay}>
              <button type="button" onClick={() => setMethod(null)}
                style={{ background: 'none', border: 'none', color: muted, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 20, padding: 0, fontSize: 13 }}>
                ← Back
              </button>
              <h3 style={{ color: text, fontWeight: 900, fontSize: 18, marginBottom: 20 }}>💳 Card Payment</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {inp('Cardholder Name', card.name, e => setCard({ ...card, name: e.target.value }))}
                {inp('Card Number (16 digits)', card.number,
                  e => setCard({ ...card, number: e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim() }),
                  'text', 19)}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {inp('MM / YY', card.expiry,
                    e => setCard({ ...card, expiry: e.target.value.replace(/[^0-9/]/g, '') }), 'text', 5)}
                  {inp('CVV', card.cvv,
                    e => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') }), 'password', 4)}
                </div>
              </div>
              <div style={{ background: dark ? 'rgba(99,102,241,0.1)' : '#eef2ff', border: `1px solid ${dark ? 'rgba(99,102,241,0.25)' : '#a5b4fc'}`,
                borderRadius: 12, padding: '12px 16px', marginTop: 16, marginBottom: 16 }}>
                <p style={{ color: muted, fontSize: 12, margin: 0, lineHeight: 1.6 }}>
                  ℹ️ Card payments are manually processed. After submission, your plan will be activated within 2–4 hours once payment is confirmed.
                </p>
              </div>
              <button type="submit"
                style={{ width: '100%', background: `linear-gradient(135deg, ${plan.color}, ${plan.color}cc)`, color: '#fff',
                  border: 'none', borderRadius: 14, padding: '14px 0', fontWeight: 900, fontSize: 16, cursor: 'pointer',
                  boxShadow: `0 8px 24px ${plan.color}40` }}>
                Pay ₹{amount} →
              </button>
            </form>
          ) : (
            /* ── UPI / QR (PhonePe / Paytm / GPay) ── */
            <div>
              <button type="button" onClick={() => setMethod(null)}
                style={{ background: 'none', border: 'none', color: muted, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 20, padding: 0, fontSize: 13 }}>
                ← Back
              </button>
              <h3 style={{ color: text, fontWeight: 900, fontSize: 18, marginBottom: 4 }}>
                {method.emoji} Pay via {method.label}
              </h3>
              <p style={{ color: muted, fontSize: 13, marginBottom: 20 }}>
                Send exactly <strong style={{ color: text }}>₹{amount}</strong> to the UPI ID or scan the QR code below.
              </p>

              {/* QR + UPI side by side */}
              <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
                {/* QR Box */}
                <div style={{ flex: '0 0 auto', background: '#fff', border: `3px solid ${method.borderColor}`, borderRadius: 16,
                  width: 160, height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  <img src="/phonepe-qr.png" alt="UPI QR Code" style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    onError={e => { e.target.style.display = 'none'; e.target.parentNode.innerHTML = `<div style="text-align:center;padding:12px;color:#64748b;font-size:12px">
                      <div style="font-size:28px;margin-bottom:6px">📷</div>
                      Save QR as<br/><code style="color:${method.borderColor}">client/public/<br/>phonepe-qr.png</code>
                    </div>`; }} />
                </div>

                {/* UPI details */}
                <div style={{ flex: 1, minWidth: 150 }}>
                  <p style={{ color: muted, fontSize: 12, marginBottom: 6 }}>UPI ID</p>
                  <div style={{ background: dark ? 'rgba(255,255,255,0.06)' : '#f0f4ff', border: `1.5px solid ${method.borderColor}50`,
                    borderRadius: 12, padding: '10px 14px', marginBottom: 10 }}>
                    <p style={{ color: method.borderColor, fontFamily: 'monospace', fontWeight: 900, fontSize: 15, margin: 0 }}>
                      shrutipanjiyar@ybl
                    </p>
                  </div>
                  <button onClick={() => { navigator.clipboard.writeText('shrutipanjiyar@ybl'); toast.success('UPI ID copied!'); }}
                    style={{ background: `${method.borderColor}18`, border: `1px solid ${method.borderColor}40`, borderRadius: 8,
                      color: method.borderColor, fontWeight: 700, fontSize: 12, padding: '6px 14px', cursor: 'pointer', width: '100%' }}>
                    📋 Copy UPI ID
                  </button>
                  <p style={{ color: muted, fontSize: 11, marginTop: 8, lineHeight: 1.5 }}>
                    Open {method.label} → Scan QR or Pay UPI ID → Amount: ₹{amount}
                  </p>
                </div>
              </div>

              {/* Steps */}
              <div style={{ background: dark ? 'rgba(255,255,255,0.03)' : '#f8faff', border: `1px solid ${border}`,
                borderRadius: 14, padding: '14px 16px', marginTop: 20, marginBottom: 20 }}>
                <p style={{ color: text, fontWeight: 800, fontSize: 13, marginBottom: 10 }}>📋 Steps to complete payment:</p>
                {[
                  `Open ${method.label} on your phone`,
                  `Scan QR or enter UPI ID: shrutipanjiyar@ybl`,
                  `Enter amount: ₹${amount}`,
                  'Complete the payment and take a screenshot',
                  'Send screenshot to WhatsApp: +91 82714 60401',
                ].map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 8 }}>
                    <span style={{ width: 20, height: 20, borderRadius: '50%', background: method.borderColor,
                      color: '#fff', fontSize: 11, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{i + 1}</span>
                    <span style={{ color: muted, fontSize: 13 }}>{s}</span>
                  </div>
                ))}
              </div>

              <button onClick={handleUpiPaid}
                style={{ width: '100%', background: `linear-gradient(135deg, ${method.borderColor}, ${plan.color})`, color: '#fff',
                  border: 'none', borderRadius: 14, padding: '14px 0', fontWeight: 900, fontSize: 15, cursor: 'pointer',
                  boxShadow: `0 8px 24px ${method.borderColor}40` }}>
                ✅ I have paid — Notify Team
              </button>
              <p style={{ color: muted, fontSize: 12, textAlign: 'center', marginTop: 10 }}>
                Your plan activates within 2–4 hours after verification
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ───────────────────────────────────────────────────────────
   MAIN PAGE
─────────────────────────────────────────────────────────── */
export default function PricingPage() {
  const [billing, setBilling] = useState('monthly');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const { dark, toggle } = useTheme();

  const bg   = dark ? '#080c18' : '#f0f2ff';
  const text = dark ? '#f1f5f9' : '#0f172a';
  const muted = dark ? '#94a3b8' : '#64748b';
  const cardBg = dark ? 'rgba(255,255,255,0.04)' : '#ffffff';
  const cardBorder = dark ? 'rgba(255,255,255,0.08)' : 'rgba(99,102,241,0.15)';
  const cardShadow = dark ? '0 4px 32px rgba(0,0,0,0.5)' : '0 4px 32px rgba(99,102,241,0.1)';

  return (
    <div style={{ backgroundColor: bg, color: text, minHeight: '100vh' }}>

      {/* Payment Modal */}
      <AnimatePresence>
        {selectedPlan && (
          <PaymentModal plan={selectedPlan} billing={billing} dark={dark} onClose={() => setSelectedPlan(null)} />
        )}
      </AnimatePresence>

      {/* Navbar */}
      <nav style={{ background: dark ? 'rgba(8,12,24,0.88)' : 'rgba(240,242,255,0.92)',
        borderBottom: `1px solid ${cardBorder}`, backdropFilter: 'blur(20px)' }}
        className="fixed top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <ExchanzaLogo size={28} />
            <span className="text-xl font-black bg-gradient-to-r from-indigo-500 via-violet-500 to-pink-500 bg-clip-text text-transparent">EXCHANZA</span>
          </Link>
          <div className="flex items-center gap-3">
            <button onClick={toggle}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-base transition-all hover:scale-110"
              style={{ background: cardBg, border: `1.5px solid ${cardBorder}` }}>
              {dark ? '☀️' : '🌙'}
            </button>
            <Link to="/login" style={{ color: muted }} className="text-sm font-semibold hover:text-indigo-500 transition-colors">Sign In</Link>
            <Link to="/register" className="text-sm font-black px-5 py-2.5 rounded-xl text-white transition-all hover:opacity-90 hover:scale-105"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 4px 20px rgba(99,102,241,0.4)' }}>
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      <div className="pt-28 pb-20 px-6">
        <div className="max-w-6xl mx-auto">

          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold mb-6"
              style={{ background: 'rgba(99,102,241,0.1)', border: '1.5px solid rgba(99,102,241,0.3)', color: '#6366f1' }}>
              <HiLightningBolt size={14} /> Simple, transparent pricing
            </div>
            <h1 className="text-5xl md:text-6xl font-black mb-4" style={{ color: text }}>
              Choose Your{' '}
              <span className="bg-gradient-to-r from-indigo-500 to-pink-500 bg-clip-text text-transparent">Growth Plan</span>
            </h1>
            <p className="text-xl max-w-2xl mx-auto" style={{ color: muted }}>
              Start free, upgrade when you're ready. All plans include core skill exchange features.
            </p>

            {/* Billing toggle */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <span className="font-semibold" style={{ color: billing === 'monthly' ? text : muted }}>Monthly</span>
              <button onClick={() => setBilling(b => b === 'monthly' ? 'yearly' : 'monthly')}
                className="relative w-14 h-7 rounded-full transition-colors"
                style={{ background: billing === 'yearly' ? '#6366f1' : dark ? '#334155' : '#cbd5e1' }}>
                <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${billing === 'yearly' ? 'translate-x-8' : 'translate-x-1'}`} />
              </button>
              <span className="font-semibold" style={{ color: billing === 'yearly' ? text : muted }}>
                Yearly <span className="text-green-500 text-sm font-black">Save 17%</span>
              </span>
            </div>
          </motion.div>

          {/* Plans */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
            {PLANS.map((plan, i) => (
              <motion.div key={plan.name} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }} whileHover={{ y: -4 }}
                className="relative rounded-2xl flex flex-col overflow-hidden"
                style={{ background: plan.popular ? dark ? 'rgba(99,102,241,0.1)' : '#eef2ff' : cardBg,
                  border: `2px solid ${plan.popular ? '#6366f1' : cardBorder}`,
                  boxShadow: plan.popular ? '0 0 60px rgba(99,102,241,0.2)' : cardShadow,
                  transform: plan.popular ? 'scale(1.03)' : 'scale(1)' }}>

                {/* top gradient bar */}
                <div className="h-1" style={{ background: `linear-gradient(90deg, ${plan.color}, ${plan.color}88)` }} />

                {plan.popular && (
                  <div className="absolute -top-px left-1/2 -translate-x-1/2">
                    <span className="text-white text-xs font-black px-4 py-1.5 rounded-b-xl flex items-center gap-1"
                      style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                      <HiStar size={12} /> MOST POPULAR
                    </span>
                  </div>
                )}

                <div className="p-7 flex flex-col flex-1">
                  <div className="mb-5">
                    <div className="text-3xl mb-2">{plan.icon}</div>
                    <h3 className="text-2xl font-black" style={{ color: text }}>{plan.name}</h3>
                    <p className="text-sm mt-1" style={{ color: muted }}>{plan.desc}</p>
                  </div>

                  <div className="mb-6">
                    <div className="flex items-end gap-1">
                      <span className="text-5xl font-black" style={{ color: text }}>
                        {plan.price[billing] === 0 ? '₹0' : `₹${plan.price[billing]}`}
                      </span>
                      {plan.price[billing] > 0 && <span className="mb-2" style={{ color: muted }}>/mo</span>}
                    </div>
                    {billing === 'yearly' && plan.price.yearly > 0 && (
                      <p className="text-green-500 text-sm mt-1 font-semibold">Billed ₹{plan.price.yearly * 12}/year</p>
                    )}
                  </div>

                  <ul className="space-y-2.5 flex-1 mb-7">
                    {plan.features.map((f, fi) => (
                      <li key={fi} className="flex items-start gap-3">
                        {f.ok
                          ? <HiCheck className="text-green-500 mt-0.5 flex-shrink-0" size={18} />
                          : <HiX className="flex-shrink-0 mt-0.5" style={{ color: dark ? '#475569' : '#cbd5e1' }} size={18} />}
                        <span className="text-sm" style={{ color: f.ok ? text : muted, opacity: f.ok ? 1 : 0.5 }}>{f.t}</span>
                      </li>
                    ))}
                  </ul>

                  {plan.price[billing] === 0 ? (
                    <Link to="/register"
                      className="w-full text-center py-3.5 px-6 rounded-xl font-black text-sm transition-all hover:opacity-90 hover:scale-[1.02]"
                      style={{ background: dark ? 'rgba(255,255,255,0.08)' : '#e2e8f0', color: text, border: `1.5px solid ${cardBorder}` }}>
                      Get Started Free
                    </Link>
                  ) : (
                    <button onClick={() => setSelectedPlan(plan)}
                      className="w-full py-3.5 px-6 rounded-xl font-black text-sm text-white transition-all hover:opacity-90 hover:scale-[1.02]"
                      style={{ background: `linear-gradient(135deg, ${plan.color}, ${plan.color}bb)`,
                        boxShadow: `0 8px 24px ${plan.color}40` }}>
                      Subscribe — ₹{plan.price[billing]}/mo →
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Payment methods strip */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
            className="rounded-2xl p-8 mb-12 text-center"
            style={{ background: cardBg, border: `1.5px solid ${cardBorder}`, boxShadow: cardShadow }}>
            <h3 className="text-xl font-black mb-2" style={{ color: text }}>Accepted Payment Methods</h3>
            <p className="text-sm mb-6" style={{ color: muted }}>Secure · Instant activation after verification</p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              {PAY_METHODS.map(m => (
                <div key={m.id} className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm"
                  style={{ background: dark ? 'rgba(255,255,255,0.05)' : m.bg, border: `1.5px solid ${m.borderColor}40`, color: m.borderColor }}>
                  <span>{m.emoji}</span> {m.label}
                </div>
              ))}
            </div>
            <p className="text-xs mt-5" style={{ color: muted }}>
              After payment, send your screenshot to WhatsApp{' '}
              <a href="https://wa.me/918271460401" className="font-bold" style={{ color: '#6366f1' }}>+91 82714 60401</a>
              {' '}or email{' '}
              <a href="mailto:shrutipanjiyar8@gmail.com" className="font-bold" style={{ color: '#6366f1' }}>shrutipanjiyar8@gmail.com</a>
            </p>
          </motion.div>

          {/* Trial banner */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}
            className="rounded-2xl p-8 mb-16 text-center"
            style={{ background: dark ? 'rgba(99,102,241,0.08)' : '#eef2ff', border: '1.5px solid rgba(99,102,241,0.3)' }}>
            <HiShieldCheck className="mx-auto mb-3" size={36} style={{ color: '#6366f1' }} />
            <h3 className="text-2xl font-black mb-2" style={{ color: text }}>7-Day Free Trial on All Paid Plans</h3>
            <p className="max-w-xl mx-auto" style={{ color: muted }}>
              Try Pro or Elite completely free for 7 days. No payment required to start. Cancel anytime with no questions asked.
            </p>
          </motion.div>

          {/* FAQ */}
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-black text-center mb-8" style={{ color: text }}>Frequently Asked Questions</h2>
            <div className="space-y-4">
              {FAQ.map((item, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.05 }}
                  className="rounded-xl p-6"
                  style={{ background: cardBg, border: `1.5px solid ${cardBorder}` }}>
                  <h4 className="font-black mb-2" style={{ color: text }}>{item.q}</h4>
                  <p className="text-sm leading-relaxed" style={{ color: muted }}>{item.a}</p>
                </motion.div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
