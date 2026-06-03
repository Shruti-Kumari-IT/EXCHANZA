import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { initSocket, disconnectSocket } from '../../services/socket';

const loadFromStorage = (key) => {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
};

// Lazy import of authAPI to break circular dependency (api → store → authSlice → api)
const getAuthAPI = () => import('../../services/api').then(m => m.authAPI);

export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const authAPI = await getAuthAPI();
    const res = await authAPI.login(credentials);
    return res?.data || res;
  } catch (err) { return rejectWithValue(err.response?.data?.message || err.message || 'Login failed'); }
});

export const registerUser = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const authAPI = await getAuthAPI();
    const res = await authAPI.register(data);
    return res?.data || res;
  } catch (err) { return rejectWithValue(err.response?.data?.message || err.message || 'Registration failed'); }
});

export const fetchCurrentUser = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  try {
    const authAPI = await getAuthAPI();
    const res = await authAPI.getMe();
    return res?.data || res;
  } catch (err) { return rejectWithValue(err.message); }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: loadFromStorage('exchanza_user'),
    token: loadFromStorage('exchanza_token'),
    refreshToken: loadFromStorage('exchanza_refresh'),
    loading: false,
    error: null,
    isAuthenticated: !!loadFromStorage('exchanza_token'),
  },
  reducers: {
    setToken: (state, action) => {
      state.token = action.payload;
      localStorage.setItem('exchanza_token', JSON.stringify(action.payload));
    },
    setCredentials: (state, action) => {
      const { user, token, refreshToken } = action.payload;
      state.user = user;
      state.token = token;
      state.refreshToken = refreshToken;
      state.isAuthenticated = true;
      state.error = null;
      localStorage.setItem('exchanza_user', JSON.stringify(user));
      localStorage.setItem('exchanza_token', JSON.stringify(token));
      if (refreshToken) localStorage.setItem('exchanza_refresh', JSON.stringify(refreshToken));
      initSocket(token);
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem('exchanza_user', JSON.stringify(state.user));
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      localStorage.removeItem('exchanza_user');
      localStorage.removeItem('exchanza_token');
      localStorage.removeItem('exchanza_refresh');
      disconnectSocket();
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        const { user, token, refreshToken } = action.payload;
        state.user = user; state.token = token; state.refreshToken = refreshToken; state.isAuthenticated = true;
        localStorage.setItem('exchanza_user', JSON.stringify(user));
        localStorage.setItem('exchanza_token', JSON.stringify(token));
        if (refreshToken) localStorage.setItem('exchanza_refresh', JSON.stringify(refreshToken));
        initSocket(token);
      })
      .addCase(loginUser.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(registerUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        const { user, token, refreshToken } = action.payload;
        state.user = user; state.token = token; state.refreshToken = refreshToken; state.isAuthenticated = true;
        localStorage.setItem('exchanza_user', JSON.stringify(user));
        localStorage.setItem('exchanza_token', JSON.stringify(token));
        if (refreshToken) localStorage.setItem('exchanza_refresh', JSON.stringify(refreshToken));
        initSocket(token);
      })
      .addCase(registerUser.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        localStorage.setItem('exchanza_user', JSON.stringify(action.payload));
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        // Token expired or invalid — clear session
        state.user = null; state.token = null; state.refreshToken = null; state.isAuthenticated = false;
        localStorage.removeItem('exchanza_user');
        localStorage.removeItem('exchanza_token');
        localStorage.removeItem('exchanza_refresh');
      });
  },
});

export const { setToken, setCredentials, updateUser, logout, clearError } = authSlice.actions;
export default authSlice.reducer;
