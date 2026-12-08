import { configureStore } from '@reduxjs/toolkit';
import authReducer, { getInitialAuthState } from './slices/authSlice';
import projectsReducer from './slices/projectsSlice';
import uiReducer from './slices/uiSlice';

export const createAppStore = (preloadedState) => {
  return configureStore({
    reducer: {
      auth: authReducer,
      projects: projectsReducer,
      ui: uiReducer
    },
    preloadedState: {
      auth: {
        ...getInitialAuthState(),
        ...(preloadedState?.auth || {})
      },
      ...(preloadedState?.projects ? { projects: preloadedState.projects } : {}),
      ...(preloadedState?.ui ? { ui: preloadedState.ui } : {})
    }
  });
};

export const store = createAppStore();
