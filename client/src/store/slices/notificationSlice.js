import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchNotifications = createAsyncThunk('notifications/fetch', async (_, { rejectWithValue }) => {
  try {
    const { notificationAPI } = await import('../../services/api');
    const res = await notificationAPI.getNotifications();
    return res?.data || res;
  }
  catch (err) { return rejectWithValue(err.message); }
});

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: { items: [], unreadCount: 0, loading: false },
  reducers: {
    addNotification: (state, action) => {
      state.items.unshift(action.payload);
      state.unreadCount += 1;
    },
    markRead: (state, action) => {
      state.items = state.items.map(n => action.payload.includes(n._id) ? { ...n, isRead: true } : n);
      state.unreadCount = state.items.filter(n => !n.isRead).length;
    },
    markAllRead: (state) => {
      state.items = state.items.map(n => ({ ...n, isRead: true }));
      state.unreadCount = 0;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchNotifications.fulfilled, (state, action) => {
      state.items = action.payload?.notifications || [];
      state.unreadCount = action.payload?.unreadCount || 0;
    });
  },
});

export const { addNotification, markRead, markAllRead } = notificationSlice.actions;
export default notificationSlice.reducer;
