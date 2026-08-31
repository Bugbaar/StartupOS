import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/authSlice';
import startupReducer from '../features/startupSlice';
import ideaReducer from '../features/ideaSlice';
import taskReducer from '../features/taskSlice';
import milestoneReducer from '../features/milestoneSlice';
import dashboardReducer from '../features/dashboardSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    startup: startupReducer,
    idea: ideaReducer,
    task: taskReducer,
    milestone: milestoneReducer,
    dashboard: dashboardReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
