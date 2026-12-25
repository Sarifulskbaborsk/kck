import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppDataProvider, useAppData } from './context/AppDataContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailsPage } from './pages/ProjectDetailsPage';
import { ReleasesPage } from './pages/ReleasesPage';
import { FirstReleasePage } from './pages/FirstReleasePage';
import { ContactPage } from './pages/ContactPage';
import { AuthPage } from './pages/AuthPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function RootRoute() {
  const { user, authLoading, isPasswordRecovery } = useAppData();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#071120] text-slate-300 flex items-center justify-center text-sm">
        Loading KCK GROUP...
      </div>
    );
  }

  // Show unified public auth experience at / when signed out or resetting password
  if (!user || isPasswordRecovery) {
    return <AuthPage initialMode={isPasswordRecovery ? 'reset' : 'signin'} />;
  }

  return (
    <Layout>
      <HomePage />
    </Layout>
  );
}

const routerBasename = (import.meta.env.BASE_URL || '/kck/').replace(/\/+$/, '') || '/';

export default function App() {
  return (
    <AppDataProvider>
      <BrowserRouter basename={routerBasename}>
        <Routes>
          {/* Public Homepage: Auth Page when signed out, full HomePage when signed in */}
          <Route path="/" element={<RootRoute />} />

          {/* Always-accessible Company Overview & Public Pages */}
          <Route
            path="/home"
            element={
              <Layout>
                <HomePage />
              </Layout>
            }
          />
          <Route
            path="/about"
            element={
              <Layout>
                <AboutPage />
              </Layout>
            }
          />
          <Route
            path="/projects"
            element={
              <Layout>
                <ProjectsPage />
              </Layout>
            }
          />
          <Route
            path="/projects/:slug"
            element={
              <Layout>
                <ProjectDetailsPage />
              </Layout>
            }
          />
          <Route
            path="/releases"
            element={
              <Layout>
                <ReleasesPage />
              </Layout>
            }
          />
          <Route
            path="/first-release"
            element={
              <Layout>
                <FirstReleasePage />
              </Layout>
            }
          />
          <Route
            path="/contact"
            element={
              <Layout>
                <ContactPage />
              </Layout>
            }
          />

          {/* Unified Public Authentication Routes */}
          <Route path="/login" element={<AuthPage />} />
          <Route path="/reset-password" element={<AuthPage initialMode="reset" />} />

          {/* Separate Protected Admin Portal at /admin */}
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/login" element={<Navigate to="/admin" replace />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppDataProvider>
  );
}
