import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
const msg = (e) => e.response?.data?.message || 'Something went wrong';
const get = (name, url) => createAsyncThunk(`asha/${name}`, async () => (await api.get(url)).data.data);
export const fetchDashboard = get('dashboard', '/asha/dashboard');
export const fetchPriority = get('priority', '/asha/priority-list');
export const fetchParents = get('parents', '/asha/parents');
export const fetchChildren = get('children', '/asha/children');
export const fetchTimeline = createAsyncThunk('asha/timeline', async (id) => (await api.get(`/asha/children/${id}/vaccinations`)).data.data);
export const createParent = createAsyncThunk('asha/createParent', async (b, { dispatch, rejectWithValue }) => {
  try { const { data } = await api.post('/asha/parents', b); dispatch(fetchParents()); return data.data; } catch (e) { return rejectWithValue(msg(e)); }
});
export const createChild = createAsyncThunk('asha/createChild', async (b, { dispatch, rejectWithValue }) => {
  try { await api.post('/asha/children', b); dispatch(fetchChildren()); } catch (e) { return rejectWithValue(msg(e)); }
});
export const completeDose = createAsyncThunk('asha/complete', async ({ id, ...b }, { rejectWithValue }) => {
  try { await api.put(`/asha/vaccinations/${id}/complete`, b); } catch (e) { return rejectWithValue(msg(e)); }
});
const slice = createSlice({
  name: 'asha', initialState: { dashboard: null, priority: [], parents: [], children: [], timeline: null, newParent: null, saving: false, error: null },
  reducers: { clearNewParent(s) { s.newParent = null; }, clearError(s) { s.error = null; } },
  extraReducers: (b) => b
    .addCase(fetchDashboard.fulfilled, (s, { payload }) => { s.dashboard = payload; })
    .addCase(fetchPriority.fulfilled, (s, { payload }) => { s.priority = payload; })
    .addCase(fetchParents.fulfilled, (s, { payload }) => { s.parents = payload; })
    .addCase(fetchChildren.fulfilled, (s, { payload }) => { s.children = payload; })
    .addCase(fetchTimeline.fulfilled, (s, { payload }) => { s.timeline = payload; })
    .addCase(createParent.pending, (s) => { s.saving = true; s.error = null; })
    .addCase(createParent.fulfilled, (s, { payload }) => { s.saving = false; s.newParent = payload; })
    .addCase(createParent.rejected, (s, { payload }) => { s.saving = false; s.error = payload; })
    .addCase(createChild.pending, (s) => { s.saving = true; s.error = null; })
    .addCase(createChild.fulfilled, (s) => { s.saving = false; })
    .addCase(createChild.rejected, (s, { payload }) => { s.saving = false; s.error = payload; }),
});
export const { clearNewParent, clearError } = slice.actions;
export default slice.reducer;
