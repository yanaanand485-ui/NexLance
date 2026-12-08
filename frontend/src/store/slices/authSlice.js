import { createSlice } from '@reduxjs/toolkit';
import {
  CLIENT_DATA,
  NEW_FREELANCER,
  SARAH_FREELANCER
} from '../../data/mockData';
import { getStoredActiveUser } from '../../utils/storage';

export const buildInitialFreelancerProfile = (account) => {
  const raw =
    account?.role === 'freelancer' && account.profile
      ? account.profile
      : NEW_FREELANCER;
  const isSarah =
    raw?.email === 'sarah@nexlance.dev' || raw?.id === 'fl-sarah-01';
  return {
    ...raw,
    role: isSarah ? 'Full Stack Developer' : raw?.role || 'Full Stack Developer',
    services:
      raw?.services && raw.services.length > 0
        ? raw.services
        : isSarah
          ? SARAH_FREELANCER.services
          : NEW_FREELANCER.services || []
  };
};

export const buildInitialClientProfile = (account) => {
  return account?.role === 'client' && account.profile
    ? account.profile
    : CLIENT_DATA;
};

export const getInitialAuthState = () => {
  const account = getStoredActiveUser();
  return {
    currentUserAccount: account,
    role: account?.role || 'public',
    freelancerProfile: buildInitialFreelancerProfile(account),
    clientProfile: buildInitialClientProfile(account)
  };
};

const authSlice = createSlice({
  name: 'auth',
  initialState: () => getInitialAuthState(),
  reducers: {
    setAuthSession: (state, action) => {
      const user = action.payload;
      state.currentUserAccount = user;
      state.role = user?.role || 'public';
      if (user?.role === 'freelancer' && user.profile) {
        state.freelancerProfile = user.profile;
      } else if (user?.role === 'client' && user.profile) {
        state.clientProfile = user.profile;
      }
    },
    clearAuthSession: (state) => {
      state.currentUserAccount = null;
      state.role = 'public';
      state.freelancerProfile = NEW_FREELANCER;
    },
    setRoleState: (state, action) => {
      state.role = action.payload;
    },
    setCurrentUserAccountState: (state, action) => {
      state.currentUserAccount = action.payload;
    },
    setFreelancerProfileState: (state, action) => {
      state.freelancerProfile = action.payload;
    },
    setClientProfileState: (state, action) => {
      state.clientProfile = action.payload;
    }
  }
});

export const {
  setAuthSession,
  clearAuthSession,
  setRoleState,
  setCurrentUserAccountState,
  setFreelancerProfileState,
  setClientProfileState
} = authSlice.actions;

export const selectRole = (state) => state.auth.role;
export const selectCurrentUserAccount = (state) => state.auth.currentUserAccount;
export const selectFreelancerProfile = (state) => state.auth.freelancerProfile;
export const selectClientProfile = (state) => state.auth.clientProfile;

export default authSlice.reducer;
