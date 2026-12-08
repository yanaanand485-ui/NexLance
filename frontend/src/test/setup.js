import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { beforeAll, afterEach, afterAll, vi } from 'vitest';
import { server } from './mocks/server';
import { resetMockProjectsStore } from './mocks/handlers';

// Start MSW mock server before all tests
beforeAll(() => {
  server.listen({ onUnhandledRequest: 'bypass' });
});

// Reset handlers, mock data store, DOM, and browser storage between tests
afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetMockProjectsStore();
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

afterAll(() => {
  server.close();
});

// Mock window.scrollTo cleanly for jsdom
if (!window.scrollTo) {
  window.scrollTo = vi.fn();
} else {
  vi.stubGlobal('scrollTo', vi.fn());
}
