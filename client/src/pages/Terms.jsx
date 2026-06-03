import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import ExchanzaLogo from '../components/ExchanzaLogo';

export default function TermsPage() {
  const { dark, toggle } = useTheme();
  const bg = dark ? '#020617' : '#f1f5f9';
  const text = dark ? '#f1f5f9' : '#0f172a';
  const muted = dark ? '#94a3b8' : '#64748b';
  const cardBg = dark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.9)';
  const border = dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  const sections = [
    {
      title: '1. Acceptance of Terms',
      body: `By creating an account or using EXCHANZA ("the platform"), you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, please do not use the platform.`,
    },
    {
      title: '2. Eligibility',
      body: `You must be at least 13 years old to use EXCHANZA. By registering, you confirm that you are at least 13 years of age. Users under 18 should have parental consent before using the platform.`,
    },
    {
      title: '3. User Accounts',
      body: `You are responsible for maintaining the confidentiality of your account credentials. You agree not to share your password or allow others to access your account. You are responsible for all activity that occurs under your account. EXCHANZA reserves the right to suspend or terminate accounts that violate these terms.`,
    },
    {
      title: '4. Skill Exchange Rules',
      body: `EXCHANZA facilitates peer-to-peer skill exchanges. Users agree to: (a) honour exchange commitments once accepted; (b) communicate respectfully with exchange partners; (c) not exchange skills for monetary compensation outside the platform's subscription system; (d) not misrepresent their skill level or expertise.`,
    },
    {
      title: '5. Prohibited Conduct',
      body: `Users must not: (a) harass, threaten, or abuse other users; (b) post false, misleading, or fraudulent information; (c) use the platform for any illegal purpose; (d) attempt to hack, scrape, or reverse-engineer the platform; (e) impersonate another user or person; (f) share harmful, offensive, or inappropriate content in chats or communities.`,
    },
    {
      title: '6. Subscriptions & Payments',
      body: `EXCHANZA offers Free, Pro (₹299/mo), and Elite (₹699/mo) plans. Paid plans are activated manually after payment verification. Payments are made directly via UPI/PhonePe to shrutipanjiyar@ybl. Refunds are not available after plan activation unless there is a verified technical failure on our end. Subscriptions can be cancelled at any time.`,
    },
    {
      title: '7. Intellectual Property',
      body: `All content, design, code, and branding of EXCHANZA is owned by Shruti Panjiyar. Users retain ownership of any original content they post. By posting content, users grant EXCHANZA a non-exclusive licence to display that content on the platform.`,
    },
    {
      title: '8. Limitation of Liability',
      body: `EXCHANZA is provided "as is" without warranties of any kind. We are not liable for any damages arising from the use or inability to use the platform, including but not limited to lost data, business losses, or personal disputes between users. We do not guarantee that skill exchanges will be successful or meet user expectations.`,
    },
    {
      title: '9. Termination',
      body: `We reserve the right to suspend or permanently ban users who violate these terms, engage in abusive behaviour, or misuse the platform, without prior notice. Banned users may appeal by contacting shrutipanjiyar8@gmail.com.`,
    },
    {
      title: '10. Changes to Terms',
      body: `These terms may be updated at any time. Registered users will be notified via email of material changes. Continued use of the platform after changes constitutes acceptance.`,
    },
    {
      title: '11. Governing Law',
      body: `These terms are governed by the laws of India. Any disputes shall be subject to the jurisdiction of courts in India.`,
    },
    {
      title: '12. Contact',
      body: `For questions about these Terms of Service, contact us at shrutipanjiyar8@gmail.com or via WhatsApp at +91 82714 60401.`,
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
              <h1 className="text-4xl font-black bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">Terms of Service</h1>
            </div>
            <p style={{ color: muted }}>Last updated: May 2026 &nbsp;·&nbsp; Effective immediately upon registration</p>
            <p className="mt-4" style={{ color: muted, lineHeight: '1.8' }}>
              Please read these Terms of Service carefully before using EXCHANZA. These terms govern your access to and use of the platform.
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
              <Link to="/privacy" className="text-indigo-400 hover:underline">Privacy Policy</Link>
              <Link to="/" className="hover:text-indigo-400 transition-colors">Home</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
