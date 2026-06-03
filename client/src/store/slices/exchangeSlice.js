import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchMyExchanges = createAsyncThunk('exchanges/fetchMy', async (params, { rejectWithValue }) => {
  try { const { exchangeAPI } = await import('../../services/api'); const res = await exchangeAPI.getMyExchanges(params); return res?.data !== undefined ? res : { data: res }; }
  catch (err) { return rejectWithValue(err.message); }
});

const exchangeSlice = createSlice({
  name: 'exchanges',
  initialState: { items: [], loading: false, meta: null, activeExchange: null },
  reducers: {
    setActiveExchange: (state, action) => { state.activeExchange = action.payload; },
    updateExchangeStatus: (state, action) => {
      const { id, status } = action.payload;
      const ex = state.items.find(e => e._id === id);
      if (ex) ex.status = status;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyExchanges.pending, (state) => { state.loading = true; })
      .addCase(fetchMyExchanges.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data || [];
        state.meta = action.payload.meta;
      })
      .addCase(fetchMyExchanges.rejected, (state) => { state.loading = false; });
  },
});

export const { setActiveExchange, updateExchangeStatus } = exchangeSlice.actions;
export default exchangeSlice.reducer;
