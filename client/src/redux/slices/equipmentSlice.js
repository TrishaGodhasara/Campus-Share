import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { equipmentAPI } from '../../services/api';

export const fetchEquipment = createAsyncThunk('equipment/fetchAll', async (params) => {
  const res = await equipmentAPI.getAll(params);
  return res.data;
});

export const fetchEquipmentById = createAsyncThunk('equipment/fetchById', async (id) => {
  const res = await equipmentAPI.getById(id);
  return res.data;
});

export const searchEquipment = createAsyncThunk('equipment/search', async (q) => {
  const res = await equipmentAPI.search(q);
  return res.data;
});

export const createEquipment = createAsyncThunk('equipment/create', async (data) => {
  const res = await equipmentAPI.create(data);
  return res.data;
});

const equipmentSlice = createSlice({
  name: 'equipment',
  initialState: {
    items: [],
    selected: null,
    status: 'idle',
    error: null
  },
  reducers: {
    updateEquipmentStatus(state, action) {
      const { equipmentId, status } = action.payload;
      const item = state.items.find((e) => e._id === equipmentId);
      if (item) item.currentStatus = status;
      if (state.selected?._id === equipmentId) state.selected.currentStatus = status;
    },
    clearSelected(state) {
      state.selected = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEquipment.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchEquipment.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchEquipment.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(fetchEquipmentById.fulfilled, (state, action) => {
        state.selected = action.payload;
      })
      .addCase(searchEquipment.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(createEquipment.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      });
  }
});

export const { updateEquipmentStatus, clearSelected } = equipmentSlice.actions;
export default equipmentSlice.reducer;
