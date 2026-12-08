import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from './testUtils';
import { api } from '../services/api';
import App from '../App';

describe('Phase 3: Testing Environment Smoke Checks', () => {
  it('renders public landing page inside test providers', async () => {
    renderWithProviders(<App />, { route: '/' });

    expect(await screen.findByText(/Find the Right Talent\./i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Log In$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Get Started$/i })).toBeInTheDocument();
  });

  it('intercepts internal and external API requests via MSW', async () => {
    const projects = await api.getProjects();
    await waitFor(() => {
      expect(projects.length).toBeGreaterThan(0);
    });
    expect(projects.some((p) => p.id === 'ext-api-101')).toBe(true);
  });
});
