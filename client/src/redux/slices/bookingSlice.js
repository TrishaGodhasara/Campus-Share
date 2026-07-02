import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { bookingAPI } from '../../services/api';

export const fetchUserBookings = createAsyncThunk(
  'bookings/fetchUser',
  async ({ userId, role }) => {
    const res = await bookingAPI.getAll(userId, role);
    return res.data;
  }
);

export const createBooking = createAsyncThunk('bookings/create', async (data) => {
  const res = await bookingAPI.create(data);
  return res.data;
});

export const approveBooking = createAsyncThunk('bookings/approve', async (id) => {
  const res = await bookingAPI.approve(id);
  return res.data;
});

export const rejectBooking = createAsyncThunk('bookings/reject', async (id) => {
  const res = await bookingAPI.reject(id);
  return res.data;
});

export const returnBooking = createAsyncThunk('bookings/return', async (id) => {
  const res = await bookingAPI.return(id);
  return res.data;
});

const bookingSlice = createSlice({
  name: 'bookings',
  initialState: {
    items: [],
    status: 'idle',
    error: null
  },
  reducers: {
    upsertBooking(state, action) {
      const idx = state.items.findIndex((b) => b._id === action.payload._id);
      if (idx >= 0) state.items[idx] = action.payload;
      else state.items.unshift(action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserBookings.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchUserBookings.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchUserBookings.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addMatcher(
        (action) => [approveBooking.fulfilled.type, rejectBooking.fulfilled.type, returnBooking.fulfilled.type].includes(action.type),
        (state, action) => {
          const idx = state.items.findIndex((b) => b._id === action.payload._id);
          if (idx >= 0) state.items[idx] = action.payload;
        }
      );
  }
});

export const { upsertBooking } = bookingSlice.actions;
export default bookingSlice.reducer;
