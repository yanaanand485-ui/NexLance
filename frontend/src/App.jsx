import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { Sidebar } from './components/common/Sidebar';
import { AuthModal } from './components/common/AuthModal';
import { SkillSelectionModal } from './components/common/SkillSelectionModal';
import { ServiceModal } from './components/freelancer/ServiceModal';

const LandingPage = lazy(() => import('./pages/LandingPage').then((m) => ({ default: m.LandingPage })));
const ProjectDiscovery = lazy(() => import('./components/marketplace/ProjectDiscovery').then((m) => ({ default: m.ProjectDiscovery })));
const ProjectDetail = lazy(() => import('./components/marketplace/ProjectDetail').then((m) => ({ default: m.ProjectDetail })));

const FreelancerDashboard = lazy(() => import('./components/freelancer/FreelancerDashboard').then((m) => ({ default: m.FreelancerDashboard })));
const FreelancerServices = lazy(() => import('./components/freelancer/FreelancerServices').then((m) => ({ default: m.FreelancerServices })));
const SkillVerification = lazy(() => import('./components/freelancer/SkillVerification').then((m) => ({ default: m.SkillVerification })));
const CareerScoreDetail = lazy(() => import('./components/freelancer/CareerScoreDetail').then((m) => ({ default: m.CareerScoreDetail })));

const ClientDashboard = lazy(() => import('./components/client/ClientDashboard').then((m) => ({ default: m.ClientDashboard })));
const FindTalent = lazy(() => import('./components/client/FindTalent').then((m) => ({ default: m.FindTalent })));
const MyProjects = lazy(() => import('./components/client/MyProjects').then((m) => ({ default: m.MyProjects })));
const ExploreServices = lazy(() => import('./components/client/ExploreServices').then((m) => ({ default: m.ExploreServices })));

import './styles/components.css';

const MainRouter = () => {
  const { role, isSkillModalOpen, setIsSkillModalOpen, isSkillModalOnboarding, toastMessage } = useApp();
  const location = useLocation();

  // Dashboard Layout Wrapper
  const renderDashboardView = (Component) => (
    <div className="dashboard-layout">
      <Sidebar />
      <Component />
    </div>
  );

  const showFooter =
    role === 'public' &&
    ['/', '/projects', '/projects/detail'].includes(location.pathname);

  return (
    <div className="app-container">
      <Navbar />
      <div style={{ flex: 1 }}>
        <Suspense fallback={<div style={{ padding: '3rem', textAlign: 'center', color: '#64748B' }}>Loading...</div>}>
          <Routes>
          {/* Public / Landing Route */}
          <Route
            path="/"
            element={
              role === 'freelancer' ? (
                <Navigate to="/freelancer/dashboard" replace />
              ) : role === 'client' ? (
                <Navigate to="/client/dashboard" replace />
              ) : (
                <LandingPage />
              )
            }
          />

          {/* Project Discovery & Details */}
          <Route
            path="/projects"
            element={role === 'freelancer' ? renderDashboardView(ProjectDiscovery) : <ProjectDiscovery />}
          />
          <Route
            path="/projects/detail"
            element={role === 'freelancer' ? renderDashboardView(ProjectDetail) : <ProjectDetail />}
          />

          {/* Freelancer Routes */}
          <Route
            path="/freelancer/dashboard"
            element={role === 'freelancer' ? renderDashboardView(FreelancerDashboard) : <Navigate to="/" replace />}
          />
          <Route
            path="/freelancer/services"
            element={role === 'freelancer' ? renderDashboardView(FreelancerServices) : <Navigate to="/" replace />}
          />
          <Route
            path="/freelancer/skills"
            element={role === 'freelancer' ? renderDashboardView(SkillVerification) : <Navigate to="/" replace />}
          />
          <Route
            path="/freelancer/career-score"
            element={role === 'freelancer' ? renderDashboardView(CareerScoreDetail) : <Navigate to="/" replace />}
          />

          {/* Client Routes */}
          <Route
            path="/client/dashboard"
            element={role === 'client' ? renderDashboardView(ClientDashboard) : <Navigate to="/" replace />}
          />
          <Route
            path="/client/talent"
            element={role === 'client' ? renderDashboardView(FindTalent) : <Navigate to="/" replace />}
          />
          <Route
            path="/client/projects"
            element={role === 'client' ? renderDashboardView(MyProjects) : <Navigate to="/" replace />}
          />
          <Route
            path="/client/services"
            element={role === 'client' ? renderDashboardView(ExploreServices) : <Navigate to="/" replace />}
          />

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>
      {showFooter && <Footer />}
      <AuthModal />
      <SkillSelectionModal
        isOpen={isSkillModalOpen}
        onClose={() => setIsSkillModalOpen(false)}
        isOnboarding={isSkillModalOnboarding}
      />
      <ServiceModal />
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            bottom: '1.5rem',
            right: '1.5rem',
            zIndex: 1200,
            padding: '0.75rem 1.15rem',
            borderRadius: '10px',
            fontSize: '0.875rem',
            fontWeight: 600,
            color: '#FFFFFF',
            backgroundColor:
              toastMessage.type === 'error'
                ? '#DC2626'
                : toastMessage.type === 'warning'
                  ? '#D97706'
                  : toastMessage.type === 'info'
                    ? '#1E40AF'
                    : '#059669',
            boxShadow: '0 10px 25px rgba(15, 23, 42, 0.2)'
          }}
        >
          {toastMessage.message}
        </div>
      )}
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <MainRouter />
    </AppProvider>
  );
}

export default App;
