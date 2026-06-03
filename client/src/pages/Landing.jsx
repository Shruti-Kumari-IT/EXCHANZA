import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import ExchanzaLogo from '../components/ExchanzaLogo';

/* ══════════════════════════════════════════════════
   TYPING ANIMATION
══════════════════════════════════════════════════ */
function TypeWriter({ words }) {
  const [idx, setIdx] = useState(0);
  const [sub, setSub] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[idx % words.length];
    const speed = deleting ? 40 : 80;
    const timer = setTimeout(() => {
      if (!deleting && sub === word) {
        setTimeout(() => setDeleting(true), 1400);
        return;
      }
      if (deleting && sub === '') {
        setDeleting(false);
        setIdx(i => i + 1);
        return;
      }
      setSub(deleting ? word.slice(0, sub.length - 1) : word.slice(0, sub.length + 1));
    }, speed);
    return () => clearTimeout(timer);
  }, [sub, deleting, idx, words]);

  return (
    <span>
      {sub}
      <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.6 }}
        className="inline-block w-[3px] h-[0.9em] align-middle ml-1 rounded-full"
        style={{ background: 'linear-gradient(to bottom, #6366f1, #ec4899)' }} />
    </span>
  );
}

/* ══════════════════════════════════════════════════
   ANIMATED COUNTER
══════════════════════════════════════════════════ */
function Counter({ to, suffix = '' }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      let s = 0;
      const t = setInterval(() => {
        s += to / 60;
        if (s >= to) { setVal(to); clearInterval(t); } else setVal(Math.floor(s));
      }, 20);
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [to]);
  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
}

/* ══════════════════════════════════════════════════
   FEATURE MODAL
══════════════════════════════════════════════════ */
const FEATURE_DETAILS = {
  'Smart Exchange': { body: 'Our matching engine scores every user based on skill overlap. You get a ranked list of best partners instantly after onboarding — no manual searching needed.', steps: ['Add your teach & learn skills during onboarding', 'Algorithm finds users with complementary skills', 'Send an exchange request and start chatting!'] },
  'XP & Badges': { body: 'Every completed exchange, session, and positive review earns XP. Unlock rare badges and climb the global leaderboard. Pro earns 2× XP, Elite earns 3×.', steps: ['Complete exchanges to earn XP', 'Unlock milestone badges (Beginner → Legend)', 'Compete on the weekly leaderboard'] },
  'Real-Time Chat': { body: 'Socket.io powered instant messaging lets you connect with exchange partners, share files, schedule sessions and keep full conversation history in one place.', steps: ['Accept an exchange request', 'Open the chat panel from your dashboard', 'Message instantly — no third-party app needed'] },
  'Session Scheduler': { body: 'Plan your skill sessions with an integrated scheduler. Set a date, time and topic, and both parties get reminders. Rate sessions after to build your reputation.', steps: ['Agree on a session time in chat', 'Create a session card with topic + time', 'Complete session → rate each other'] },
  'Leaderboards': { body: 'Weekly and all-time leaderboards rank users by XP earned. Top performers get featured and earn exclusive "Hall of Fame" badges. Stay active for streak bonuses.', steps: ['Earn XP through exchanges and sessions', 'Check your rank on the Leaderboard page', 'Stay active to maintain weekly streak bonus'] },
  'Communities': { body: 'Join or create skill-based communities (e.g. "Python Learners", "Figma Pros"). Post resources, discuss, and find exchange partners within your niche. Elite users can monetise communities.', steps: ['Browse communities from the Explore tab', 'Join free or create your own community', 'Post, discuss and find exchange partners'] },
};

function FeatureModal({ feature, dark, onClose }) {
  const d = FEATURE_DETAILS[feature.title];
  const bg = dark ? '#0a0f1e' : '#ffffff';
  const textCol = dark ? '#f1f5f9' : '#0f172a';
  const mutedCol = dark ? '#94a3b8' : '#64748b';
  return (
    <motion.div className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(12px)' }} />
      <motion.div initial={{ scale: 0.75, opacity: 0, y: 50 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.75, opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        onClick={e => e.stopPropagation()}
        className="relative max-w-md w-full rounded-3xl p-8 z-10"
        style={{ background: bg, border: `2.5px solid ${feature.color}`, boxShadow: `0 0 80px ${feature.color}50, 0 24px 64px rgba(0,0,0,0.3)` }}>
        <button onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-xl font-bold transition-all hover:scale-110 hover:rotate-90"
          style={{ background: `${feature.color}20`, color: feature.color }}>×</button>
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl mb-4"
          style={{ background: `${feature.color}18`, border: `2px solid ${feature.color}40` }}>{feature.icon}</div>
        <h3 className="text-2xl font-black mb-3" style={{ color: textCol }}>{feature.title}</h3>
        <p className="text-sm leading-relaxed mb-5" style={{ color: mutedCol }}>{d.body}</p>
        <div className="space-y-3 mb-6">
          {d.steps.map((s, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full text-xs flex items-center justify-center font-black shrink-0 mt-0.5 text-white"
                style={{ background: `linear-gradient(135deg, ${feature.color}, ${feature.color2})` }}>{i + 1}</span>
              <span className="text-sm" style={{ color: mutedCol }}>{s}</span>
            </div>
          ))}
        </div>
        <Link to="/register" onClick={onClose}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white text-sm transition-all hover:scale-105"
          style={{ background: `linear-gradient(135deg, ${feature.color}, ${feature.color2})`, boxShadow: `0 8px 24px ${feature.color}50` }}>
          Try it free →
        </Link>
      </motion.div>
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════
   DATA
══════════════════════════════════════════════════ */
const SKILLS = ['React', 'Python', 'Figma', 'DSA', 'Machine Learning', 'Node.js', 'Flutter', 'UI/UX', 'AWS', 'TypeScript', 'Docker', 'Go', 'Rust', 'Kotlin'];

const FEATURES = [
  { icon: '🔄', title: 'Smart Exchange', color: '#6366f1', color2: '#8b5cf6', tag: 'AI-Powered', lightBg: '#eef2ff', lightBorder: '#a5b4fc' },
  { icon: '⚡', title: 'XP & Badges',    color: '#f59e0b', color2: '#ef4444', tag: 'Gamified',   lightBg: '#fffbeb', lightBorder: '#fcd34d' },
  { icon: '💬', title: 'Real-Time Chat', color: '#10b981', color2: '#06b6d4', tag: 'Instant',    lightBg: '#ecfdf5', lightBorder: '#6ee7b7' },
  { icon: '📅', title: 'Session Scheduler', color: '#3b82f6', color2: '#6366f1', tag: 'Organised', lightBg: '#eff6ff', lightBorder: '#93c5fd' },
  { icon: '🏆', title: 'Leaderboards',   color: '#ec4899', color2: '#8b5cf6', tag: 'Competitive', lightBg: '#fdf2f8', lightBorder: '#f9a8d4' },
  { icon: '🌐', title: 'Communities',    color: '#8b5cf6', color2: '#ec4899', tag: 'Social',      lightBg: '#f5f3ff', lightBorder: '#c4b5fd' },
];

const STEPS = [
  { n: '01', emoji: '✍️', title: 'Create Profile', desc: 'Sign up free, list what you teach and what you want to learn in minutes.' },
  { n: '02', emoji: '🤝', title: 'Get Matched',   desc: 'Our smart algorithm finds users whose skills perfectly complement yours.' },
  { n: '03', emoji: '🚀', title: 'Exchange & Grow', desc: 'Chat, schedule sessions, complete exchanges and earn XP every step.' },
];

const TESTIMONIALS = [
  { name: 'Arjun Mehta', role: 'Software Engineer', exchange: 'DSA → UI/UX', avatar: 'AM', color: '#6366f1', color2: '#8b5cf6', text: 'Found my perfect match in 2 minutes. Traded DSA for UI/UX design skills — best deal ever!' },
  { name: 'Zoe Williams',  role: 'UX Designer',       exchange: 'Figma → Python', avatar: 'ZW', color: '#ec4899', color2: '#f43f5e', text: 'Learned Python in 4 sessions. My Figma skills finally have real value beyond job applications.' },
  { name: 'Chen Wei',      role: 'CS Student',         exchange: 'Mandarin → React', avatar: 'CW', color: '#f59e0b', color2: '#ef4444', text: 'Level 8 with 12 completed exchanges! The XP system keeps me coming back every single day.' },
];

/* ══════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════ */
export default function LandingPage() {
  const { dark, toggle } = useTheme();
  const [selectedFeature, setSelectedFeature] = useState(null);
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, -60]);
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  /* ── Design tokens that flip per mode ── */
  const T = {
    pageBg:      dark ? '#080c18'   : '#f0f2ff',
    navBg:       dark ? 'rgba(8,12,24,0.88)' : 'rgba(240,242,255,0.92)',
    navBorder:   dark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.2)',
    text:        dark ? '#f1f5f9'   : '#0f172a',
    muted:       dark ? '#94a3b8'   : '#475569',
    cardBg:      dark ? 'rgba(255,255,255,0.04)' : '#ffffff',
    cardBorder:  dark ? 'rgba(255,255,255,0.08)' : 'rgba(99,102,241,0.18)',
    cardShadow:  dark ? '0 4px 32px rgba(0,0,0,0.5)' : '0 4px 32px rgba(99,102,241,0.12)',
    chipBg:      dark ? 'rgba(99,102,241,0.15)'  : 'rgba(99,102,241,0.1)',
    chipBorder:  dark ? 'rgba(99,102,241,0.3)'   : 'rgba(99,102,241,0.3)',
    chipText:    dark ? '#a5b4fc' : '#4f46e5',
    sectionBg:   dark ? 'rgba(255,255,255,0.02)' : 'rgba(99,102,241,0.04)',
  };

  /* ── Mesh gradient blobs (bigger + more colorful in light) ── */
  const blobs = [
    { x: '-5%', y: '-5%',  w: 640, h: 640, color: dark ? 'rgba(99,102,241,0.22)'  : 'rgba(99,102,241,0.28)',  dur: 14, delay: 0 },
    { x: '55%', y: '15%',  w: 560, h: 560, color: dark ? 'rgba(236,72,153,0.16)'  : 'rgba(236,72,153,0.22)',  dur: 17, delay: 4 },
    { x: '20%', y: '55%',  w: 500, h: 500, color: dark ? 'rgba(6,182,212,0.14)'   : 'rgba(6,182,212,0.18)',   dur: 20, delay: 8 },
    { x: '70%', y: '65%',  w: 400, h: 400, color: dark ? 'rgba(139,92,246,0.12)'  : 'rgba(139,92,246,0.2)',   dur: 13, delay: 2 },
  ];

  return (
    <div style={{ backgroundColor: T.pageBg, color: T.text, minHeight: '100vh', overflowX: 'hidden', position: 'relative' }}>

      {/* ── MESH BACKGROUND ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        {blobs.map((b, i) => (
          <motion.div key={i}
            animate={{ x: [0, 30, -20, 0], y: [0, -25, 20, 0], scale: [1, 1.12, 0.95, 1] }}
            transition={{ duration: b.dur, repeat: Infinity, ease: 'easeInOut', delay: b.delay }}
            style={{ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h,
              borderRadius: '60% 40% 55% 45% / 45% 60% 40% 55%',
              background: `radial-gradient(circle, ${b.color}, transparent 70%)`,
              filter: `blur(${dark ? 50 : 40}px)` }} />
        ))}
        {/* grid */}
        <div style={{ position: 'absolute', inset: 0, opacity: dark ? 0.025 : 0.05,
          backgroundImage: 'linear-gradient(rgba(99,102,241,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.8) 1px, transparent 1px)',
          backgroundSize: '64px 64px' }} />
      </div>

      {/* ── FEATURE MODAL ── */}
      <AnimatePresence>
        {selectedFeature && <FeatureModal feature={selectedFeature} dark={dark} onClose={() => setSelectedFeature(null)} />}
      </AnimatePresence>

      {/* ════════════════════════════════
          NAVBAR
      ════════════════════════════════ */}
      <nav style={{ background: T.navBg, borderBottom: `1px solid ${T.navBorder}`, backdropFilter: 'blur(24px)', zIndex: 50 }}
        className="fixed top-0 left-0 right-0">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2.5">
            <ExchanzaLogo size={30} />
            <span className="text-xl font-black bg-gradient-to-r from-indigo-500 via-violet-500 to-pink-500 bg-clip-text text-transparent">
              EXCHANZA
            </span>
          </motion.div>

          <div className="hidden md:flex items-center gap-7 text-sm font-semibold" style={{ color: T.muted }}>
            {[['features','Features'],['how','How It Works'],['stats','Stats']].map(([id, lbl]) => (
              <button key={id} onClick={() => scrollTo(id)} className="transition-colors hover:text-indigo-500 cursor-pointer">{lbl}</button>
            ))}
            <Link to="/pricing" className="transition-colors hover:text-indigo-500">Pricing</Link>
          </div>

          <div className="flex items-center gap-2.5">
            <button onClick={toggle} title={dark ? 'Light Mode' : 'Dark Mode'}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-base transition-all hover:scale-110"
              style={{ background: T.cardBg, border: `1.5px solid ${T.cardBorder}`, boxShadow: T.cardShadow }}>
              {dark ? '☀️' : '🌙'}
            </button>
            <Link to="/login" className="hidden sm:block text-sm font-semibold px-4 py-2 rounded-xl transition-colors hover:text-indigo-500"
              style={{ color: T.muted }}>Sign In</Link>
            <Link to="/register"
              className="text-sm font-black px-5 py-2.5 rounded-xl text-white transition-all hover:opacity-90 hover:scale-105 active:scale-95"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 4px 20px rgba(99,102,241,0.45)' }}>
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* ════════════════════════════════
          HERO
      ════════════════════════════════ */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 pb-16 px-6" style={{ zIndex: 1 }}>
        <motion.div style={{ y: heroY }} className="text-center max-w-5xl mx-auto w-full">

          {/* eyebrow */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold mb-10"
            style={{ background: dark ? 'rgba(99,102,241,0.12)' : 'rgba(99,102,241,0.1)', border: '1.5px solid rgba(99,102,241,0.35)', color: '#6366f1' }}>
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            The Gen-Z skill exchange platform
          </motion.div>

          {/* headline */}
          <motion.h1 initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.1 }}
            className="font-black leading-none tracking-tighter mb-6"
            style={{ fontSize: 'clamp(48px, 9.5vw, 108px)', lineHeight: 1.0 }}>
            <span className="block" style={{ color: T.text }}>Swap</span>
            <span className="block bg-gradient-to-r from-indigo-500 via-violet-500 to-pink-500 bg-clip-text text-transparent">
              <TypeWriter words={['Knowledge.', 'Skills.', 'Expertise.']} />
            </span>
            <span className="block" style={{ color: T.text, fontSize: '62%', opacity: 0.9 }}>Grow Together.</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed" style={{ color: T.muted }}>
            EXCHANZA connects people who want to{' '}
            <strong style={{ color: dark ? '#c7d2fe' : '#4338ca' }}>teach what they know</strong> with those who want to{' '}
            <strong style={{ color: dark ? '#f9a8d4' : '#be185d' }}>learn what they need</strong> — completely free.
          </motion.p>

          {/* CTAs */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
            className="flex flex-wrap items-center justify-center gap-4 mb-16">
            <Link to="/register"
              className="group px-8 py-4 rounded-2xl font-black text-lg text-white transition-all hover:scale-105 active:scale-95"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #ec4899)', boxShadow: '0 8px 40px rgba(99,102,241,0.45)' }}>
              <span className="flex items-center gap-2">
                Start Exchanging Free
                <motion.span animate={{ x: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.4 }}>→</motion.span>
              </span>
            </Link>
            <button onClick={() => scrollTo('features')}
              className="px-8 py-4 rounded-2xl font-black text-lg transition-all hover:scale-105 active:scale-95"
              style={{ background: T.cardBg, border: `2px solid ${T.cardBorder}`, color: T.text, boxShadow: T.cardShadow }}>
              Explore Features ↓
            </button>
          </motion.div>

          {/* Floating skill chips */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
            className="flex flex-wrap justify-center gap-2.5 max-w-2xl mx-auto">
            {SKILLS.map((skill, i) => (
              <motion.span key={skill}
                animate={{ y: [0, i % 2 === 0 ? -8 : 8, 0] }}
                transition={{ duration: 3 + i * 0.2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.12 }}
                className="px-3.5 py-1.5 rounded-full text-sm font-bold select-none"
                style={{ background: T.chipBg, border: `1.5px solid ${T.chipBorder}`, color: T.chipText,
                  boxShadow: dark ? 'none' : '0 2px 10px rgba(99,102,241,0.18)' }}>
                {skill}
              </motion.span>
            ))}
          </motion.div>
        </motion.div>

        {/* scroll cue */}
        <motion.div className="absolute bottom-8 left-1/2 -translate-x-1/2 cursor-pointer" onClick={() => scrollTo('stats')}
          animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}>
          <div className="w-6 h-10 rounded-full flex items-start justify-center p-1.5"
            style={{ border: `2px solid ${T.cardBorder}` }}>
            <div className="w-1.5 h-3 rounded-full" style={{ background: 'linear-gradient(to bottom, #6366f1, #ec4899)' }} />
          </div>
        </motion.div>
      </section>

      {/* ════════════════════════════════
          STATS
      ════════════════════════════════ */}
      <section id="stats" className="py-20 px-6 relative" style={{ zIndex: 1 }}>
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-5">
          {[
            { to: 12, suffix: '+', label: 'Early Users',   icon: '👥', color: '#6366f1', c2: '#8b5cf6' },
            { to: 43, suffix: '+', label: 'Skills Listed', icon: '🎯', color: '#8b5cf6', c2: '#ec4899' },
            { to: 5,  suffix: '+', label: 'Sessions Done', icon: '📅', color: '#ec4899', c2: '#f59e0b' },
            { to: 5,  suffix: '.0★', label: 'Avg Rating',  icon: '⭐', color: '#f59e0b', c2: '#ef4444' },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.1 }} whileHover={{ y: -6, scale: 1.03 }}
              className="rounded-2xl p-6 text-center relative overflow-hidden"
              style={{ background: dark ? T.cardBg : `linear-gradient(135deg, ${s.color}14, ${s.c2}0a)`,
                border: dark ? `1.5px solid rgba(255,255,255,0.07)` : `2px solid ${s.color}30`,
                boxShadow: dark ? T.cardShadow : `0 8px 32px ${s.color}20`, transition: 'all 0.25s' }}>
              {/* light mode accent stripe */}
              {!dark && <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                style={{ background: `linear-gradient(90deg, ${s.color}, ${s.c2})` }} />}
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className="text-4xl font-black mb-1"
                style={{ background: `linear-gradient(135deg, ${s.color}, ${s.c2})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                <Counter to={s.to} suffix={s.suffix} />
              </div>
              <div className="text-sm font-semibold" style={{ color: T.muted }}>{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════
          FEATURES
      ════════════════════════════════ */}
      <section id="features" className="py-24 px-6 relative" style={{ zIndex: 1 }}>
        {/* section bg tint */}
        <div className="absolute inset-0" style={{ background: T.sectionBg }} />
        <div className="max-w-6xl mx-auto relative">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16">
            <span className="text-xs font-black uppercase tracking-[0.22em] px-4 py-2 rounded-full"
              style={{ background: 'rgba(99,102,241,0.12)', border: '1.5px solid rgba(99,102,241,0.3)', color: '#6366f1' }}>
              Platform Features
            </span>
            <h2 className="text-4xl md:text-5xl font-black mt-5 mb-3" style={{ color: T.text }}>
              Everything you need to{' '}
              <span className="bg-gradient-to-r from-indigo-500 to-pink-500 bg-clip-text text-transparent">level up fast</span>
            </h2>
            <p style={{ color: T.muted }}>Click any card to learn exactly how it works</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.07 }} whileHover={{ y: -7, scale: 1.02 }}
                onClick={() => setSelectedFeature(f)}
                className="rounded-2xl p-6 cursor-pointer group relative overflow-hidden"
                style={{
                  background: dark ? T.cardBg : f.lightBg,
                  border: dark ? `1.5px solid rgba(255,255,255,0.07)` : `2px solid ${f.lightBorder}`,
                  boxShadow: dark ? T.cardShadow : `0 8px 32px ${f.color}18`,
                  transition: 'all 0.25s',
                }}>
                {/* top colour bar */}
                <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                  style={{ background: `linear-gradient(90deg, ${f.color}, ${f.color2})` }} />
                {/* hover glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"
                  style={{ background: `radial-gradient(circle at 30% 30%, ${f.color}20, transparent 65%)` }} />

                <div className="relative">
                  <div className="w-13 h-13 w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4"
                    style={{ background: `${f.color}18`, border: `2px solid ${f.color}35` }}>{f.icon}</div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-black" style={{ color: T.text }}>{f.title}</h3>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full"
                      style={{ background: `${f.color}18`, color: f.color }}>{f.tag}</span>
                  </div>
                  <p className="text-sm leading-relaxed mb-4" style={{ color: T.muted }}>
                    {FEATURE_DETAILS[f.title]?.body.slice(0, 88)}…
                  </p>
                  <div className="flex items-center gap-1 text-xs font-black group-hover:gap-2 transition-all"
                    style={{ color: f.color }}>
                    Learn more <span className="group-hover:translate-x-1 transition-transform inline-block">→</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════
          HOW IT WORKS
      ════════════════════════════════ */}
      <section id="how" className="py-24 px-6 relative" style={{ zIndex: 1 }}>
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-xs font-black uppercase tracking-[0.22em] px-4 py-2 rounded-full"
              style={{ background: 'rgba(139,92,246,0.12)', border: '1.5px solid rgba(139,92,246,0.3)', color: '#8b5cf6' }}>
              How It Works
            </span>
            <h2 className="text-4xl md:text-5xl font-black mt-5" style={{ color: T.text }}>
              Up and running in{' '}
              <span className="bg-gradient-to-r from-violet-500 to-pink-500 bg-clip-text text-transparent">3 steps</span>
            </h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map((step, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.15 }} className="relative text-center group">
                {i < 2 && (
                  <div className="hidden md:block absolute top-8 left-[58%] w-[88%] h-px"
                    style={{ background: 'linear-gradient(90deg, rgba(99,102,241,0.5), transparent)' }} />
                )}
                <motion.div whileHover={{ scale: 1.12, rotate: 4 }}
                  className="w-16 h-16 rounded-2xl flex flex-col items-center justify-center mx-auto mb-5 text-white font-black"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 10px 30px rgba(99,102,241,0.45)' }}>
                  <span className="text-xl">{step.emoji}</span>
                  <span className="text-[10px] opacity-70">{step.n}</span>
                </motion.div>
                <h3 className="text-xl font-black mb-2" style={{ color: T.text }}>{step.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: T.muted }}>{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════
          TESTIMONIALS
      ════════════════════════════════ */}
      <section className="py-24 px-6 relative" style={{ zIndex: 1 }}>
        <div className="absolute inset-0" style={{ background: T.sectionBg }} />
        <div className="max-w-6xl mx-auto relative">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black" style={{ color: T.text }}>
              Real exchanges,{' '}
              <span className="bg-gradient-to-r from-violet-500 to-pink-500 bg-clip-text text-transparent">real people</span>
            </h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1 }} whileHover={{ y: -6 }}
                className="rounded-2xl p-6 relative overflow-hidden"
                style={{ background: dark ? T.cardBg : `linear-gradient(135deg, ${t.color}0e, ${t.color2}08)`,
                  border: dark ? `1.5px solid rgba(255,255,255,0.07)` : `2px solid ${t.color}28`,
                  boxShadow: dark ? T.cardShadow : `0 8px 32px ${t.color}18`, transition: 'all 0.25s' }}>
                <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                  style={{ background: `linear-gradient(90deg, ${t.color}, ${t.color2})` }} />
                <div className="flex items-center gap-3 mb-4 mt-1">
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-black text-sm"
                    style={{ background: `linear-gradient(135deg, ${t.color}, ${t.color2})` }}>{t.avatar}</div>
                  <div>
                    <div className="font-black text-sm" style={{ color: T.text }}>{t.name}</div>
                    <div className="text-xs" style={{ color: T.muted }}>{t.role}</div>
                  </div>
                  <div className="ml-auto text-xs font-bold px-2.5 py-1 rounded-full"
                    style={{ background: `${t.color}15`, color: t.color, border: `1px solid ${t.color}30` }}>
                    {t.exchange}
                  </div>
                </div>
                <p className="text-sm leading-relaxed mb-3" style={{ color: T.muted }}>"{t.text}"</p>
                <div className="flex gap-0.5">{[1,2,3,4,5].map(j => <span key={j} className="text-amber-400 text-xs">⭐</span>)}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════
          CTA BANNER
      ════════════════════════════════ */}
      <section className="py-24 px-6 relative" style={{ zIndex: 1 }}>
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="relative rounded-3xl p-12 md:p-16 text-center overflow-hidden"
            style={{
              background: dark
                ? 'linear-gradient(135deg, rgba(99,102,241,0.22), rgba(139,92,246,0.18), rgba(236,72,153,0.14))'
                : 'linear-gradient(135deg, #eef2ff, #f5f3ff, #fdf2f8)',
              border: dark ? '2px solid rgba(99,102,241,0.25)' : '2.5px solid rgba(99,102,241,0.25)',
              boxShadow: dark ? '0 0 100px rgba(99,102,241,0.12)' : '0 16px 80px rgba(99,102,241,0.2)',
            }}>
            {/* decorative circles */}
            <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full opacity-30"
              style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }} />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full opacity-30"
              style={{ background: 'radial-gradient(circle, #ec4899, transparent)' }} />
            <div className="relative">
              <div className="text-6xl mb-5">🚀</div>
              <h2 className="text-4xl md:text-5xl font-black mb-4" style={{ color: T.text }}>Ready to start exchanging?</h2>
              <p className="text-lg mb-8 max-w-xl mx-auto" style={{ color: T.muted }}>
                Be among the first to join EXCHANZA — trade skills, build connections and level up, completely free.
              </p>
              <Link to="/register"
                className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl font-black text-lg text-white transition-all hover:scale-105 active:scale-95"
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #ec4899)', boxShadow: '0 10px 40px rgba(99,102,241,0.5)' }}>
                Create Free Account
                <motion.span animate={{ x: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.4 }}>→</motion.span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════
          FOOTER
      ════════════════════════════════ */}
      <footer style={{ borderTop: `1px solid ${T.navBorder}`, zIndex: 1, position: 'relative' }} className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-3">
                <ExchanzaLogo size={26} />
                <span className="text-xl font-black bg-gradient-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent">EXCHANZA</span>
              </div>
              <p className="text-sm leading-relaxed max-w-xs mb-4" style={{ color: T.muted }}>
                Peer-to-peer skill exchange platform. Trade your expertise for new knowledge — no money involved.
              </p>
              <div className="space-y-1.5 text-sm" style={{ color: T.muted }}>
                <p>📧 <a href="mailto:shrutipanjiyar8@gmail.com" className="hover:text-indigo-500 transition-colors">shrutipanjiyar8@gmail.com</a></p>
                <p>📱 <a href="https://wa.me/918271460401" target="_blank" rel="noreferrer" className="hover:text-indigo-500 transition-colors">+91 82714 60401 (WhatsApp)</a></p>
              </div>
            </div>
            <div>
              <h4 className="font-black text-sm uppercase tracking-wider mb-4" style={{ color: T.text }}>Platform</h4>
              <ul className="space-y-2.5 text-sm" style={{ color: T.muted }}>
                {[['/', 'Home'], ['/explore', 'Explore'], ['/register', 'Sign Up Free'], ['/pricing', 'Pricing'], ['/login', 'Sign In']].map(([to, lbl]) => (
                  <li key={to}><Link to={to} className="hover:text-indigo-500 transition-colors">{lbl}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-black text-sm uppercase tracking-wider mb-4" style={{ color: T.text }}>Legal & Support</h4>
              <ul className="space-y-2.5 text-sm" style={{ color: T.muted }}>
                <li><a href="mailto:shrutipanjiyar8@gmail.com" className="hover:text-indigo-500 transition-colors">Contact Us</a></li>
                <li><a href="https://wa.me/918271460401" target="_blank" rel="noreferrer" className="hover:text-indigo-500 transition-colors">WhatsApp Support</a></li>
                <li><Link to="/privacy" className="hover:text-indigo-500 transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-indigo-500 transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          <div style={{ borderTop: `1px solid ${T.navBorder}` }} className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
            <p style={{ color: T.muted }}>© 2026 EXCHANZA. All rights reserved.</p>
            <p style={{ color: T.muted }}>Built with ❤️ by <span className="font-black text-indigo-500">Shruti Panjiyar</span></p>
          </div>
        </div>
      </footer>
    </div>
  );
}
