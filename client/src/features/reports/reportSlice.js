import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
// Loads all four reports for the chosen filters (areaId, from, to)
export const fetchReports = createAsyncThunk('reports/all', async (params) => {
  const p = Object.fromEntries(Object.entries(params).filter(([, v]) => v));
  const [status, area, asha, monthly] = await Promise.all(['status', 'area-wise', 'asha-wise', 'monthly'].map((n) => api.get(`/admin/reports/${n}`, { params: p })));
  return { status: status.data.data, area: area.data.data, asha: asha.data.data, monthly: monthly.data.data };
});
export default createSlice({ name: 'reports', initialState: { data: null, loading: false }, reducers: {},
  extraReducers: (b) => b.addCase(fetchReports.pending, (s) => { s.loading = true; }).addCase(fetchReports.fulfilled, (s, { payload }) => { s.loading = false; s.data = payload; }).addCase(fetchReports.rejected, (s) => { s.loading = false; }) }).reducer;
