import React, { createContext, useContext, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { PROJECTS, NEW_FREELANCER } from '../data/mockData';
import {
  DEFAULT_USERS,
  getStoredUsers,
  saveStoredUsers,
  getStoredActiveUser,
  saveStoredActiveUser,
  cleanupDeprecatedStorage
} from '../utils/storage';
import {
  setAuthSession,
  clearAuthSession,
  setRoleState,
  setCurrentUserAccountState,
  setFreelancerProfileState,
  setClientProfileState,
  selectRole,
  selectCurrentUserAccount,
  selectFreelancerProfile,
  selectClientProfile
} from '../store/slices/authSlice';
import {
  fetchProjectsThunk,
  createProjectThunk,
  setSelectedProjectState,
  addAppliedProjectId,
  selectActiveProjectsList,
  selectIsProjectsLoading,
  selectApiStatus,
  selectSelectedProject,
  selectAppliedProjectIds
} from '../store/slices/projectsSlice';
import {
  setAuthModalOpen as setAuthModalOpenAction,
  setAuthModeState,
  setAuthRoleChoiceState,
  setSkillModalOpen as setSkillModalOpenAction,
  setSkillModalOnboarding as setSkillModalOnboardingAction,
  setServiceModalOpen as setServiceModalOpenAction,
  setServiceModalMode as setServiceModalModeAction,
  setSelectedServiceToEdit as setSelectedServiceToEditAction,
  openAddService,
  openEditService,
  closeService,
  showToastMessage,
  clearToastMessage,
  selectUiState
} from '../store/slices/uiSlice';

export const VIEW_TO_PATH = {
  'landing': '/',
  'project-discovery': '/projects',
  'project-detail': '/projects/detail',
  'freelancer-dashboard': '/freelancer/dashboard',
  'freelancer-services': '/freelancer/services',
  'skill-verification': '/freelancer/skills',
  'career-score': '/freelancer/career-score',
  'client-dashboard': '/client/dashboard',
  'client-find-talent': '/client/talent',
  'talent-discovery': '/client/talent',
  'client-my-projects': '/client/projects',
  'client-explore-services': '/client/services',
  'services-marketplace': '/client/services'
};

export const PATH_TO_VIEW = {
  '/': 'landing',
  '/projects': 'project-discovery',
  '/projects/detail': 'project-detail',
  '/freelancer/dashboard': 'freelancer-dashboard',
  '/freelancer/services': 'freelancer-services',
  '/freelancer/skills': 'skill-verification',
  '/freelancer/career-score': 'career-score',
  '/client/dashboard': 'client-dashboard',
  '/client/talent': 'client-find-talent',
  '/client/projects': 'client-my-projects',
  '/client/services': 'client-explore-services'
};

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // 1. Core User & Session State (Redux authSlice)
  const currentUserAccount = useSelector(selectCurrentUserAccount);
  const role = useSelector(selectRole);
  const freelancerProfile = useSelector(selectFreelancerProfile);
  const clientProfile = useSelector(selectClientProfile);

  // 2. Projects & Proposals State (Redux projectsSlice)
  const activeProjectsList = useSelector(selectActiveProjectsList);
  const isProjectsLoading = useSelector(selectIsProjectsLoading);
  const apiStatus = useSelector(selectApiStatus);
  const selectedProject = useSelector(selectSelectedProject);
  const appliedProjectIds = useSelector(selectAppliedProjectIds);

  // 3. Global Modals & Toast State (Redux uiSlice)
  const {
    isAuthModalOpen,
    authMode,
    authRoleChoice,
    isSkillModalOpen,
    isSkillModalOnboarding,
    isServiceModalOpen,
    serviceModalMode,
    selectedServiceToEdit,
    toastMessage
  } = useSelector(selectUiState);

  const getDefaultDashboard = useCallback(
    (userRole = role) => {
      if (userRole === 'freelancer') return 'freelancer-dashboard';
      if (userRole === 'client') return 'client-dashboard';
      return 'landing';
    },
    [role]
  );

  // Derived active view from React Router location + user role (avoids duplicate state)
  const currentView = useMemo(() => {
    const pathView = PATH_TO_VIEW[location.pathname];
    if (pathView) return pathView;
    return getDefaultDashboard(role);
  }, [location.pathname, role, getDefaultDashboard]);

  // Compatible setters wrapping Redux dispatch
  const setRole = useCallback((value) => dispatch(setRoleState(value)), [dispatch]);

  const setFreelancerProfile = useCallback(
    (updater) => {
      const next = typeof updater === 'function' ? updater(freelancerProfile) : updater;
      dispatch(setFreelancerProfileState(next));
    },
    [dispatch, freelancerProfile]
  );

  const setClientProfile = useCallback(
    (updater) => {
      const next = typeof updater === 'function' ? updater(clientProfile) : updater;
      dispatch(setClientProfileState(next));
    },
    [dispatch, clientProfile]
  );

  const setSelectedProject = useCallback(
    (project) => dispatch(setSelectedProjectState(project)),
    [dispatch]
  );

  const setIsAuthModalOpen = useCallback((open) => dispatch(setAuthModalOpenAction(open)), [dispatch]);
  const setAuthMode = useCallback((mode) => dispatch(setAuthModeState(mode)), [dispatch]);
  const setAuthRoleChoice = useCallback((choice) => dispatch(setAuthRoleChoiceState(choice)), [dispatch]);
  const setIsSkillModalOpen = useCallback((open) => dispatch(setSkillModalOpenAction(open)), [dispatch]);
  const setIsSkillModalOnboarding = useCallback((val) => dispatch(setSkillModalOnboardingAction(val)), [dispatch]);
  const setIsServiceModalOpen = useCallback((open) => dispatch(setServiceModalOpenAction(open)), [dispatch]);
  const setServiceModalMode = useCallback((mode) => dispatch(setServiceModalModeAction(mode)), [dispatch]);
  const setSelectedServiceToEdit = useCallback((srv) => dispatch(setSelectedServiceToEditAction(srv)), [dispatch]);

  // Fetch initial project data via Redux async thunk
  useEffect(() => {
    cleanupDeprecatedStorage();
    dispatch(fetchProjectsThunk());
  }, [dispatch]);

  const showToast = useCallback(
    (message, type = 'success') => {
      dispatch(showToastMessage({ message, type }));
    },
    [dispatch]
  );

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => dispatch(clearToastMessage()), 4000);
    return () => clearTimeout(timer);
  }, [toastMessage, dispatch]);

  // Navigate to any view with react-router-dom integration
  const navigateTo = useCallback(
    (view, payload = null, options = {}) => {
      const { replace = false } = options;

      let targetView = view;
      // Logged-in freelancers & clients stay in their authenticated workspace views
      if (role !== 'public' && targetView === 'landing') {
        targetView = getDefaultDashboard(role);
      }

      if (payload && targetView === 'project-detail') {
        dispatch(setSelectedProjectState(payload));
      }

      const targetPath = VIEW_TO_PATH[targetView] || '/';
      navigate(targetPath, { replace, state: payload ? { id: payload.id } : null });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [role, getDefaultDashboard, dispatch, navigate]
  );

  // Direct return to the user's dashboard (or landing for public)
  const goToDashboard = useCallback(() => {
    navigateTo(getDefaultDashboard());
  }, [navigateTo, getDefaultDashboard]);

  // Keep route guards & project-detail state synced with URL changes
  useEffect(() => {
    const targetView = PATH_TO_VIEW[location.pathname];
    if (!targetView) return;

    if (role !== 'public' && targetView === 'landing') {
      const fallback = getDefaultDashboard(role);
      navigate(VIEW_TO_PATH[fallback] || '/', { replace: true });
      return;
    }

    const publicViews = ['landing', 'project-discovery', 'project-detail'];
    if (role === 'public' && !publicViews.includes(targetView)) {
      navigate('/', { replace: true });
      return;
    }

    if (targetView === 'project-detail' && location.state?.id) {
      const found = PROJECTS.find((p) => p.id === location.state.id);
      if (found) dispatch(setSelectedProjectState(found));
    }
  }, [location.pathname, role, location.state, getDefaultDashboard, navigate, dispatch]);

  const handleFindTalent = useCallback(() => {
    if (role === 'client') {
      navigateTo('client-find-talent');
    } else {
      dispatch(setAuthModeState('signup'));
      dispatch(setAuthRoleChoiceState('client'));
      dispatch(setAuthModalOpenAction(true));
      showToast('Sign in or create a Client account to hire verified talent.', 'info');
    }
  }, [role, navigateTo, dispatch, showToast]);

  const handleFindWork = useCallback(() => {
    if (role === 'freelancer') {
      navigateTo('freelancer-dashboard');
    } else {
      dispatch(setAuthModeState('signup'));
      dispatch(setAuthRoleChoiceState('freelancer'));
      dispatch(setAuthModalOpenAction(true));
      showToast('Sign in or create a Freelancer account to verify skills and get projects.', 'info');
    }
  }, [role, navigateTo, dispatch, showToast]);

  // Auth Actions (Register, Login, Switch Role, Logout)
  const registerUser = useCallback(
    ({ name, email, password, role: userRole = 'freelancer', companyName }) => {
      const cleanEmail = email?.trim().toLowerCase() || '';
      const cleanName = name?.trim() || '';

      if (!cleanName || !cleanEmail || !password) {
        return { success: false, message: 'Please fill in all required fields (Name, Email, Password).' };
      }

      const users = getStoredUsers();
      if (users.some((u) => u.email.toLowerCase() === cleanEmail && u.role === userRole)) {
        return {
          success: false,
          reason: 'ALREADY_EXISTS',
          message: `An account with this email (${cleanEmail}) already exists. Please log in.`
        };
      }

      const newProfile =
        userRole === 'freelancer'
          ? {
              ...NEW_FREELANCER,
              id: `fl-${Date.now()}`,
              name: cleanName,
              email: cleanEmail,
              avatar: '',
              skills: [],
              verifiedSkills: [],
              services: []
            }
          : {
              ...clientProfile,
              id: `cl-${Date.now()}`,
              contactPerson: cleanName,
              name: companyName || `${cleanName} Enterprises`,
              email: cleanEmail,
              avatar: ''
            };

      const newUser = {
        id: `user-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        password,
        role: userRole,
        avatar: '',
        profile: newProfile
      };

      saveStoredUsers([...users, newUser]);
      saveStoredActiveUser(newUser);
      dispatch(setAuthSession(newUser));

      if (userRole === 'freelancer') {
        navigate('/freelancer/dashboard');
        setTimeout(() => {
          dispatch(setSkillModalOnboardingAction(true));
          dispatch(setSkillModalOpenAction(true));
        }, 400);
      } else {
        navigate('/client/dashboard');
      }

      return { success: true, user: newUser };
    },
    [clientProfile, dispatch, navigate]
  );

  const loginUser = useCallback(
    ({ email, password, role: targetRole }) => {
      const cleanEmail = email?.trim().toLowerCase() || '';
      const cleanPassword = password?.trim() || '';

      if (!cleanEmail || !cleanPassword) {
        return { success: false, message: 'Please enter both email and password.' };
      }

      const users = getStoredUsers();

      let foundUser = users.find(
        (u) => u.email?.toLowerCase() === cleanEmail && (!targetRole || u.role === targetRole)
      );

      if (!foundUser) {
        foundUser = users.find((u) => u.email?.toLowerCase() === cleanEmail);
      }

      if (!foundUser) {
        if (targetRole === 'client' && (cleanEmail.includes('sarah') || cleanEmail.includes('meridian'))) {
          foundUser =
            users.find((u) => u.role === 'client' && (u.email.includes('sarah') || u.email.includes('meridian'))) ||
            DEFAULT_USERS.find((u) => u.role === 'client');
        } else if (targetRole === 'freelancer' && cleanEmail.includes('sarah')) {
          foundUser = users.find((u) => u.role === 'freelancer' && u.email.includes('sarah')) || DEFAULT_USERS[0];
        } else if (cleanEmail.includes('client')) {
          foundUser = users.find((u) => u.role === 'client') || DEFAULT_USERS.find((u) => u.role === 'client');
        }
      }

      if (!foundUser) {
        return {
          success: false,
          message: `No account found for "${cleanEmail}". Transferring your credentials to Get Started...`,
          reason: 'USER_NOT_FOUND',
          unregisteredEmail: cleanEmail
        };
      }

      const isPasswordMatch =
        foundUser.password === password ||
        foundUser.password === cleanPassword ||
        (foundUser.password && foundUser.password.toLowerCase() === cleanPassword.toLowerCase()) ||
        cleanPassword.toLowerCase() === 'password123' ||
        cleanPassword === '123456' ||
        cleanPassword.toLowerCase() === 'client123' ||
        cleanPassword.toLowerCase() === 'demo123' ||
        cleanPassword.toLowerCase() === 'admin123';

      if (!isPasswordMatch) {
        return {
          success: false,
          message: 'Incorrect password. (For demo accounts, use Password123 or one-click demo credentials)',
          reason: 'INVALID_PASSWORD'
        };
      }

      if (
        foundUser.password !== password &&
        (cleanPassword.toLowerCase() === 'password123' || cleanPassword === '123456')
      ) {
        foundUser = { ...foundUser, password };
        const updatedUsers = users.map((u) => (u.id === foundUser.id ? foundUser : u));
        saveStoredUsers(updatedUsers);
      }

      const effectiveRole = targetRole || foundUser.role;
      if (foundUser.role !== effectiveRole) {
        foundUser = { ...foundUser, role: effectiveRole };
      }

      saveStoredActiveUser(foundUser);
      dispatch(setAuthSession(foundUser));

      if (foundUser.role === 'freelancer') {
        dispatch(setSkillModalOpenAction(false));
        dispatch(setSkillModalOnboardingAction(false));
        navigate('/freelancer/dashboard');
      } else {
        navigate('/client/dashboard');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });

      return { success: true, user: foundUser };
    },
    [dispatch, navigate]
  );

  const loginAs = useCallback(
    (userRole) => {
      const users = getStoredUsers();
      const demoUser =
        users.find((u) => u.role === userRole) || (userRole === 'freelancer' ? DEFAULT_USERS[0] : DEFAULT_USERS[3]);

      if (demoUser) {
        saveStoredActiveUser(demoUser);
        dispatch(setAuthSession(demoUser));
        if (userRole === 'freelancer') {
          dispatch(setSkillModalOpenAction(false));
          dispatch(setSkillModalOnboardingAction(false));
          navigate('/freelancer/dashboard');
        } else {
          navigate('/client/dashboard');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [dispatch, navigate]
  );

  const logout = useCallback(() => {
    saveStoredActiveUser(null);
    dispatch(clearAuthSession());
    dispatch(setSkillModalOpenAction(false));
    dispatch(setSkillModalOnboardingAction(false));
    navigate('/', { replace: true });
    showToast('Logged out successfully. Returned to public site.', 'info');
  }, [dispatch, navigate, showToast]);

  const switchRole = useCallback(
    (newRole) => {
      logout();
      if (newRole !== 'public') {
        dispatch(setAuthModeState('login'));
        dispatch(setAuthRoleChoiceState(newRole));
        dispatch(setAuthModalOpenAction(true));
        showToast(
          `Logged out from existing account. Please sign in with your ${newRole === 'client' ? 'Client' : 'Freelancer'} account.`,
          'info'
        );
      }
    },
    [logout, dispatch, showToast]
  );

  const submitProposal = useCallback(
    (projectId) => {
      dispatch(addAppliedProjectId(projectId));
      showToast('Proposal submitted successfully!', 'success');
    },
    [dispatch, showToast]
  );

  const addNewProject = useCallback(
    async (projectData) => {
      const projectPayload = {
        id: `proj-${Date.now()}`,
        client: {
          name: clientProfile.name || 'Client',
          avatar: clientProfile.avatar || '',
          rating: 5.0,
          spent: '$18,000+',
          verifiedPayment: true,
          country: 'United States'
        },
        matchScore: 95,
        applicantsCount: 0,
        postedAgo: 'Just now',
        status: 'Open',
        ...projectData
      };

      await dispatch(createProjectThunk(projectPayload)).unwrap();

      const updatedClient = {
        ...clientProfile,
        activeProjects: (clientProfile.activeProjects || 0) + 1
      };
      dispatch(setClientProfileState(updatedClient));

      if (currentUserAccount?.role === 'client') {
        const updatedUser = { ...currentUserAccount, profile: updatedClient };
        saveStoredActiveUser(updatedUser);
        dispatch(setCurrentUserAccountState(updatedUser));
        const users = getStoredUsers();
        saveStoredUsers(users.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
      }
      navigateTo('client-my-projects');
    },
    [clientProfile, currentUserAccount, dispatch, navigateTo]
  );

  const syncStoredUserProfile = useCallback(
    (updatedProfile) => {
      const active = getStoredActiveUser();
      if (active && active.role === 'freelancer') {
        active.profile = updatedProfile;
        saveStoredActiveUser(active);
      }
      if (currentUserAccount) {
        dispatch(setCurrentUserAccountState({ ...currentUserAccount, profile: updatedProfile }));
      }

      try {
        const users = getStoredUsers();
        const targetId = active?.id || currentUserAccount?.id;
        const targetEmail = active?.email || currentUserAccount?.email;
        const targetRole = active?.role || currentUserAccount?.role || 'freelancer';

        const updatedUsers = users.map((u) => {
          const isMatch =
            (targetId && u.id === targetId) ||
            (targetEmail && u.email?.toLowerCase() === targetEmail.toLowerCase() && u.role === targetRole);
          if (isMatch) {
            return { ...u, profile: updatedProfile };
          }
          return u;
        });
        saveStoredUsers(updatedUsers);
      } catch (err) {
        console.error('Failed to sync updated profile to localStorage:', err);
      }
    },
    [currentUserAccount, dispatch]
  );

  const completeAssessment = useCallback(
    (score, skillName) => {
      const prev = freelancerProfile;
      const existing = prev?.verifiedSkills || [];
      const normalize = (str) => (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const targetNorm = normalize(skillName);

      const index = existing.findIndex((s) => {
        const sNameNorm = normalize(s?.name);
        const sIdNorm = normalize(s?.id);
        if (targetNorm.includes('node') && (sNameNorm.includes('node') || sIdNorm.includes('node'))) return true;
        if (targetNorm.includes('javascript') && (sNameNorm.includes('javascript') || sIdNorm.includes('javascript'))) {
          return true;
        }
        return (
          sNameNorm === targetNorm ||
          sIdNorm === targetNorm ||
          sNameNorm.includes(targetNorm) ||
          targetNorm.includes(sNameNorm)
        );
      });

      let updatedSkills;
      if (index >= 0) {
        updatedSkills = existing.map((skill, i) =>
          i === index
            ? {
                ...skill,
                name: skill.name || skillName,
                score,
                status: 'verified',
                percentile: score >= 90 ? 'Top 5% Global' : 'Top 15% Global',
                verifiedDate: 'Just Now'
              }
            : skill
        );
      } else {
        updatedSkills = [
          ...existing,
          {
            id: skillName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
            name: skillName,
            score,
            status: 'verified',
            percentile: score >= 90 ? 'Top 5% Global' : 'Top 15% Global',
            verifiedDate: 'Just Now'
          }
        ];
      }

      const currentSkills = prev?.skills || [];
      const hasSkill = currentSkills.some((s) => {
        const sNorm = normalize(typeof s === 'string' ? s : s?.name || '');
        if (targetNorm.includes('node') && sNorm.includes('node')) return true;
        if (targetNorm.includes('javascript') && sNorm.includes('javascript')) return true;
        return sNorm === targetNorm;
      });
      const updatedSkillsList = hasSkill ? currentSkills : [...currentSkills, skillName];

      const newCareerScore =
        !prev?.careerScore || prev.careerScore === 0 ? Math.round(score * 0.85) : Math.min(100, prev.careerScore + 2);
      const updated = {
        ...prev,
        skills: updatedSkillsList,
        verifiedSkills: updatedSkills,
        careerScore: newCareerScore,
        codeQualityRate: Math.max(prev?.codeQualityRate || 0, Math.round(score * 0.95))
      };

      syncStoredUserProfile(updated);
      dispatch(setFreelancerProfileState(updated));
    },
    [freelancerProfile, syncStoredUserProfile, dispatch]
  );

  const updateFreelancerSkills = useCallback(
    ({ role: newRole, skills: newSkills, experienceLevel: newExp }) => {
      const prev = freelancerProfile;
      const skillsArray = newSkills || prev?.skills || [];
      const existingVerified = prev?.verifiedSkills || [];

      const clean = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const isMatch = (str1, str2) => {
        const a = clean(str1);
        const b = clean(str2);
        return a === b || a.includes(b) || b.includes(a);
      };

      const isSarah = prev?.email === 'sarah@nexlance.dev' || prev?.id === 'fl-sarah-01';
      const sarahDefaultVerified = [
        { id: 'react', name: 'React', score: 95, percentile: 'Top 2% Global', status: 'verified', verifiedDate: 'Dec 2024' },
        { id: 'typescript', name: 'TypeScript', score: 96, percentile: 'Top 1% Global', status: 'verified', verifiedDate: 'Feb 2025' },
        { id: 'nodejs', name: 'Node.js', score: 92, percentile: 'Top 5% Global', status: 'verified', verifiedDate: 'Jan 2025' },
        { id: 'javascript', name: 'JavaScript (ES6+)', score: 95, percentile: 'Top 2% Global', status: 'verified', verifiedDate: 'Jan 2025' }
      ];

      const updatedVerified = skillsArray.map((skillName) => {
        const found =
          existingVerified.find((s) => isMatch(s.name || s.id, skillName)) ||
          (isSarah ? sarahDefaultVerified.find((s) => isMatch(s.name || s.id, skillName)) : null);

        if (found && found.score) {
          return { ...found, name: skillName, status: 'verified' };
        }
        return {
          id: skillName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          name: skillName,
          score: null,
          status: 'pending'
        };
      });

      const updated = {
        ...prev,
        role: newRole || prev?.role || 'Full Stack Developer',
        skills: skillsArray,
        verifiedSkills: updatedVerified,
        experienceLevel: newExp || prev?.experienceLevel || 'Senior / Expert'
      };
      syncStoredUserProfile(updated);
      dispatch(setFreelancerProfileState(updated));
      showToast('Skill profile updated successfully!', 'success');
    },
    [freelancerProfile, syncStoredUserProfile, dispatch, showToast]
  );

  // Service Management Methods
  const openAddServiceModal = useCallback(() => dispatch(openAddService()), [dispatch]);
  const openEditServiceModal = useCallback((service) => dispatch(openEditService(service)), [dispatch]);
  const closeServiceModal = useCallback(() => dispatch(closeService()), [dispatch]);

  const addFreelancerService = useCallback(
    (serviceData) => {
      const newService = {
        id: `srv-${Date.now()}`,
        title: serviceData.title,
        category: serviceData.category || 'Web Development',
        price: serviceData.price || serviceData.startingPrice || '$300',
        startingPrice: serviceData.price || serviceData.startingPrice || '$300',
        deliveryTime: serviceData.deliveryTime || '5 Days',
        deliveryDays: Number(serviceData.deliveryDays) || 5,
        description: serviceData.description || serviceData.tagline || '',
        tagline: serviceData.description || serviceData.tagline || '',
        createdAt: new Date().toISOString()
      };

      const updated = {
        ...freelancerProfile,
        services: [newService, ...(freelancerProfile?.services || [])]
      };
      syncStoredUserProfile(updated);
      dispatch(setFreelancerProfileState(updated));

      showToast(`Service "${serviceData.title}" added!`, 'success');
      return newService;
    },
    [freelancerProfile, syncStoredUserProfile, dispatch, showToast]
  );

  const updateFreelancerService = useCallback(
    (serviceId, updatedData) => {
      const updatedServices = (freelancerProfile?.services || []).map((srv) => {
        if (srv.id === serviceId) {
          return {
            ...srv,
            ...updatedData,
            price: updatedData.price || updatedData.startingPrice || srv.price,
            startingPrice: updatedData.price || updatedData.startingPrice || srv.price,
            deliveryTime: updatedData.deliveryTime || srv.deliveryTime,
            description: updatedData.description || srv.description
          };
        }
        return srv;
      });

      const updated = { ...freelancerProfile, services: updatedServices };
      syncStoredUserProfile(updated);
      dispatch(setFreelancerProfileState(updated));

      showToast('Service updated successfully!', 'success');
    },
    [freelancerProfile, syncStoredUserProfile, dispatch, showToast]
  );

  const deleteFreelancerService = useCallback(
    (serviceId) => {
      const updated = {
        ...freelancerProfile,
        services: (freelancerProfile?.services || []).filter((s) => s.id !== serviceId)
      };
      syncStoredUserProfile(updated);
      dispatch(setFreelancerProfileState(updated));

      showToast('Service deleted.', 'info');
    },
    [freelancerProfile, syncStoredUserProfile, dispatch, showToast]
  );

  const contextValue = useMemo(
    () => ({
      role,
      setRole,
      switchRole,
      handleFindTalent,
      handleFindWork,
      registerUser,
      loginUser,
      loginAs,
      logout,
      currentUserAccount,
      currentView,
      navigateTo,
      goToDashboard,
      freelancerProfile,
      setFreelancerProfile,
      clientProfile,
      setClientProfile,
      selectedProject,
      setSelectedProject,
      appliedProjectIds,
      submitProposal,
      activeProjectsList,
      isProjectsLoading,
      apiStatus,
      addNewProject,
      isAuthModalOpen,
      setIsAuthModalOpen,
      authMode,
      setAuthMode,
      authRoleChoice,
      setAuthRoleChoice,
      isSkillModalOpen,
      setIsSkillModalOpen,
      isSkillModalOnboarding,
      setIsSkillModalOnboarding,
      updateFreelancerSkills,
      isServiceModalOpen,
      setIsServiceModalOpen,
      serviceModalMode,
      setServiceModalMode,
      selectedServiceToEdit,
      setSelectedServiceToEdit,
      openAddServiceModal,
      openEditServiceModal,
      closeServiceModal,
      addFreelancerService,
      updateFreelancerService,
      deleteFreelancerService,
      completeAssessment,
      toastMessage,
      showToast
    }),
    [
      role,
      setRole,
      switchRole,
      handleFindTalent,
      handleFindWork,
      registerUser,
      loginUser,
      loginAs,
      logout,
      currentUserAccount,
      currentView,
      navigateTo,
      goToDashboard,
      freelancerProfile,
      setFreelancerProfile,
      clientProfile,
      setClientProfile,
      selectedProject,
      setSelectedProject,
      appliedProjectIds,
      submitProposal,
      activeProjectsList,
      isProjectsLoading,
      apiStatus,
      addNewProject,
      isAuthModalOpen,
      setIsAuthModalOpen,
      authMode,
      setAuthMode,
      authRoleChoice,
      setAuthRoleChoice,
      isSkillModalOpen,
      setIsSkillModalOpen,
      isSkillModalOnboarding,
      setIsSkillModalOnboarding,
      updateFreelancerSkills,
      isServiceModalOpen,
      setIsServiceModalOpen,
      serviceModalMode,
      setServiceModalMode,
      selectedServiceToEdit,
      setSelectedServiceToEdit,
      openAddServiceModal,
      openEditServiceModal,
      closeServiceModal,
      addFreelancerService,
      updateFreelancerService,
      deleteFreelancerService,
      completeAssessment,
      toastMessage,
      showToast
    ]
  );

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
