import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-[#020617] flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-900/40 via-slate-900 to-violet-900/30 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-hero-pattern opacity-30" />
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="relative text-center max-w-md">
          <div className="text-6xl font-black gradient-text mb-4">EXCHANZA</div>
          <p className="text-xl text-slate-300 mb-8">Trade skills, not money. Connect with learners and teachers worldwide.</p>
          <div className="grid grid-cols-2 gap-4 text-left">
            {[
              { icon: '🤝', title: 'Skill Exchange', desc: 'Trade your expertise for new knowledge' },
              { icon: '⚡', title: 'Earn XP', desc: 'Gamified learning with real rewards' },
              { icon: '🌐', title: 'Community', desc: 'Join thousands of skilled learners' },
              { icon: '📅', title: 'Sessions', desc: 'Schedule and track your learning' },
            ].map((item) => (
              <div key={item.title} className="glass rounded-xl p-4">
                <div className="text-2xl mb-2">{item.icon}</div>
                <div className="font-semibold text-slate-200 text-sm">{item.title}</div>
                <div className="text-slate-400 text-xs mt-1">{item.desc}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <Outlet />
      </div>
    </div>
  );
}
