import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';
export const fetchMyChildren = createAsyncThunk('parent/children', async () => (await api.get('/parent/children')).data.data);
export default createSlice({ name: 'parent', initialState: { items: null }, reducers: {},
  extraReducers: (b) => b.addCase(fetchMyChildren.fulfilled, (s, { payload }) => { s.items = payload; }) }).reducer;
