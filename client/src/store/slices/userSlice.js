import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchExploreUsers = createAsyncThunk('users/explore', async (params, { rejectWithValue }) => {
  try { const { userAPI } = await import('../../services/api'); const res = await userAPI.exploreUsers(params); return res?.data !== undefined ? res : { data: res, meta: null }; }
  catch (err) { return rejectWithValue(err.message); }
});

export const fetchLeaderboard = createAsyncThunk('users/leaderboard', async (params, { rejectWithValue }) => {
  try { const { userAPI } = await import('../../services/api'); const res = await userAPI.getLeaderboard(params); return res?.data || res; }
  catch (err) { return rejectWithValue(err.message); }
});

export const fetchRecommendations = createAsyncThunk('users/recommendations', async (_, { rejectWithValue }) => {
  try { const { userAPI } = await import('../../services/api'); const res = await userAPI.getRecommendations(); return res?.data || res; }
  catch (err) { return rejectWithValue(err.message); }
});

const userSlice = createSlice({
  name: 'user',
  initialState: { explore: [], leaderboard: [], recommendations: [], loading: false, meta: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchExploreUsers.pending, (state) => { state.loading = true; })
      .addCase(fetchExploreUsers.fulfilled, (state, action) => { state.loading = false; state.explore = action.payload.data || []; state.meta = action.payload.meta; })
      .addCase(fetchExploreUsers.rejected, (state) => { state.loading = false; })
      .addCase(fetchLeaderboard.fulfilled, (state, action) => { state.leaderboard = action.payload; })
      .addCase(fetchRecommendations.fulfilled, (state, action) => { state.recommendations = action.payload; });
  },
});

export default userSlice.reducer;
