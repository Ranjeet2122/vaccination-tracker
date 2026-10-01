import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
const msg = (e) => e.response?.data?.message || 'Something went wrong';
export const fetchAreas = createAsyncThunk('admin/areas', async () => (await api.get('/admin/areas')).data.data);
export const fetchAsha = createAsyncThunk('admin/asha', async () => (await api.get('/admin/asha')).data.data);
export const createArea = createAsyncThunk('admin/createArea', async (b, { dispatch, rejectWithValue }) => {
  try { await api.post('/admin/areas', b); dispatch(fetchAreas()); } catch (e) { return rejectWithValue(msg(e)); }
});
export const createAsha = createAsyncThunk('admin/createAsha', async (b, { dispatch, rejectWithValue }) => {
  try { const { data } = await api.post('/admin/asha', b); dispatch(fetchAsha()); dispatch(fetchAreas()); return data.data; } catch (e) { return rejectWithValue(msg(e)); }
});
export const toggleAsha = createAsyncThunk('admin/toggleAsha', async (id, { dispatch }) => { await api.patch(`/admin/asha/${id}/toggle`); dispatch(fetchAsha()); });
const slice = createSlice({
  name: 'admin', initialState: { areas: [], asha: [], newAsha: null, error: null, saving: false },
  reducers: { clearNewAsha(s) { s.newAsha = null; }, clearError(s) { s.error = null; } },
  extraReducers: (b) => b
    .addCase(fetchAreas.fulfilled, (s, { payload }) => { s.areas = payload; })
    .addCase(fetchAsha.fulfilled, (s, { payload }) => { s.asha = payload; })
    .addCase(createArea.pending, (s) => { s.saving = true; s.error = null; })
    .addCase(createArea.fulfilled, (s) => { s.saving = false; })
    .addCase(createArea.rejected, (s, { payload }) => { s.saving = false; s.error = payload; })
    .addCase(createAsha.pending, (s) => { s.saving = true; s.error = null; })
    .addCase(createAsha.fulfilled, (s, { payload }) => { s.saving = false; s.newAsha = payload; })
    .addCase(createAsha.rejected, (s, { payload }) => { s.saving = false; s.error = payload; }),
});
export const { clearNewAsha, clearError } = slice.actions;
export default slice.reducer;
