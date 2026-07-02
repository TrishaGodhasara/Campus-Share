import { configureStore } from '@reduxjs/toolkit';
import equipmentReducer from './slices/equipmentSlice';
import bookingReducer from './slices/bookingSlice';
import notificationReducer from './slices/notificationSlice';
import userReducer from './slices/userSlice';

export const store = configureStore({
  reducer: {
    equipment: equipmentReducer,
    bookings: bookingReducer,
    notifications: notificationReducer,
    user: userReducer
  }
});

export default store;
