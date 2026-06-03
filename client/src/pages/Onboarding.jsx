import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { userAPI, skillAPI } from '../services/api';
import { updateUser } from '../store/slices/authSlice';
import toast from 'react-hot-toast';
import { HiArrowRight, HiCheck, HiSearch, HiX } from 'react-icons/hi';

const POPULAR_SKILLS = ['JavaScript', 'Python', 'React', 'Node.js', 'Machine Learning', 'UI/UX Design', 'Figma', 'DSA', 'Flutter', 'Public Speaking', 'Graphic Design', 'Data Analysis', 'AWS', 'Docker', 'Photoshop', 'Video Editing', 'Communication', 'Leadership', 'TypeScript', 'Java', 'C++', 'Go', 'Rust', 'Kotlin', 'Swift', 'SQL', 'MongoDB', 'Redis', 'GraphQL', 'DevOps', 'Cybersecurity', 'Blockchain', 'Web3', 'Unity', 'Unreal Engine', 'Excel', 'Power BI', 'Tableau', 'Content Writing', 'SEO', 'Digital Marketing', 'Photography', 'Music Production'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

function SkillPicker({ selectedSkills, onToggle, colorClass, borderClass }) {
  const [search, setSearch] = useState('');
  const [custom, setCustom] = useState('');

  const filtered = POPULAR_SKILLS.filter(s =>
    s.toLowerCase().includes(search.toLowerCase()) &&
    !selectedSkills.find(sel => sel.name === s)
  );

  const addCustom = () => {
    const name = custom.trim();
    if (!name) return;
    if (selectedSkills.find(s => s.name.toLowerCase() === name.toLowerCase())) { toast.error('Already added'); return; }
    onToggle(name);
    setCustom('');
  };

  return (
    <div>
      {/* Search bar */}
      <div className="relative mb-3">
        <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search skills..."
          className="w-full bg-slate-800/60 border border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/50" />
        {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"><HiX size={14} /></button>}
      </div>

      {/* Custom skill input */}
      <div className="flex gap-2 mb-3">
        <input value={custom} onChange={e => setCustom(e.target.value)} onKeyDown={e => e.key === 'Enter' && addCustom()}
          placeholder="Add custom skill & press Enter..."
          className="flex-1 bg-slate-800/60 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/50" />
        <button onClick={addCustom} className="px-3 py-2 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-xl text-sm hover:bg-indigo-500/30 transition-all">Add</button>
      </div>

      {/* Selected skills */}
      {selectedSkills.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {selectedSkills.map(s => (
            <button key={s.name} type="button" onClick={() => onToggle(s.name)}
              className={`px-3 py-1.5 rounded-xl text-sm font-medium border ${colorClass} flex items-center gap-1`}>
              ✓ {s.name} <HiX size={12} />
            </button>
          ))}
        </div>
      )}

      {/* Skill chips */}
      <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
        {filtered.slice(0, 40).map(skill => (
          <button key={skill} type="button" onClick={() => onToggle(skill)}
            className="px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200 transition-all">
            + {skill}
          </button>
        ))}
        {filtered.length === 0 && search && (
          <div className="text-slate-500 text-sm py-2">No match — use "Add" above to add "{search}" as custom skill</div>
        )}
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  const { user } = useSelector(s => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ username: '', bio: '', location: '', skillsToTeach: [], skillsToLearn: [] });
  const [loading, setLoading] = useState(false);

  const STEPS = [
    { num: 1, title: 'Your Identity', desc: 'Set up your username and bio' },
    { num: 2, title: 'What You Teach', desc: 'Skills you can share with others' },
    { num: 3, title: 'What You Learn', desc: 'Skills you want to acquire' },
    { num: 4, title: "You're ready!", desc: 'Start exchanging skills' },
  ];

  const toggleTeach = (skill) => {
    const exists = form.skillsToTeach.find(s => s.name === skill);
    if (exists) setForm(f => ({...f, skillsToTeach: f.skillsToTeach.filter(s => s.name !== skill)}));
    else setForm(f => ({...f, skillsToTeach: [...f.skillsToTeach, { name: skill, level: 'Intermediate' }]}));
  };

  const toggleLearn = (skill) => {
    const exists = form.skillsToLearn.find(s => s.name === skill);
    if (exists) setForm(f => ({...f, skillsToLearn: f.skillsToLearn.filter(s => s.name !== skill)}));
    else setForm(f => ({...f, skillsToLearn: [...f.skillsToLearn, { name: skill, level: 'Beginner' }]}));
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      const res = await userAPI.updateProfile(form);
      dispatch(updateUser(res?.data || res));
      toast.success('Welcome to EXCHANZA! 🎉');
      navigate('/dashboard');
    } catch (err) { toast.error(err.message || 'Failed to save'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xl">
        <div className="text-center mb-8">
          <div className="text-3xl font-black gradient-text mb-2">Welcome to EXCHANZA</div>
          <p className="text-slate-400">Let's set up your profile in 3 quick steps</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={s.num} className="flex items-center gap-2 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 transition-all ${step > s.num ? 'bg-green-500 text-white' : step === s.num ? 'bg-primary-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                {step > s.num ? <HiCheck size={14} /> : s.num}
              </div>
              {i < STEPS.length - 1 && <div className={`h-px flex-1 transition-all ${step > s.num ? 'bg-green-500/50' : 'bg-slate-700'}`} />}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="glass-dark rounded-2xl p-8">
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-slate-100 mb-6">Your Identity</h2>
                <div>
                  <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Username</label>
                  <input value={form.username} onChange={e => setForm({...form, username: e.target.value.toLowerCase().replace(/\s+/g, '')})} placeholder="yourname123" className="input-field" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Short Bio</label>
                  <textarea value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} rows={3} maxLength={200} placeholder="Tell others who you are and what you're passionate about..." className="input-field resize-none" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Location</label>
                  <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="City, Country" className="input-field" />
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="text-xl font-bold text-slate-100 mb-1">What Can You Teach?</h2>
                <p className="text-slate-400 text-sm mb-5">Search or pick skills you can share. Can't find yours? Add it custom!</p>
                <SkillPicker
                  selectedSkills={form.skillsToTeach}
                  onToggle={toggleTeach}
                  colorClass="bg-primary-500/20 text-primary-300 border-primary-500/40"
                />
                {form.skillsToTeach.length > 0 && <div className="mt-3 text-sm text-green-400">✓ {form.skillsToTeach.length} skill{form.skillsToTeach.length > 1 ? 's' : ''} selected</div>}
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="text-xl font-bold text-slate-100 mb-1">What Do You Want to Learn?</h2>
                <p className="text-slate-400 text-sm mb-5">Search skills you'd love to learn. Add anything not in the list!</p>
                <SkillPicker
                  selectedSkills={form.skillsToLearn}
                  onToggle={toggleLearn}
                  colorClass="bg-violet-500/20 text-violet-300 border-violet-500/40"
                />
                {form.skillsToLearn.length > 0 && <div className="mt-3 text-sm text-green-400">✓ {form.skillsToLearn.length} skill{form.skillsToLearn.length > 1 ? 's' : ''} selected</div>}
              </div>
            )}

            {step === 4 && (
              <div className="text-center py-4">
                <div className="text-6xl mb-4">🚀</div>
                <h2 className="text-2xl font-black gradient-text mb-3">You're all set!</h2>
                <p className="text-slate-400 mb-6">Your profile is ready. Start exploring and exchange skills with amazing people!</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {form.skillsToTeach.slice(0, 3).map(s => <span key={s.name} className="skill-tag">{s.name}</span>)}
                  {form.skillsToLearn.slice(0, 3).map(s => <span key={s.name} className="skill-tag-learn">{s.name}</span>)}
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-8">
              {step > 1 && step < 4 && <button onClick={() => setStep(s => s - 1)} className="btn-secondary flex-1">Back</button>}
              {step < 3 && (
                <button onClick={() => setStep(s => s + 1)} disabled={step === 2 && form.skillsToTeach.length === 0}
                  className="btn-primary flex-1 flex items-center justify-center gap-2">
                  Next <HiArrowRight size={16} />
                </button>
              )}
              {step === 3 && (
                <button onClick={() => setStep(4)} disabled={form.skillsToLearn.length === 0}
                  className="btn-primary flex-1 flex items-center justify-center gap-2">
                  Continue <HiArrowRight size={16} />
                </button>
              )}
              {step === 4 && (
                <button onClick={handleFinish} disabled={loading} className="btn-primary flex-1 py-3 text-lg">
                  {loading ? 'Saving...' : 'Explore EXCHANZA 🚀'}
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
