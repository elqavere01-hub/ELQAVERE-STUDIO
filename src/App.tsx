import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from '@/src/components/common/ErrorBoundary';
import { SiteProvider } from '@/src/context/SiteContext';
import { AuthProvider } from '@/src/context/AuthContext';
import { PublicLayout } from '@/src/components/layout/PublicLayout';
import { AdminLayout } from '@/src/admin/layouts/AdminLayout';

// Code-split public pages
const Home = lazy(() => import('@/src/pages/Home'));
const Services = lazy(() => import('@/src/pages/Services'));
const Portfolio = lazy(() => import('@/src/pages/Portfolio'));
const PortfolioDetail = lazy(() => import('@/src/pages/PortfolioDetail'));
const Process = lazy(() => import('@/src/pages/Process'));
const Pricing = lazy(() => import('@/src/pages/Pricing'));
const About = lazy(() => import('@/src/pages/About'));
const Contact = lazy(() => import('@/src/pages/Contact'));
const StartProject = lazy(() => import('@/src/pages/StartProject'));
const PrivacyPolicy = lazy(() =>
  import('@/src/pages/Legal').then((m) => ({ default: m.PrivacyPolicy })),
);
const TermsPage = lazy(() =>
  import('@/src/pages/Legal').then((m) => ({ default: m.TermsPage })),
);

// Code-split admin pages
const OverviewPage = lazy(() => import('@/src/admin/pages/OverviewPage'));
const LeadsPage = lazy(() => import('@/src/admin/pages/LeadsPage'));
const ClientsPage = lazy(() => import('@/src/admin/pages/ClientsPage'));
const ProjectsPage = lazy(() => import('@/src/admin/pages/ProjectsPage'));
const PortfolioAdminPage = lazy(() => import('@/src/admin/pages/PortfolioAdminPage'));
const ServicesAdminPage = lazy(() => import('@/src/admin/pages/ServicesAdminPage'));
const PricingAdminPage = lazy(() => import('@/src/admin/pages/PricingAdminPage'));
const TestimonialsAdminPage = lazy(() => import('@/src/admin/pages/TestimonialsAdminPage'));
const FaqsAdminPage = lazy(() => import('@/src/admin/pages/FaqsAdminPage'));
const SettingsAdminPage = lazy(() => import('@/src/admin/pages/SettingsAdminPage'));
const ActivityLogPage = lazy(() => import('@/src/admin/pages/ActivityLogPage'));
const RolesAdminPage = lazy(() => import('@/src/admin/pages/RolesAdminPage'));
const FinancePage = lazy(() => import('@/src/admin/pages/FinancePage'));
const DatabasePage = lazy(() => import('@/src/admin/pages/DatabasePage'));
const SecurityPage = lazy(() => import('@/src/admin/pages/SecurityPage'));

function PageFallback() {
  return (
    <div className="min-h-[60vh] bg-[#F3EFE5] max-w-[1360px] mx-auto px-6 py-20 space-y-6">
      <div className="h-4 w-28 skeleton-block" />
      <div className="h-12 w-2/3 skeleton-block" />
      <div className="h-5 w-1/2 skeleton-block" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
        <div className="h-48 skeleton-block" />
        <div className="h-48 skeleton-block" />
        <div className="h-48 skeleton-block" />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SiteProvider>
          <HashRouter>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                {/* Public Studio Website */}
                <Route element={<PublicLayout />}>
                  <Route index element={<Home />} />
                  <Route path="services" element={<Services />} />
                  <Route path="portfolio" element={<Portfolio />} />
                  <Route path="portfolio/:slug" element={<PortfolioDetail />} />
                  <Route path="process" element={<Process />} />
                  <Route path="pricing" element={<Pricing />} />
                  <Route path="about" element={<About />} />
                  <Route path="contact" element={<Contact />} />
                  <Route path="start-project" element={<StartProject />} />
                  <Route path="privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="terms" element={<TermsPage />} />
                </Route>

                {/* Admin Dashboard */}
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<OverviewPage />} />
                  <Route path="leads" element={<LeadsPage />} />
                  <Route path="clients" element={<ClientsPage />} />
                  <Route path="projects" element={<ProjectsPage />} />
                  <Route path="portfolio" element={<PortfolioAdminPage />} />
                  <Route path="services" element={<ServicesAdminPage />} />
                  <Route path="pricing" element={<PricingAdminPage />} />
                  <Route path="testimonials" element={<TestimonialsAdminPage />} />
                  <Route path="faqs" element={<FaqsAdminPage />} />
                  <Route path="settings" element={<SettingsAdminPage />} />
                  <Route path="activity" element={<ActivityLogPage />} />
                  <Route path="finance" element={<FinancePage />} />
                  <Route path="database" element={<DatabasePage />} />
                  <Route path="security" element={<SecurityPage />} />
                  <Route path="roles" element={<RolesAdminPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </HashRouter>
        </SiteProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
