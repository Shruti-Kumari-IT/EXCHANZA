import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center text-center p-6">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-8xl font-black gradient-text mb-4">404</div>
        <h1 className="text-2xl font-bold text-slate-100 mb-3">Page Not Found</h1>
        <p className="text-slate-400 mb-8">This skill exchange went somewhere else...</p>
        <Link to="/dashboard" className="btn-primary px-8 py-3">Back to Dashboard</Link>
      </motion.div>
    </div>
  );
}
