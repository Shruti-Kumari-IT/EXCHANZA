import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchConversations, fetchMessages, addMessage, setActiveConversation, setTyping } from '../store/slices/chatSlice';
import { messageAPI } from '../services/api';
import { getSocket } from '../services/socket';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { HiPaperAirplane, HiEmojiHappy, HiPhotograph, HiArrowLeft, HiDotsVertical } from 'react-icons/hi';
import { formatDistanceToNow, format, isToday, isYesterday } from 'date-fns';
import toast from 'react-hot-toast';

const EMOJIS = ['👍', '❤️', '😂', '🎉', '🔥', '🤝', '💯', '✅'];

function formatMsgTime(date) {
  const d = new Date(date);
  if (isToday(d)) return format(d, 'HH:mm');
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMM d');
}

export default function ChatPage() {
  const { conversationId } = useParams();
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { conversations, messages, onlineUsers, typingUsers, loading } = useSelector(s => s.chat);
  const [input, setInput] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimer = useRef(null);
  const socket = getSocket();

  const activeConv = conversations.find(c => c._id === conversationId);
  const currentMessages = messages[conversationId] || [];
  const partner = activeConv?.participants?.find(p => p._id !== user?._id);
  const isOnline = partner && onlineUsers.includes(partner._id);
  const isTyping = conversationId && typingUsers[conversationId]?.length > 0;

  useEffect(() => {
    dispatch(fetchConversations());
  }, []);

  useEffect(() => {
    if (conversationId) {
      dispatch(fetchMessages(conversationId));
      socket?.emit('join_conversation', conversationId);
    }
    return () => { if (conversationId) socket?.emit('leave_conversation', conversationId); };
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages]);

  const handleTyping = () => {
    socket?.emit('typing_start', { conversationId });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket?.emit('typing_stop', { conversationId }), 2000);
  };

  const sendMessage = async (content, type = 'text') => {
    if (!content?.trim() || !conversationId || sending) return;
    setSending(true);
    socket?.emit('typing_stop', { conversationId });
    try {
      const res = await messageAPI.sendMessage(conversationId, { content, type });
      dispatch(addMessage({ conversationId, message: res.data }));
      setInput('');
      setShowEmoji(false);
    } catch { toast.error('Failed to send message'); }
    finally { setSending(false); }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex rounded-2xl overflow-hidden border border-slate-700/50 animate-in">
      {/* Conversations List */}
      <div className={`${conversationId ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-80 border-r border-slate-700/50 bg-slate-900/50`}>
        <div className="p-4 border-b border-slate-700/50">
          <h2 className="font-bold text-lg text-slate-100">Messages</h2>
          <p className="text-xs text-slate-500">{conversations.length} conversations</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="text-4xl mb-3">💬</div>
              <p className="text-slate-400 text-sm">No conversations yet</p>
              <p className="text-slate-500 text-xs mt-1">Accept an exchange to start chatting</p>
            </div>
          ) : conversations.map(conv => {
            const partner = conv.participants?.find(p => p._id !== user?._id);
            const partnerOnline = partner && onlineUsers.includes(partner._id);
            const unread = conv.unreadCount?.find(u => u.user === user?._id)?.count || 0;
            return (
              <Link key={conv._id} to={`/chat/${conv._id}`}
                className={`flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors border-b border-slate-700/20 ${conv._id === conversationId ? 'bg-primary-500/10' : ''}`}>
                <div className="relative shrink-0">
                  <img src={partner?.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${partner?.username}`} className="w-11 h-11 rounded-xl object-cover" alt={partner?.name} />
                  <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-900 ${partnerOnline ? 'bg-green-400' : 'bg-slate-600'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-sm text-slate-100 truncate">{partner?.name || 'Unknown'}</span>
                    {conv.lastMessage?.timestamp && <span className="text-xs text-slate-500">{formatMsgTime(conv.lastMessage.timestamp)}</span>}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-400 truncate">{conv.lastMessage?.content || 'No messages yet'}</span>
                    {unread > 0 && <span className="bg-primary-500 text-white text-xs rounded-full px-1.5 min-w-[18px] text-center">{unread}</span>}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Chat Window */}
      {conversationId ? (
        <div className="flex-1 flex flex-col bg-slate-900/30">
          {/* Chat Header */}
          <div className="flex items-center gap-3 px-5 py-3.5 border-b border-slate-700/50 bg-slate-900/50">
            <Link to="/chat" className="md:hidden text-slate-400 hover:text-white mr-1"><HiArrowLeft size={20} /></Link>
            <div className="relative">
              <img src={partner?.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${partner?.username}`} className="w-9 h-9 rounded-lg object-cover" alt={partner?.name} />
              <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-slate-900 ${isOnline ? 'bg-green-400' : 'bg-slate-600'}`} />
            </div>
            <div>
              <Link to={`/profile/${partner?._id}`} className="font-semibold text-slate-100 hover:text-primary-300 transition-colors text-sm">{partner?.name}</Link>
              <div className="text-xs text-slate-400">{isOnline ? '🟢 Online' : '⚫ Offline'}</div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {loading ? (
              <div className="flex justify-center py-8"><LoadingSpinner text="Loading messages..." /></div>
            ) : currentMessages.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-3">👋</div>
                <p className="text-slate-400">Say hello and start your skill exchange journey!</p>
              </div>
            ) : currentMessages.map((msg, i) => {
              const isMe = msg.sender?._id === user?._id || msg.sender === user?._id;
              const showAvatar = !isMe && (i === 0 || currentMessages[i-1]?.sender !== msg.sender);
              return (
                <motion.div key={msg._id || i} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                  className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}>
                  {!isMe && (
                    <div className="w-7 h-7 shrink-0">
                      {showAvatar && <img src={partner?.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${partner?.username}`} className="w-7 h-7 rounded-full object-cover" />}
                    </div>
                  )}
                  <div className={`max-w-xs md:max-w-md lg:max-w-lg group`}>
                    <div className={`px-4 py-2.5 rounded-2xl text-sm ${isMe
                      ? 'bg-primary-600 text-white rounded-br-md'
                      : 'bg-slate-800 text-slate-100 rounded-bl-md'}`}>
                      {msg.isDeleted ? <em className="text-slate-400">Message deleted</em> : msg.content}
                    </div>
                    <div className={`text-xs text-slate-600 mt-1 ${isMe ? 'text-right' : 'text-left'}`}>
                      {msg.createdAt ? formatMsgTime(msg.createdAt) : ''}
                    </div>
                  </div>
                </motion.div>
              );
            })}
            {isTyping && (
              <div className="flex items-center gap-2">
                <img src={partner?.avatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${partner?.username}`} className="w-6 h-6 rounded-full" />
                <div className="bg-slate-800 rounded-2xl px-4 py-2.5 flex gap-1">
                  {[0,1,2].map(i => <div key={i} className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Area */}
          <div className="px-4 py-3 border-t border-slate-700/50 bg-slate-900/50">
            <div className="flex items-end gap-2">
              {/* Emoji picker */}
              <div className="relative">
                <button onClick={() => setShowEmoji(!showEmoji)} className="text-slate-400 hover:text-yellow-400 p-2 rounded-lg hover:bg-white/5 transition-colors">
                  <HiEmojiHappy size={20} />
                </button>
                <AnimatePresence>
                  {showEmoji && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                      className="absolute bottom-12 left-0 glass-dark rounded-xl p-3 grid grid-cols-4 gap-2 shadow-2xl z-20">
                      {EMOJIS.map(e => <button key={e} onClick={() => { sendMessage(e, 'emoji'); }} className="text-2xl hover:scale-125 transition-transform">{e}</button>)}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex-1 relative">
                <textarea value={input} onChange={e => { setInput(e.target.value); handleTyping(); }} onKeyDown={handleKeyDown}
                  placeholder="Type a message..." rows={1}
                  className="input-field resize-none py-2.5 pr-12 max-h-32 text-sm" />
              </div>

              <button onClick={() => sendMessage(input)} disabled={!input.trim() || sending}
                className="bg-primary-600 hover:bg-primary-500 disabled:opacity-40 disabled:cursor-not-allowed text-white p-2.5 rounded-xl transition-all hover:scale-105 active:scale-95">
                <HiPaperAirplane size={18} className="rotate-90" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 items-center justify-center bg-slate-900/20">
          <div className="text-center">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-bold text-slate-300 mb-2">Select a Conversation</h3>
            <p className="text-slate-500">Choose a conversation from the left to start chatting</p>
          </div>
        </div>
      )}
    </div>
  );
}
