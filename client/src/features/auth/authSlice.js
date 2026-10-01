import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
export const loginUser = createAsyncThunk('auth/login', async (creds, { rejectWithValue }) => {
  try { const { data } = await api.post('/auth/login', creds); return data.data; }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Cannot reach the server'); }
});
export const changePassword = createAsyncThunk('auth/changePassword', async (body, { rejectWithValue }) => {
  try { await api.put('/auth/change-password', body); } catch (e) { return rejectWithValue(e.response?.data?.message || 'Something went wrong'); }
});
const saved = localStorage.getItem('user');
const slice = createSlice({
  name: 'auth', initialState: { user: saved ? JSON.parse(saved) : null, loading: false, error: null },
  reducers: { logout(s) { s.user = null; localStorage.clear(); } },
  extraReducers: (b) => b
    .addCase(loginUser.pending, (s) => { s.loading = true; s.error = null; })
    .addCase(loginUser.fulfilled, (s, { payload }) => {
      s.loading = false; s.user = payload.user; localStorage.setItem('token', payload.token); localStorage.setItem('user', JSON.stringify(payload.user));
    })
    .addCase(loginUser.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
    .addCase(changePassword.pending, (s) => { s.loading = true; s.error = null; })
    .addCase(changePassword.fulfilled, (s) => { s.loading = false; s.user.mustChangePassword = false; localStorage.setItem('user', JSON.stringify(s.user)); })
    .addCase(changePassword.rejected, (s, { payload }) => { s.loading = false; s.error = payload; }),
});
export const { logout } = slice.actions;
export default slice.reducer;
