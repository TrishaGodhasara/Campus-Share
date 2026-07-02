import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authAPI, userAPI } from '../../services/api';

export const login = createAsyncThunk('user/login', async (credentials) => {
  const res = await authAPI.login(credentials);
  localStorage.setItem('token', res.token);
  return res.user;
});

export const register = createAsyncThunk('user/register', async (data) => {
  const res = await authAPI.register(data);
  localStorage.setItem('token', res.token);
  return res.user;
});

export const fetchCurrentUser = createAsyncThunk('user/fetchMe', async () => {
  const res = await authAPI.getMe();
  return res.user;
});

export const updateUserProfile = createAsyncThunk(
  'user/updateProfile',
  async ({ userId, data }) => {
    const res = await userAPI.updateProfile(userId, data);
    return res.data;
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState: {
    currentUser: null,
    isAuthenticated: false,
    status: 'idle',
    error: null
  },
  reducers: {
    logout(state) {
      localStorage.removeItem('token');
      state.currentUser = null;
      state.isAuthenticated = false;
    }
  },
  extraReducers: (builder) => {
  builder
    // ALL addCase FIRST
    .addCase(updateUserProfile.fulfilled, (state, action) => {
      state.currentUser = { ...state.currentUser, ...action.payload };
    })
    // THEN ALL addMatcher
    .addMatcher(
      (action) => [login.pending.type, register.pending.type, fetchCurrentUser.pending.type].includes(action.type),
      (state) => {
        state.status = 'loading';
      }
    )
    .addMatcher(
      (action) => [login.fulfilled.type, register.fulfilled.type, fetchCurrentUser.fulfilled.type].includes(action.type),
      (state, action) => {
        state.status = 'succeeded';
        state.currentUser = action.payload;
        state.isAuthenticated = true;
      }
    )
    .addMatcher(
      (action) => [login.rejected.type, register.rejected.type, fetchCurrentUser.rejected.type].includes(action.type),
      (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
        state.isAuthenticated = false;
      }
    );
}
});

export const { logout } = userSlice.actions;
export default userSlice.reducer;
