import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { notificationAPI } from '../../services/api';

export const fetchNotifications = createAsyncThunk('notifications/fetchAll', async (params) => {
  const res = await notificationAPI.get(params);
  return res.data;
});

export const markNotificationRead = createAsyncThunk('notifications/markRead', async (id) => {
  const res = await notificationAPI.markRead(id);
  return res.data;
});

export const deleteNotification = createAsyncThunk('notifications/delete', async (id) => {
  await notificationAPI.delete(id);
  return id;
});

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: [],
    unreadCount: 0,
    status: 'idle'
  },
  reducers: {
    addNotification(state, action) {
      state.items.unshift(action.payload);
      state.unreadCount += 1;
    },
    dismissToast() {}
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
        state.unreadCount = action.payload.filter((n) => !n.read).length;
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const item = state.items.find((n) => n._id === action.payload._id);
        if (item) item.read = true;
        state.unreadCount = state.items.filter((n) => !n.read).length;
      })
      .addCase(deleteNotification.fulfilled, (state, action) => {
        state.items = state.items.filter((n) => n._id !== action.payload);
        state.unreadCount = state.items.filter((n) => !n.read).length;
      });
  }
});

export const { addNotification, dismissToast } = notificationSlice.actions;
export default notificationSlice.reducer;
