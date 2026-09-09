import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import apiClient from '../services/api';

export interface Startup {
  _id: string;
  name: string;
  tagline?: string;
  description?: string;
  industry?: string;
  stage: 'IDEA' | 'PRE_SEED' | 'SEED' | 'EARLY_STAGE' | 'GROWTH';
  website?: string;
  teamSize: number;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

interface StartupState {
  startups: Startup[];
  currentStartup: Startup | null;
  role: string | null;
  isLoading: boolean;
  error: string | null;
  hasLoadedStartups: boolean;
}

const initialState: StartupState = {
  startups: [],
  currentStartup: null,
  role: null,
  isLoading: false,
  error: null,
  hasLoadedStartups: false,
};

export const fetchStartups = createAsyncThunk(
  'startup/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/startups');
      return response.data.data.startups;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchStartupDetails = createAsyncThunk(
  'startup/fetchDetails',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/startups/${id}`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const createNewStartup = createAsyncThunk(
  'startup/create',
  async (startupData: any, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/startups', startupData);
      return response.data.data.startup;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateStartupDetails = createAsyncThunk(
  'startup/update',
  async ({ id, startupData }: { id: string; startupData: any }, { rejectWithValue }) => {
    try {
      const response = await apiClient.patch(`/startups/${id}`, startupData);
      return response.data.data.startup;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteExistingStartup = createAsyncThunk(
  'startup/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await apiClient.delete(`/startups/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const startupSlice = createSlice({
  name: 'startup',
  initialState,
  reducers: {
    clearStartupError: (state) => {
      state.error = null;
    },
    setCurrentStartup: (state, action: PayloadAction<Startup | null>) => {
      state.currentStartup = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Fetch all startups
    builder.addCase(fetchStartups.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchStartups.fulfilled, (state, action: PayloadAction<Startup[]>) => {
      state.isLoading = false;
      state.hasLoadedStartups = true;
      state.startups = action.payload;
      if (action.payload.length > 0 && !state.currentStartup) {
        state.currentStartup = action.payload[0];
      }
    });
    builder.addCase(fetchStartups.rejected, (state, action: PayloadAction<any>) => {
      state.isLoading = false;
      state.hasLoadedStartups = false;
      state.error = action.payload;
    });

    // Fetch Details
    builder.addCase(fetchStartupDetails.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchStartupDetails.fulfilled, (state, action: PayloadAction<any>) => {
      state.isLoading = false;
      if (!state.currentStartup || state.currentStartup._id === action.payload?.startup?._id) {
        state.currentStartup = action.payload?.startup;
        state.role = action.payload?.role;
      }
    });
    builder.addCase(fetchStartupDetails.rejected, (state, action: PayloadAction<any>) => {
      state.isLoading = false;
      state.error = action.payload;
    });

    // Create Startup
    builder.addCase(createNewStartup.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(createNewStartup.fulfilled, (state, action: PayloadAction<Startup>) => {
      state.isLoading = false;
      state.startups.push(action.payload);
      state.currentStartup = action.payload;
      state.role = 'OWNER';
    });
    builder.addCase(createNewStartup.rejected, (state, action: PayloadAction<any>) => {
      state.isLoading = false;
      state.error = action.payload;
    });

    // Update Startup
    builder.addCase(updateStartupDetails.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(updateStartupDetails.fulfilled, (state, action: PayloadAction<Startup>) => {
      state.isLoading = false;
      state.currentStartup = action.payload;
      state.startups = state.startups.map((s) =>
        s._id === action.payload._id ? action.payload : s
      );
    });
    builder.addCase(updateStartupDetails.rejected, (state, action: PayloadAction<any>) => {
      state.isLoading = false;
      state.error = action.payload;
    });

    // Delete Startup
    builder.addCase(deleteExistingStartup.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(deleteExistingStartup.fulfilled, (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.startups = state.startups.filter((s) => s._id !== action.payload);
      state.currentStartup = state.startups.length > 0 ? state.startups[0] : null;
    });
    builder.addCase(deleteExistingStartup.rejected, (state, action: PayloadAction<any>) => {
      state.isLoading = false;
      state.error = action.payload;
    });
  },
});

export const { clearStartupError, setCurrentStartup } = startupSlice.actions;
export default startupSlice.reducer;
