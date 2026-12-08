import { describe, it, expect } from 'vitest';
import { createAppStore } from '../../store';
import { setAuthSession, clearAuthSession } from '../../store/slices/authSlice';
import { fetchProjectsThunk, createProjectThunk, addAppliedProjectId } from '../../store/slices/projectsSlice';
import { openAddService, closeService, showToastMessage, clearToastMessage } from '../../store/slices/uiSlice';
import { getDemoClientUser } from '../testUtils';

describe('Redux Toolkit Store & Slices', () => {
  it('handles authSlice session login and logout', () => {
    const store = createAppStore();
    expect(store.getState().auth.role).toBe('public');

    const clientUser = getDemoClientUser();
    store.dispatch(setAuthSession(clientUser));
    expect(store.getState().auth.role).toBe('client');
    expect(store.getState().auth.currentUserAccount.email).toBe('sarah@meridian.com');

    store.dispatch(clearAuthSession());
    expect(store.getState().auth.role).toBe('public');
    expect(store.getState().auth.currentUserAccount).toBeNull();
  });

  it('fetches and creates projects via projectsSlice async thunks', async () => {
    const store = createAppStore();

    await store.dispatch(fetchProjectsThunk());
    const { activeProjectsList, apiStatus, isProjectsLoading } = store.getState().projects;
    expect(isProjectsLoading).toBe(false);
    expect(apiStatus.connected).toBe(true);
    expect(activeProjectsList.some((p) => p.id === 'ext-api-101')).toBe(true);

    const beforeCount = activeProjectsList.length;
    await store.dispatch(
      createProjectThunk({
        id: 'proj-rtk-1',
        title: 'Redux Toolkit Project',
        category: 'Web Development',
        budget: '$2,000',
        deadline: '2 weeks',
        description: 'Testing createProjectThunk',
        requiredSkills: ['React', 'Redux Toolkit']
      })
    );
    expect(store.getState().projects.activeProjectsList.length).toBe(beforeCount + 1);
    expect(store.getState().projects.activeProjectsList[0].title).toBe('Redux Toolkit Project');

    store.dispatch(addAppliedProjectId('proj-rtk-1'));
    expect(store.getState().projects.appliedProjectIds).toContain('proj-rtk-1');
  });

  it('manages modal and toast state in uiSlice', () => {
    const store = createAppStore();
    store.dispatch(openAddService());
    expect(store.getState().ui.isServiceModalOpen).toBe(true);
    expect(store.getState().ui.serviceModalMode).toBe('add');

    store.dispatch(closeService());
    expect(store.getState().ui.isServiceModalOpen).toBe(false);

    store.dispatch(showToastMessage({ message: 'Saved', type: 'success' }));
    expect(store.getState().ui.toastMessage).toEqual({ message: 'Saved', type: 'success' });

    store.dispatch(clearToastMessage());
    expect(store.getState().ui.toastMessage).toBeNull();
  });
});
