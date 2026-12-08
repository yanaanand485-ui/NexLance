import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../context/AppContext';
import { DEFAULT_USERS } from '../utils/storage';

const USERS_KEY = 'nexlance_registered_users';
const SESSION_KEY = 'nexlance_active_user';

export const seedUsers = (users = DEFAULT_USERS) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return users;
};

export const seedActiveUser = (user) => {
  if (user) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    sessionStorage.removeItem(SESSION_KEY);
  }
};

export const getDemoClientUser = () =>
  DEFAULT_USERS.find((u) => u.email === 'sarah@meridian.com' && u.role === 'client');

export const getDemoFreelancerUser = () =>
  DEFAULT_USERS.find((u) => u.email === 'sarah@nexlance.dev' && u.role === 'freelancer');

/**
 * Renders a component or full App inside MemoryRouter and AppProvider.
 * Seeds registered users and optional active session before mount so AppProvider
 * initializes with the desired role and route.
 */
export const renderWithProviders = (
  ui,
  {
    route = '/',
    activeUser = null,
    users = DEFAULT_USERS,
    ...renderOptions
  } = {}
) => {
  seedUsers(users);
  if (activeUser) {
    seedActiveUser(activeUser);
  } else {
    sessionStorage.removeItem(SESSION_KEY);
  }

  const Wrapper = ({ children }) => (
    <MemoryRouter initialEntries={[route]}>
      <AppProvider>{children}</AppProvider>
    </MemoryRouter>
  );

  return render(ui, { wrapper: Wrapper, ...renderOptions });
};
