import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Outlet, Navigate, useParams } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import HomePreview from './pages/HomePreview';
import HomeV2 from './pages/HomeV2';
import FunnelPreview from './pages/FunnelPreview';
import AiPreview from './pages/AiPreview';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import Contact from './pages/Contact';
import About from './pages/About';
import ShopifyLanding from './pages/ShopifyLanding';
import WebDevLanding from './pages/WebDevLanding';
import GraphicsLanding from './pages/GraphicsLanding';
import WordPressLanding from './pages/WordPressLanding';
import ProjectInquiry from './pages/ProjectInquiry';
import StartProject from './pages/StartProject';
import AdminCrm from './pages/admin/Crm';
import Pricing from './pages/Pricing';
import Portfolio from './pages/Portfolio';
import CaseStudyReviewsRewards from './pages/CaseStudyReviewsRewards';
import WebsitesForSale from './pages/WebsitesForSale';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import Tools from './pages/Tools';
import Subwebs from './pages/Subwebs';
import Careers from './pages/Careers';
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminTools from './pages/admin/Tools';
import AdminSubwebs from './pages/admin/Subwebs';
import AdminPortfolio from './pages/admin/Portfolio';
import AdminServices from './pages/admin/Services';
import AdminBlog from './pages/admin/Blog';
import AdminReadySites from './pages/admin/ReadySites';
import AdminMessages from './pages/admin/Messages';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsAndConditions from './pages/TermsAndConditions';
import NotFound from './pages/NotFound';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import AiServices from './pages/AiServices';
import VideoAnimation from './pages/VideoAnimation';
import GoogleServices from './components/GoogleServices';
import { NotificationProvider } from './components/admin/NotificationProvider';
import { SettingsProvider } from './components/SettingsProvider';
import { AuthProvider } from './components/admin/AuthProvider';
import ProtectedRoute from './components/admin/ProtectedRoute';
import AdminWebRegistry from './pages/admin/WebRegistry';
import AdminTestimonials from './pages/admin/Testimonials';
import AdminShop from './pages/admin/Shop';
import AdminOrders from './pages/admin/Orders';
import AdminSettings from './pages/admin/Settings';

// Old /store/:id product links (pre-rename) keep working.
const LegacyStoreRedirect: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={`/shop/${id ?? ''}`} replace />;
};

const PageWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  return (
    <div key={location.pathname} className="animate-fade-in">
      {children}
    </div>
  );
};

const AppContent: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  // Funnel pages drop the site menu and footer so the offer is the only path.
  const isFunnelRoute = location.pathname === '/funnel-preview' || location.pathname === '/ai-preview';
  const showChrome = !isAdminRoute && !isFunnelRoute;

  return (
    <div className="flex flex-col min-h-screen">
      <GoogleServices />
      {showChrome && <Navbar />}
      <main className="flex-grow">
        <PageWrapper>
          <Routes>
            <Route path="/" element={<HomeV2 preview={false} />} />
            {/* Preview of the proposed homepage: noindex, not prerendered, not in the sitemap */}
            <Route path="/home-preview" element={<HomePreview />} />
            {/* The live homepage with the owner's to-do notes: noindex, not prerendered */}
            <Route path="/home-v2" element={<HomeV2 />} />
            {/* Hidden preview of a single-offer sales funnel page (noindex, not in the sitemap). */}
            <Route path="/funnel-preview" element={<FunnelPreview />} />
            {/* Hidden preview: AI assistant page (noindex, not in sitemap) */}
            <Route path="/ai-preview" element={<AiPreview />} />
            <Route path="/services" element={<Services />} />
            <Route path="/service/:id" element={<ServiceDetail />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/about" element={<About />} />
            <Route path="/shopify" element={<ShopifyLanding />} />
            <Route path="/web-dev" element={<WebDevLanding />} />
            <Route path="/graphics" element={<GraphicsLanding />} />
            <Route path="/wordpress" element={<WordPressLanding />} />
            <Route path="/inquiry" element={<ProjectInquiry />} />
            <Route path="/start-project" element={<StartProject />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/case-studies/reviews-rewards" element={<CaseStudyReviewsRewards />} />
            <Route path="/websites-for-sale" element={<WebsitesForSale />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/tools" element={<Tools />} />
            <Route path="/subwebs" element={<Subwebs />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/ai-services" element={<AiServices />} />
            <Route path="/video-animation" element={<VideoAnimation />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/shop/:id" element={<ProductDetail />} />
            <Route path="/store" element={<Navigate to="/shop" replace />} />
            <Route path="/store/:id" element={<LegacyStoreRedirect />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-and-conditions" element={<TermsAndConditions />} />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <AuthProvider>
                <NotificationProvider>
                  <Outlet />
                </NotificationProvider>
              </AuthProvider>
            }>
              <Route index element={<AdminLogin />} />
              <Route path="login" element={<AdminLogin />} />
              <Route element={<ProtectedRoute />}>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="tools" element={<AdminTools />} />
                <Route path="subwebs" element={<AdminSubwebs />} />
                <Route path="portfolio" element={<AdminPortfolio />} />
                <Route path="print-portfolio" element={<AdminPortfolio key="print" printOnly />} />
                <Route path="web-registry" element={<AdminWebRegistry />} />
                <Route path="services" element={<AdminServices />} />
                <Route path="blog" element={<AdminBlog />} />
                <Route path="testimonials" element={<AdminTestimonials />} />
                <Route path="ready-sites" element={<AdminReadySites />} />
                <Route path="shop" element={<AdminShop />} />
                <Route path="store" element={<Navigate to="/admin/shop" replace />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="messages" element={<AdminMessages />} />
                <Route path="crm" element={<AdminCrm />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>
            </Route>

            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </PageWrapper>
      </main>
      {showChrome && <Footer />}
    </div>
  );
};

// Shared by the browser entry (BrowserRouter) and the build-time prerender
// (StaticRouter in entry-server.tsx), so both render the same tree.
export const AppRoutes: React.FC = () => (
  <>
    <ScrollToTop />
    <AppContent />
  </>
);

const App: React.FC = () => {
  return (
    <SettingsProvider>
      <Router>
        <AppRoutes />
      </Router>
    </SettingsProvider>
  );
};

export default App;
