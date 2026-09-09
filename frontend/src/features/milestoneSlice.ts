import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import apiClient from '../services/api';

export interface Milestone {
  _id: string;
  startupId: string;
  title: string;
  description?: string;
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'AT_RISK';
  startDate?: string;
  dueDate?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  progress: number; // 0 - 100 calculated from backend tasks
  tasks: {
    total: number;
    completed: number;
  };
}

interface MilestoneState {
  milestones: Milestone[];
  isLoading: boolean;
  error: string | null;
}

const initialState: MilestoneState = {
  milestones: [],
  isLoading: false,
  error: null,
};

export const fetchMilestones = createAsyncThunk(
  'milestone/fetchAll',
  async (startupId: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/startups/${startupId}/milestones`);
      return response.data.data.milestones;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const createMilestone = createAsyncThunk(
  'milestone/create',
  async ({ startupId, milestoneData }: { startupId: string; milestoneData: any }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post(`/startups/${startupId}/milestones`, milestoneData);
      return response.data.data.milestone;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateMilestone = createAsyncThunk(
  'milestone/update',
  async ({ id, milestoneData }: { id: string; milestoneData: any }, { rejectWithValue }) => {
    try {
      const response = await apiClient.patch(`/milestones/${id}`, milestoneData);
      return response.data.data.milestone;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteMilestone = createAsyncThunk(
  'milestone/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await apiClient.delete(`/milestones/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const milestoneSlice = createSlice({
  name: 'milestone',
  initialState,
  reducers: {
    clearMilestoneErrors: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch milestones
    builder.addCase(fetchMilestones.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchMilestones.fulfilled, (state, action: PayloadAction<Milestone[]>) => {
      state.isLoading = false;
      state.milestones = action.payload;
    });
    builder.addCase(fetchMilestones.rejected, (state, action: PayloadAction<any>) => {
      state.isLoading = false;
      state.error = action.payload;
    });

    // Create milestone
    builder.addCase(createMilestone.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(createMilestone.fulfilled, (state, action: PayloadAction<Milestone>) => {
      state.isLoading = false;
      state.milestones.push(action.payload);
      // Re-sort by due date
      state.milestones.sort((a, b) => new Date(a.dueDate || '').getTime() - new Date(b.dueDate || '').getTime());
    });
    builder.addCase(createMilestone.rejected, (state, action: PayloadAction<any>) => {
      state.isLoading = false;
      state.error = action.payload;
    });

    // Update milestone
    builder.addCase(updateMilestone.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(updateMilestone.fulfilled, (state, action: PayloadAction<Milestone>) => {
      state.isLoading = false;
      state.milestones = state.milestones.map((m) =>
        m._id === action.payload._id ? { ...m, ...action.payload } : m
      );
      state.milestones.sort((a, b) => new Date(a.dueDate || '').getTime() - new Date(b.dueDate || '').getTime());
    });
    builder.addCase(updateMilestone.rejected, (state, action: PayloadAction<any>) => {
      state.isLoading = false;
      state.error = action.payload;
    });

    // Delete milestone
    builder.addCase(deleteMilestone.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(deleteMilestone.fulfilled, (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.milestones = state.milestones.filter((m) => m._id !== action.payload);
    });
    builder.addCase(deleteMilestone.rejected, (state, action: PayloadAction<any>) => {
      state.isLoading = false;
      state.error = action.payload;
    });
  },
});

export const { clearMilestoneErrors } = milestoneSlice.actions;
export default milestoneSlice.reducer;
