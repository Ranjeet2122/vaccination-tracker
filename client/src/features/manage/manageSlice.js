import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
const msg = (e) => e.response?.data?.message || 'Something went wrong';
export const fetchAllParents = createAsyncThunk('manage/parents', async () => (await api.get('/admin/parents')).data.data);
export const fetchAllChildren = createAsyncThunk('manage/children', async () => (await api.get('/admin/children')).data.data);
export const resetPassword = createAsyncThunk('manage/reset', async (userId, { rejectWithValue }) => {
  try { return (await api.post(`/admin/users/${userId}/reset-password`)).data.data; } catch (e) { return rejectWithValue(msg(e)); }
});
// kind = 'asha' | 'parents' | 'children'
export const deleteItem = createAsyncThunk('manage/delete', async ({ kind, id }, { rejectWithValue }) => {
  try { await api.delete(`/admin/${kind}/${id}`); } catch (e) { return rejectWithValue(msg(e)); }
});
const slice = createSlice({
  name: 'manage', initialState: { parents: [], children: [], credentials: null },
  reducers: { clearCredentials(s) { s.credentials = null; } },
  extraReducers: (b) => b
    .addCase(fetchAllParents.fulfilled, (s, { payload }) => { s.parents = payload; })
    .addCase(fetchAllChildren.fulfilled, (s, { payload }) => { s.children = payload; })
    .addCase(resetPassword.fulfilled, (s, { payload }) => { s.credentials = payload; }),
});
export const { clearCredentials } = slice.actions;
export default slice.reducer;
