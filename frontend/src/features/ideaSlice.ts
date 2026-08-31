import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import apiClient from '../services/api';

export interface Idea {
  _id: string;
  startupId: string;
  title: string;
  description: string;
  problem?: string;
  targetCustomer?: string;
  solution?: string;
  status: 'RAW' | 'VALIDATING' | 'VALIDATED' | 'REJECTED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  validationScore: number;
  validationNotes?: string;
  createdBy: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface IdeaState {
  ideas: Idea[];
  isLoading: boolean;
  error: string | null;
}

const initialState: IdeaState = {
  ideas: [],
  isLoading: false,
  error: null,
};

export const fetchIdeas = createAsyncThunk(
  'idea/fetchAll',
  async (startupId: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/startups/${startupId}/ideas`);
      return response.data.data.ideas;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const createIdea = createAsyncThunk(
  'idea/create',
  async ({ startupId, ideaData }: { startupId: string; ideaData: any }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post(`/startups/${startupId}/ideas`, ideaData);
      return response.data.data.idea;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateIdea = createAsyncThunk(
  'idea/update',
  async ({ id, ideaData }: { id: string; ideaData: any }, { rejectWithValue }) => {
    try {
      const response = await apiClient.patch(`/ideas/${id}`, ideaData);
      return response.data.data.idea;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteIdea = createAsyncThunk(
  'idea/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await apiClient.delete(`/ideas/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const ideaSlice = createSlice({
  name: 'idea',
  initialState,
  reducers: {
    clearIdeaErrors: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch ideas
    builder.addCase(fetchIdeas.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchIdeas.fulfilled, (state, action: PayloadAction<Idea[]>) => {
      state.isLoading = false;
      state.ideas = action.payload;
    });
    builder.addCase(fetchIdeas.rejected, (state, action: PayloadAction<any>) => {
      state.isLoading = false;
      state.error = action.payload;
    });

    // Create idea
    builder.addCase(createIdea.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(createIdea.fulfilled, (state, action: PayloadAction<Idea>) => {
      state.isLoading = false;
      state.ideas.unshift(action.payload);
    });
    builder.addCase(createIdea.rejected, (state, action: PayloadAction<any>) => {
      state.isLoading = false;
      state.error = action.payload;
    });

    // Update idea
    builder.addCase(updateIdea.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(updateIdea.fulfilled, (state, action: PayloadAction<Idea>) => {
      state.isLoading = false;
      state.ideas = state.ideas.map((i) =>
        i._id === action.payload._id ? { ...i, ...action.payload } : i
      );
    });
    builder.addCase(updateIdea.rejected, (state, action: PayloadAction<any>) => {
      state.isLoading = false;
      state.error = action.payload;
    });

    // Delete idea
    builder.addCase(deleteIdea.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(deleteIdea.fulfilled, (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.ideas = state.ideas.filter((i) => i._id !== action.payload);
    });
    builder.addCase(deleteIdea.rejected, (state, action: PayloadAction<any>) => {
      state.isLoading = false;
      state.error = action.payload;
    });
  },
});

export const { clearIdeaErrors } = ideaSlice.actions;
export default ideaSlice.reducer;
