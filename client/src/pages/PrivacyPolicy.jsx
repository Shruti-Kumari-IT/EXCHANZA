import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import ExchanzaLogo from '../components/ExchanzaLogo';

export default function PrivacyPolicyPage() {
  const { dark, toggle } = useTheme();
  const bg = dark ? '#020617' : '#f1f5f9';
  const text = dark ? '#f1f5f9' : '#0f172a';
  const muted = dark ? '#94a3b8' : '#64748b';
  const cardBg = dark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.9)';
  const border = dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  const sections = [
    {
      title: '1. Information We Collect',
      body: `When you register on EXCHANZA, we collect your name, email address, and the skills you choose to list. We also collect usage data such as session activity, messages sent, and exchange requests made. We do not collect any payment information directly — payments are processed via UPI/PhonePe outside the platform.`,
    },
    {
      title: '2. How We Use Your Information',
      body: `Your information is used to: (a) create and manage your account; (b) match you with compatible skill exchange partners; (c) send important notifications about exchanges and sessions; (d) improve the platform experience; and (e) send welcome and transactional emails. We do not sell your personal data to third parties.`,
    },
    {
      title: '3. Anonymity & Profile Visibility',
      body: `EXCHANZA is designed as a skill-focused platform. Your profile is visible to other registered users for the purpose of skill matching. You control what information appears on your profile. You may use a username instead of your real name.`,
    },
    {
      title: '4. Data Storage & Security',
      body: `Your data is stored on secure MongoDB servers. Passwords are hashed using bcrypt and are never stored in plain text. Authentication tokens (JWT) are stored locally in your browser and are never shared. We take reasonable precautions to protect your data but cannot guarantee absolute security.`,
    },
    {
      title: '5. Cookies & Local Storage',
      body: `We use browser localStorage to maintain your login session and store your theme preference (dark/light mode). We do not use tracking cookies or third-party analytics cookies.`,
    },
    {
      title: '6. Third-Party Services',
      body: `EXCHANZA may use the following third-party services: Google OAuth (for login with Google), Cloudinary (for profile image storage), and Nodemailer via Gmail SMTP (for transactional emails). Each of these services has their own privacy policies.`,
    },
    {
      title: '7. Data Retention',
      body: `Your account data is retained as long as your account is active. You may request deletion of your account and associated data by contacting us at shrutipanjiyar8@gmail.com. We will process deletion requests within 30 days.`,
    },
    {
      title: '8. Children\'s Privacy',
      body: `EXCHANZA is not intended for users under the age of 13. We do not knowingly collect data from children. If you believe a child has provided us with personal information, please contact us immediately.`,
    },
    {
      title: '9. Changes to This Policy',
      body: `We may update this Privacy Policy from time to time. We will notify registered users via email when significant changes are made. Continued use of the platform after changes constitutes acceptance of the updated policy.`,
    },
    {
      title: '10. Contact Us',
      body: `For any privacy-related questions or requests, contact us at: shrutipanjiyar8@gmail.com or via WhatsApp at +91 82714 60401.`,
    },
  ];

  return (
    <div style={{ backgroundColor: bg, color: text, minHeight: '100vh' }}>
      {/* Navbar */}
      <nav style={{ background: dark ? 'rgba(2,6,23,0.9)' : 'rgba(241,245,249,0.9)', borderBottom: `1px solid ${border}` }}
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <ExchanzaLogo size={28} />
            <span className="text-xl font-black bg-gradient-to-r from-indigo-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">EXCHANZA</span>
          </Link>
          <div className="flex items-center gap-3">
            <button onClick={toggle} className="w-9 h-9 rounded-xl border border-white/10 hover:bg-white/5 flex items-center justify-center text-lg transition-all">
              {dark ? '☀️' : '🌙'}
            </button>
            <Link to="/" style={{ color: muted }} className="text-sm hover:opacity-80 transition-opacity">← Back to Home</Link>
          </div>
        </div>
      </nav>

      <div className="pt-24 pb-20 px-6">
        <div className="max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <ExchanzaLogo size={40} />
              <h1 className="text-4xl font-black bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">Privacy Policy</h1>
            </div>
            <p style={{ color: muted }}>Last updated: May 2026 &nbsp;·&nbsp; Effective immediately upon registration</p>
            <p className="mt-4" style={{ color: muted, lineHeight: '1.8' }}>
              At EXCHANZA, we are committed to protecting your privacy. This policy explains what data we collect, how we use it, and your rights regarding your personal information.
            </p>
          </motion.div>

          <div className="space-y-6">
            {sections.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                style={{ background: cardBg, border: `1px solid ${border}`, backdropFilter: 'blur(10px)' }}
                className="rounded-2xl p-6">
                <h2 className="text-lg font-bold mb-3 bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">{s.title}</h2>
                <p style={{ color: muted, lineHeight: '1.8' }}>{s.body}</p>
              </motion.div>
            ))}
          </div>

          <div className="mt-10 text-center" style={{ color: muted }}>
            <p>Questions? <a href="mailto:shrutipanjiyar8@gmail.com" className="text-indigo-400 hover:underline">shrutipanjiyar8@gmail.com</a></p>
            <div className="flex justify-center gap-6 mt-4 text-sm">
              <Link to="/terms" className="text-indigo-400 hover:underline">Terms of Service</Link>
              <Link to="/" className="hover:text-indigo-400 transition-colors">Home</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
