import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchConversations = createAsyncThunk('chat/fetchConversations', async (_, { rejectWithValue }) => {
  try { const { messageAPI } = await import('../../services/api'); const res = await messageAPI.getConversations(); return res?.data || res; }
  catch (err) { return rejectWithValue(err.message); }
});

export const fetchMessages = createAsyncThunk('chat/fetchMessages', async (conversationId, { rejectWithValue }) => {
  try { const { messageAPI } = await import('../../services/api'); const res = await messageAPI.getMessages(conversationId); const d = res?.data || res; return { conversationId, ...(d || {}) }; }
  catch (err) { return rejectWithValue(err.message); }
});

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    conversations: [],
    activeConversation: null,
    messages: {},
    onlineUsers: [],
    typingUsers: {},
    loading: false,
  },
  reducers: {
    setActiveConversation: (state, action) => { state.activeConversation = action.payload; },
    addMessage: (state, action) => {
      const { conversationId, message } = action.payload;
      if (!state.messages[conversationId]) state.messages[conversationId] = [];
      state.messages[conversationId].push(message);
      const conv = state.conversations.find(c => c._id === conversationId);
      if (conv) { conv.lastMessage = { content: message.content, timestamp: new Date().toISOString(), type: message.type }; }
    },
    setOnlineUsers: (state, action) => { state.onlineUsers = action.payload; },
    setUserOnline: (state, action) => {
      if (!state.onlineUsers.includes(action.payload)) state.onlineUsers.push(action.payload);
    },
    setUserOffline: (state, action) => {
      state.onlineUsers = state.onlineUsers.filter(id => id !== action.payload);
    },
    setTyping: (state, action) => {
      const { conversationId, userId, isTyping } = action.payload;
      if (!state.typingUsers[conversationId]) state.typingUsers[conversationId] = [];
      if (isTyping) {
        if (!state.typingUsers[conversationId].includes(userId)) state.typingUsers[conversationId].push(userId);
      } else {
        state.typingUsers[conversationId] = state.typingUsers[conversationId].filter(id => id !== userId);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchConversations.fulfilled, (state, action) => { state.conversations = action.payload; })
      .addCase(fetchMessages.pending, (state) => { state.loading = true; })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.messages[action.payload.conversationId] = action.payload.messages || [];
      })
      .addCase(fetchMessages.rejected, (state) => { state.loading = false; });
  },
});

export const { setActiveConversation, addMessage, setOnlineUsers, setUserOnline, setUserOffline, setTyping } = chatSlice.actions;
export default chatSlice.reducer;
