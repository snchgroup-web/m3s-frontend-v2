import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import { LanguageProvider } from './LanguageContext';
import { ThemeProvider } from './ThemeContext';
import ProtectedRoute from './ProtectedRoute';
import BrandedLoading from './BrandedLoading';
import Layout from './Layout';
import Login from './Login';
import OwnProfile from './OwnProfile';
import Dashboard from './Dashboard';
import Finance from './Finance';
import RH from './RH';
import Administration from './Administration';
import CRM from './CRM';
import { catalogueLoginPath } from './ServiceCatalogue';
import Production from './Production';
import Actifs from './Actifs';
import GED from './GED';
import TaxonomyDiagnostics from './diagnostics/TaxonomyDiagnostics';
import LocalPilotSummary from './LocalPilotSummary';
import FinanceBudgetProvider from './FinanceBudgetContext';
import { ProductionServiceSessionProvider } from './ProductionSharedServiceCyclePanel';

const Boussole = lazy(() => import('./Boussole'));
const PaymentTracking = lazy(() => import('./cb2/PaymentTracking'));
const DailyReader = lazy(() => import('./DailyReader'));

const DailyDevice = lazy(() => import('./DailyReader').then(module => ({ default: module.DailyDevice })));

const CatalogueRoute = ({ area, children }) => {
  const [params] = useSearchParams();
  return (
    <ProtectedRoute loginPath={catalogueLoginPath(area, params)}>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
};

const DashboardEntry = () => {
  const [params] = useSearchParams();
  if (params.get('view') === 'intelligence' && params.get('lecture') === 'mobile') {
    const lang = ['fr', 'de', 'en'].includes(params.get('lang')) ? params.get('lang') : '';
    const guide = params.get('guide') === '1';
    const next = '/?view=intelligence&lecture=mobile' + (lang ? '&lang=' + lang : '') + (guide ? '&guide=1' : '');
    return (
      <ProtectedRoute loginPath={'/login?next=' + encodeURIComponent(next)}>
        <Suspense fallback={<BrandedLoading />}><DailyReader lang={lang} openGuide={guide} /></Suspense>
      </ProtectedRoute>
    );
  }
  return <ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>;
};

const boussoleFallback = (
  <div
    className="flex h-screen items-center justify-center bg-slate-950"
    role="status"
    aria-label="Chargement de la Boussole"
  >
    <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-blue-400" />
  </div>
);

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <LanguageProvider>
          <ThemeProvider>
            <FinanceBudgetProvider>
            <ProductionServiceSessionProvider>
            <Routes>
            <Route path="/daily-device" element={<Suspense fallback={<BrandedLoading />}><DailyDevice /></Suspense>} />
            <Route path="/login" element={<Login />} />
            <Route path="/suivi-paiements" element={
              <ProtectedRoute loginPath="/login?next=%2Fsuivi-paiements">
                <Suspense fallback={<BrandedLoading/>}><PaymentTracking /></Suspense>
              </ProtectedRoute>
            } />
            <Route path="/account" element={<ProtectedRoute><Layout><OwnProfile /></Layout></ProtectedRoute>} />

            {/* Routes avec Layout (sidebar sur toutes les pages) */}
            <Route path="/" element={<DashboardEntry />} />

            {/* ÉTAPE 2 Routes */}
            <Route
              path="/finance"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Finance />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rh"
              element={
                <ProtectedRoute>
                  <Layout>
                    <RH />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/administration"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Administration />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* ÉTAPE 3 Routes */}
            <Route
              path="/crm"
              element={
                <CatalogueRoute area="crm"><CRM /></CatalogueRoute>
              }
            />
            <Route
              path="/production"
              element={
                <CatalogueRoute area="production"><Production /></CatalogueRoute>
              }
            />
            <Route
              path="/actifs"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Actifs />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/ged"
              element={
                <ProtectedRoute>
                  <Layout>
                    <GED />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/boussole"
              element={
                <ProtectedRoute>
                  <Suspense fallback={boussoleFallback}>
                    <Boussole />
                  </Suspense>
                </ProtectedRoute>
              }
            />
            <Route
              path="/diagnostics/taxonomie"
              element={
                <ProtectedRoute>
                  <Layout>
                    <TaxonomyDiagnostics />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/diagnostics/pilotes-locaux"
              element={
                <ProtectedRoute>
                  <Layout>
                    <LocalPilotSummary />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </ProductionServiceSessionProvider>
            </FinanceBudgetProvider>
          </ThemeProvider>
        </LanguageProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
