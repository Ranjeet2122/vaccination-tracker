import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
export const fetchNotifications = createAsyncThunk('notif/list', async () => (await api.get('/notifications')).data.data);
export const markAllRead = createAsyncThunk('notif/read', async (_, { dispatch }) => { await api.put('/notifications/read'); dispatch(fetchNotifications()); });
export default createSlice({ name: 'notifications', initialState: { items: [] }, reducers: {},
  extraReducers: (b) => b.addCase(fetchNotifications.fulfilled, (s, { payload }) => { s.items = payload; }) }).reducer;
