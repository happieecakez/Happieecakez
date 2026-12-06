import React from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AppDataProvider, useAppData } from "@/src/context/AppDataContext";
import { SplashScreen } from "@/components/ui/SplashScreen";
import { OfferBanner } from "@/components/layout/OfferBanner";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  generateOrganizationSchema,
  generateLocalBusinessSchema,
} from "@/lib/seo/structured-data";

import { HomePage } from "@/src/views/public/HomePage";
import { BrowniesPage } from "@/src/views/public/BrowniesPage";
import { BrownieDetailPage } from "@/src/views/public/BrownieDetailPage";
import { CustomizePage } from "@/src/views/public/CustomizePage";
import { OffersPage } from "@/src/views/public/OffersPage";
import { OfferDetailPage } from "@/src/views/public/OfferDetailPage";
import { AboutPage } from "@/src/views/public/AboutPage";
import { ContactPage } from "@/src/views/public/ContactPage";
import { FaqPage } from "@/src/views/public/FaqPage";
import { PrivacyPolicyPage } from "@/src/views/public/PrivacyPolicyPage";
import { TermsPage } from "@/src/views/public/TermsPage";
import { ForbiddenPage } from "@/src/views/public/ForbiddenPage";
import { NotFoundPage } from "@/src/views/public/NotFoundPage";

import {
  AdminLoginRoute,
  AdminProtectedLayout,
  AdminDashboardRoute,
  AdminProductsRoute,
  AdminNewProductRoute,
  AdminEditProductRoute,
  AdminCategoriesRoute,
  AdminOffersRoute,
  AdminNewOfferRoute,
  AdminEditOfferRoute,
  AdminEnquiriesRoute,
  AdminEnquiryDetailRoute,
  AdminHomepageRoute,
  AdminCustomizationRoute,
  AdminMediaRoute,
  AdminSeoRoute,
  AdminSettingsRoute,
} from "@/src/views/admin/AdminRoutes";

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center bg-[#FBF9F5] text-cocoa-950">
          <h1 className="font-serif text-3xl font-semibold mb-2">Something went wrong</h1>
          <p className="text-sm text-cocoa-800 mb-6">
            Please reload the page or return to the homepage.
          </p>
          <button
            type="button"
            onClick={() => window.location.assign("/")}
            className="px-6 py-2.5 rounded-full bg-cocoa-900 text-cream-50 text-xs font-semibold"
          >
            Back to Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AppShell: React.FC = () => {
  const { data } = useAppData();
  const settings = data?.settings;
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");

  const orgSchema = settings ? generateOrganizationSchema(settings) : null;
  const localSchema = settings ? generateLocalBusinessSchema(settings) : null;

  return (
    <>
      <ScrollToTop />
      {orgSchema && <JsonLd schema={orgSchema} />}
      {localSchema && <JsonLd schema={localSchema} />}

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:p-3 focus:bg-cocoa-900 focus:text-cream-50 focus:rounded-lg"
      >
        Skip to main content
      </a>

      <SplashScreen />

      {!isAdmin && <OfferBanner />}
      {!isAdmin && <Navbar settings={settings} />}

      <main id="main-content" className="flex-1 flex flex-col">
        <ErrorBoundary>
          <Routes>
            {/* 12 Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/brownies" element={<BrowniesPage />} />
            <Route path="/brownies/:slug" element={<BrownieDetailPage />} />
            <Route path="/customize" element={<CustomizePage />} />
            <Route path="/offers" element={<OffersPage />} />
            <Route path="/offers/:slug" element={<OfferDetailPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/forbidden" element={<ForbiddenPage />} />

            {/* 16 Admin Routes */}
            <Route path="/admin/login" element={<AdminLoginRoute />} />
            <Route path="/admin" element={<AdminProtectedLayout />}>
              <Route index element={<AdminDashboardRoute />} />
              <Route path="products" element={<AdminProductsRoute />} />
              <Route path="products/new" element={<AdminNewProductRoute />} />
              <Route path="products/:id" element={<AdminEditProductRoute />} />
              <Route path="categories" element={<AdminCategoriesRoute />} />
              <Route path="offers" element={<AdminOffersRoute />} />
              <Route path="offers/new" element={<AdminNewOfferRoute />} />
              <Route path="offers/:id" element={<AdminEditOfferRoute />} />
              <Route path="enquiries" element={<AdminEnquiriesRoute />} />
              <Route path="enquiries/:id" element={<AdminEnquiryDetailRoute />} />
              <Route path="homepage" element={<AdminHomepageRoute />} />
              <Route path="customization" element={<AdminCustomizationRoute />} />
              <Route path="media" element={<AdminMediaRoute />} />
              <Route path="seo" element={<AdminSeoRoute />} />
              <Route path="settings" element={<AdminSettingsRoute />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ErrorBoundary>
      </main>

      {!isAdmin && <WhatsAppButton variant="floating" />}
      {!isAdmin && <Footer settings={settings} />}
    </>
  );
};

export const App: React.FC = () => {
  return (
    <AppDataProvider>
      <AppShell />
    </AppDataProvider>
  );
};

export default App;
