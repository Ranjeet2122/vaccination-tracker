import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
export const fetchStats = createAsyncThunk('dashboard/stats', async () => (await api.get('/admin/stats')).data.data);
const slice = createSlice({
  name: 'dashboard', initialState: { stats: null, loading: false },
  extraReducers: (b) => b
    .addCase(fetchStats.pending, (s) => { s.loading = true; })
    .addCase(fetchStats.fulfilled, (s, { payload }) => { s.loading = false; s.stats = payload; })
    .addCase(fetchStats.rejected, (s) => { s.loading = false; }),
});
export default slice.reducer;
