import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { communityAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { HiUserGroup, HiPlus, HiHeart, HiChat } from 'react-icons/hi';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';

export default function CommunityDetailPage() {
  const { id } = useParams();
  const { user } = useSelector(s => s.auth);
  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPost, setNewPost] = useState('');
  const [posting, setPosting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [commRes, postsRes] = await Promise.all([communityAPI.getCommunity(id), communityAPI.getPosts(id, {})]);
      setCommunity(commRes.data);
      setPosts(postsRes.data || []);
    } catch { toast.error('Failed to load community'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const handleJoin = async () => {
    try {
      const res = await communityAPI.toggleMembership(id);
      setCommunity(c => ({ ...c, memberCount: res.data.member ? c.memberCount + 1 : c.memberCount - 1, members: res.data.member ? [...(c.members||[]), user._id] : (c.members||[]).filter(m => m !== user._id) }));
      toast.success(res.data.member ? 'Joined! 🎉' : 'Left community');
    } catch { toast.error('Failed'); }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!newPost.trim()) return;
    setPosting(true);
    try {
      const res = await communityAPI.createPost(id, { content: newPost, type: 'post' });
      setPosts(p => [res.data, ...p]);
      setNewPost('');
      toast.success('Post shared!');
    } catch { toast.error('Failed to post'); }
    finally { setPosting(false); }
  };

  const handleLike = async (postId) => {
    try {
      const res = await communityAPI.toggleLike(postId);
      setPosts(p => p.map(post => post._id === postId ? { ...post, likeCount: res.data.likeCount, likes: res.data.liked ? [...(post.likes||[]), user._id] : (post.likes||[]).filter(l => l !== user._id) } : post));
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  if (!community) return <div className="text-center py-20 text-slate-400">Community not found</div>;

  const isMember = community.members?.includes(user?._id);

  return (
    <div className="max-w-4xl mx-auto animate-in">
      {/* Banner */}
      <div className="relative h-40 rounded-2xl overflow-hidden mb-4 bg-gradient-to-r from-primary-900/60 via-slate-800 to-violet-900/60">
        <div className="absolute inset-0 flex items-end p-6">
          <div className="flex-1">
            <h1 className="text-2xl font-black text-white mb-1">{community.name}</h1>
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <span className="text-primary-400">{community.category}</span>
              <span className="flex items-center gap-1"><HiUserGroup size={13} />{community.memberCount} members</span>
              <span>{community.postCount} posts</span>
            </div>
          </div>
          <button onClick={handleJoin} className={`${isMember ? 'btn-secondary' : 'btn-primary'} text-sm`}>
            {isMember ? '✓ Joined' : 'Join Community'}
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Posts */}
        <div className="lg:col-span-2 space-y-4">
          {isMember && (
            <form onSubmit={handlePost} className="card">
              <div className="flex gap-3">
                <img src={user?.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${user?.username}`} className="w-9 h-9 rounded-lg object-cover shrink-0" />
                <div className="flex-1">
                  <textarea value={newPost} onChange={e => setNewPost(e.target.value)} rows={2} placeholder={`Share something with ${community.name}...`} className="input-field resize-none text-sm mb-2" />
                  <div className="flex justify-end">
                    <button type="submit" disabled={!newPost.trim() || posting} className="btn-primary text-sm py-1.5 px-4">
                      {posting ? 'Posting...' : 'Post'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {posts.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <div className="text-4xl mb-3">📝</div>
              <p>No posts yet. Be the first to share!</p>
            </div>
          ) : posts.map(post => {
            const liked = post.likes?.includes(user?._id);
            return (
              <motion.div key={post._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
                <div className="flex items-center gap-3 mb-3">
                  <img src={post.author?.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${post.author?.username}`} className="w-9 h-9 rounded-lg object-cover" />
                  <div>
                    <Link to={`/profile/${post.author?._id}`} className="font-semibold text-sm text-slate-100 hover:text-primary-300">{post.author?.name}</Link>
                    <div className="text-xs text-slate-500">{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</div>
                  </div>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed mb-3">{post.content}</p>
                <div className="flex items-center gap-4 text-sm">
                  <button onClick={() => handleLike(post._id)} className={`flex items-center gap-1.5 transition-colors ${liked ? 'text-red-400' : 'text-slate-500 hover:text-red-400'}`}>
                    <HiHeart size={16} />{post.likeCount || 0}
                  </button>
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <HiChat size={16} />{post.commentCount || 0}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-bold text-slate-100 mb-3">About</h3>
            <p className="text-sm text-slate-400 mb-4">{community.description}</p>
            {community.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {community.tags.map(tag => <span key={tag} className="text-xs px-2 py-0.5 bg-slate-700/50 text-slate-400 rounded-full">#{tag}</span>)}
              </div>
            )}
          </div>
          <div className="card">
            <h3 className="font-bold text-slate-100 mb-3">Creator</h3>
            <Link to={`/profile/${community.creator?._id}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <img src={community.creator?.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${community.creator?.username}`} className="w-8 h-8 rounded-lg object-cover" />
              <span className="text-sm text-slate-200">{community.creator?.name}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
