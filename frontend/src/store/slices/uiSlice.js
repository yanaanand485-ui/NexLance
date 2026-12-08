import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isAuthModalOpen: false,
  authMode: 'signup',
  authRoleChoice: 'freelancer',
  isSkillModalOpen: false,
  isSkillModalOnboarding: false,
  isServiceModalOpen: false,
  serviceModalMode: 'add',
  selectedServiceToEdit: null,
  toastMessage: null
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setAuthModalOpen: (state, action) => {
      state.isAuthModalOpen = action.payload;
    },
    setAuthModeState: (state, action) => {
      state.authMode = action.payload;
    },
    setAuthRoleChoiceState: (state, action) => {
      state.authRoleChoice = action.payload;
    },
    setSkillModalOpen: (state, action) => {
      state.isSkillModalOpen = action.payload;
    },
    setSkillModalOnboarding: (state, action) => {
      state.isSkillModalOnboarding = action.payload;
    },
    setServiceModalOpen: (state, action) => {
      state.isServiceModalOpen = action.payload;
    },
    setServiceModalMode: (state, action) => {
      state.serviceModalMode = action.payload;
    },
    setSelectedServiceToEdit: (state, action) => {
      state.selectedServiceToEdit = action.payload;
    },
    openAddService: (state) => {
      state.serviceModalMode = 'add';
      state.selectedServiceToEdit = null;
      state.isServiceModalOpen = true;
    },
    openEditService: (state, action) => {
      state.serviceModalMode = 'edit';
      state.selectedServiceToEdit = action.payload;
      state.isServiceModalOpen = true;
    },
    closeService: (state) => {
      state.isServiceModalOpen = false;
      state.selectedServiceToEdit = null;
    },
    showToastMessage: (state, action) => {
      state.toastMessage = action.payload;
    },
    clearToastMessage: (state) => {
      state.toastMessage = null;
    }
  }
});

export const {
  setAuthModalOpen,
  setAuthModeState,
  setAuthRoleChoiceState,
  setSkillModalOpen,
  setSkillModalOnboarding,
  setServiceModalOpen,
  setServiceModalMode,
  setSelectedServiceToEdit,
  openAddService,
  openEditService,
  closeService,
  showToastMessage,
  clearToastMessage
} = uiSlice.actions;

export const selectUiState = (state) => state.ui;

export default uiSlice.reducer;
