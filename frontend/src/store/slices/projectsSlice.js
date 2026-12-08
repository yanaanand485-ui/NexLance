import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { PROJECTS } from '../../data/mockData';
import { api } from '../../services/api';

export const fetchProjectsThunk = createAsyncThunk(
  'projects/fetchProjects',
  async () => {
    return await api.getProjects();
  }
);

export const createProjectThunk = createAsyncThunk(
  'projects/createProject',
  async (projectPayload) => {
    return await api.createProject(projectPayload);
  }
);

const initialState = {
  activeProjectsList: PROJECTS,
  isProjectsLoading: true,
  apiStatus: { connected: false, message: 'Connecting to API...' },
  selectedProject: PROJECTS[0],
  appliedProjectIds: []
};

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    setSelectedProjectState: (state, action) => {
      state.selectedProject = action.payload;
    },
    addAppliedProjectId: (state, action) => {
      if (!state.appliedProjectIds.includes(action.payload)) {
        state.appliedProjectIds.push(action.payload);
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjectsThunk.pending, (state) => {
        state.isProjectsLoading = true;
      })
      .addCase(fetchProjectsThunk.fulfilled, (state, action) => {
        state.activeProjectsList = action.payload;
        state.apiStatus = { connected: true, message: 'API Live: Connected' };
        state.isProjectsLoading = false;
      })
      .addCase(fetchProjectsThunk.rejected, (state) => {
        state.apiStatus = {
          connected: false,
          message: 'API Offline: Using Cached Data'
        };
        state.isProjectsLoading = false;
      })
      .addCase(createProjectThunk.fulfilled, (state, action) => {
        state.activeProjectsList = [action.payload, ...state.activeProjectsList];
      });
  }
});

export const { setSelectedProjectState, addAppliedProjectId } =
  projectsSlice.actions;

export const selectActiveProjectsList = (state) =>
  state.projects.activeProjectsList;
export const selectIsProjectsLoading = (state) =>
  state.projects.isProjectsLoading;
export const selectApiStatus = (state) => state.projects.apiStatus;
export const selectSelectedProject = (state) => state.projects.selectedProject;
export const selectAppliedProjectIds = (state) =>
  state.projects.appliedProjectIds;

export default projectsSlice.reducer;
