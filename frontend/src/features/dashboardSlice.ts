import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import apiClient from '../services/api';

export interface DashboardData {
  healthScore: number;
  healthBreakdown?: {
    score: number;
    taskScore: number;
    milestoneScore: number;
    ideaScore: number;
    kpiScore: number;
    teamScore: number;
  };
  taskStatusCounts?: {
    BACKLOG: number;
    TODO: number;
    IN_PROGRESS: number;
    DONE: number;
  };
  taskPriorityCounts?: {
    LOW: number;
    MEDIUM: number;
    HIGH: number;
    URGENT: number;
  };
  ideaValidationScores?: {
    _id?: string;
    title: string;
    validationScore: number;
    status: string;
  }[];
  activeTasks: number;
  ideasCount: number;
  validatingIdeas: number;
  milestones: {
    total: number;
    completed: number;
  };
  recentTasks: any[];
  recentIdeas: any[];
  upcomingMilestones: any[];
}

interface DashboardState {
  data: DashboardData | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  data: null,
  isLoading: false,
  error: null,
};

export const fetchDashboardData = createAsyncThunk(
  'dashboard/fetch',
  async (startupId: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/startups/${startupId}/dashboard`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearDashboardErrors: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchDashboardData.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchDashboardData.fulfilled, (state, action: PayloadAction<DashboardData>) => {
      state.isLoading = false;
      state.data = action.payload;
    });
    builder.addCase(fetchDashboardData.rejected, (state, action: PayloadAction<any>) => {
      state.isLoading = false;
      state.error = action.payload;
    });
  },
});

export const { clearDashboardErrors } = dashboardSlice.actions;
export default dashboardSlice.reducer;
