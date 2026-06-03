import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { userAPI, skillAPI } from '../services/api';
import { updateUser } from '../store/slices/authSlice';
import toast from 'react-hot-toast';
import { HiPlus, HiX, HiSave } from 'react-icons/hi';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

function SkillTag({ skill, onRemove }) {
  return (
    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-500/10 text-primary-300 border border-primary-500/20 rounded-lg text-sm">
      {skill.name} <span className="text-xs text-slate-500">({skill.level})</span>
      <button onClick={onRemove} className="text-slate-500 hover:text-red-400 ml-1"><HiX size={12} /></button>
    </motion.span>
  );
}

export default function EditProfilePage() {
  const { user } = useSelector(s => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', username: '', bio: '', location: '', college: '', website: '', socialLinks: { github: '', linkedin: '', twitter: '' }, skillsToTeach: [], skillsToLearn: [], availability: [], timezone: 'UTC' });
  const [newSkill, setNewSkill] = useState({ name: '', level: 'Intermediate', type: 'teach' });
  const [loading, setLoading] = useState(false);
  const [skillSuggestions, setSkillSuggestions] = useState([]);

  useEffect(() => {
    if (user) setForm(f => ({ ...f, name: user.name || '', username: user.username || '', bio: user.bio || '', location: user.location || '', college: user.college || '', website: user.website || '', socialLinks: user.socialLinks || { github: '', linkedin: '', twitter: '' }, skillsToTeach: user.skillsToTeach || [], skillsToLearn: user.skillsToLearn || [] }));
    skillAPI.getPopularSkills().then(r => setSkillSuggestions(r.data?.predefined?.slice(0, 20) || [])).catch(() => {});
  }, [user]);

  const addSkill = () => {
    if (!newSkill.name.trim()) return;
    const field = newSkill.type === 'teach' ? 'skillsToTeach' : 'skillsToLearn';
    if (form[field].some(s => s.name.toLowerCase() === newSkill.name.toLowerCase())) { toast.error('Skill already added'); return; }
    setForm(f => ({ ...f, [field]: [...f[field], { name: newSkill.name, level: newSkill.level }] }));
    setNewSkill(n => ({ ...n, name: '' }));
  };

  const removeSkill = (type, name) => {
    const field = type === 'teach' ? 'skillsToTeach' : 'skillsToLearn';
    setForm(f => ({ ...f, [field]: f[field].filter(s => s.name !== name) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await userAPI.updateProfile(form);
      dispatch(updateUser(res.data));
      toast.success('Profile updated! ✨');
      navigate(`/profile/${user._id}`);
    } catch (err) { toast.error(err.message || 'Failed to update profile'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto animate-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-black gradient-text">Edit Profile</h1>
        <button onClick={() => navigate(-1)} className="btn-ghost text-sm">Cancel</button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="card">
          <h3 className="font-bold text-slate-100 mb-4">Basic Information</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Full Name *</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required className="input-field" />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Username</label>
              <input value={form.username} onChange={e => setForm({...form, username: e.target.value.toLowerCase()})} placeholder="yourusername" className="input-field" />
            </div>
          </div>
          <div className="mb-4">
            <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Bio</label>
            <textarea value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} rows={3} maxLength={500} placeholder="Tell the community about yourself..." className="input-field resize-none" />
            <div className="text-right text-xs text-slate-600 mt-1">{form.bio.length}/500</div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">Location</label>
              <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="City, Country" className="input-field" />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">College / University</label>
              <input value={form.college} onChange={e => setForm({...form, college: e.target.value})} placeholder="Your institution" className="input-field" />
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="card">
          <h3 className="font-bold text-slate-100 mb-4">Social Links</h3>
          <div className="grid grid-cols-1 gap-4">
            {[{ key: 'github', label: 'GitHub Username', placeholder: 'yourgithub' }, { key: 'linkedin', label: 'LinkedIn Username', placeholder: 'yourlinkedin' }, { key: 'twitter', label: 'Twitter / X Handle', placeholder: 'yourhandle' }].map(s => (
              <div key={s.key}>
                <label className="text-xs text-slate-400 mb-1.5 block uppercase tracking-wide">{s.label}</label>
                <input value={form.socialLinks?.[s.key] || ''} onChange={e => setForm({...form, socialLinks: {...form.socialLinks, [s.key]: e.target.value}})} placeholder={s.placeholder} className="input-field" />
              </div>
            ))}
          </div>
        </div>

        {/* Skills */}
        {['teach', 'learn'].map(type => (
          <div key={type} className="card">
            <h3 className="font-bold text-slate-100 mb-4">Skills I {type === 'teach' ? 'Can Teach' : 'Want to Learn'}</h3>
            <div className="flex flex-wrap gap-2 mb-4 min-h-[40px]">
              {(type === 'teach' ? form.skillsToTeach : form.skillsToLearn).map(s => (
                <SkillTag key={s.name} skill={s} onRemove={() => removeSkill(type, s.name)} />
              ))}
            </div>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <input value={newSkill.type === type ? newSkill.name : ''} onChange={e => setNewSkill({...newSkill, name: e.target.value, type})}
                  onFocus={() => setNewSkill(n => ({...n, type}))} placeholder="Add a skill..." list={`skills-${type}`} className="input-field text-sm" />
                <datalist id={`skills-${type}`}>{skillSuggestions.map(s => <option key={s} value={s} />)}</datalist>
              </div>
              {type === 'teach' && (
                <select value={newSkill.level} onChange={e => setNewSkill({...newSkill, level: e.target.value, type})} className="input-field text-sm w-36">
                  {LEVELS.map(l => <option key={l}>{l}</option>)}
                </select>
              )}
              <button type="button" onClick={() => { setNewSkill(n => ({...n, type})); addSkill(); }} className="btn-primary px-4 text-sm flex items-center gap-1"><HiPlus size={14} /> Add</button>
            </div>
          </div>
        ))}

        <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-lg flex items-center justify-center gap-2">
          {loading ? <span className="animate-spin h-5 w-5 border-2 border-white/30 border-t-white rounded-full" /> : <HiSave size={18} />}
          {loading ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
