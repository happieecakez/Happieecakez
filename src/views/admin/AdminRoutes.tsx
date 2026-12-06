import React, { useEffect, useState, useCallback } from "react";
import { Navigate, Outlet, useLocation, useOutletContext, useParams } from "react-router-dom";
import type { Product, Category } from "@/types/product";
import type { Offer } from "@/types/offer";
import type { Enquiry } from "@/types/enquiry";
import type { SiteSettings } from "@/types/settings";
import type { HomepageData } from "@/types/homepage";
import type {
  BrownieStyle,
  CustomizationFlavour,
  CustomizationTopping,
  OccasionOption,
} from "@/types/customization";
import type { DashboardAnalyticsData } from "@/types/analytics";

import AdminLoginPageComponent from "@/app/admin/login/page";
import AdminDashboardShell from "@/components/admin/AdminDashboardShell";
import DashboardClient from "@/components/admin/DashboardClient";
import ProductListClient from "@/components/admin/ProductListClient";
import ProductForm from "@/components/admin/ProductForm";
import CategoryManagerClient from "@/components/admin/CategoryManagerClient";
import OfferListClient from "@/components/admin/OfferListClient";
import OfferForm from "@/components/admin/OfferForm";
import EnquiryListClient from "@/components/admin/EnquiryListClient";
import EnquiryDetailClient from "@/components/admin/EnquiryDetailClient";
import HomepageCMSClient from "@/components/admin/HomepageCMSClient";
import CustomizationCmsClient from "@/components/admin/CustomizationCmsClient";
import MediaLibraryClient from "@/components/admin/MediaLibraryClient";
import SEOManagementClient from "@/components/admin/SEOManagementClient";
import SettingsClient from "@/components/admin/SettingsClient";
import { SeoHead } from "@/src/components/SeoHead";

export interface AdminBootstrapData {
  products: Product[];
  categories: Category[];
  offers: Offer[];
  enquiries: Enquiry[];
  settings: SiteSettings;
  homepage: HomepageData;
  customization: {
    styles: BrownieStyle[];
    flavours: CustomizationFlavour[];
    toppings: CustomizationTopping[];
    occasions: OccasionOption[];
  };
}

interface AdminOutletContext {
  data: AdminBootstrapData;
  reload: () => Promise<void>;
}

export const AdminLoginRoute: React.FC = () => {
  return (
    <>
      <SeoHead
        title="Admin Login | Happiee-Cakez"
        description="Sign in to the Happiee-Cakez management portal."
        path="/admin/login"
        noindex
      />
      <AdminLoginPageComponent />
    </>
  );
};

export const AdminProtectedLayout: React.FC = () => {
  const location = useLocation();
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [data, setData] = useState<AdminBootstrapData | null>(null);

  const loadBootstrap = useCallback(async () => {
    const authRes = await fetch("/api/admin/auth", { credentials: "include" });
    const authJson = (await authRes.json()) as { authenticated?: boolean };
    if (!authJson.authenticated) {
      setAuthenticated(false);
      setAuthChecked(true);
      return;
    }
    setAuthenticated(true);
    const bootRes = await fetch("/api/admin/bootstrap", { credentials: "include" });
    if (bootRes.status === 401) {
      setAuthenticated(false);
      setAuthChecked(true);
      return;
    }
    if (bootRes.ok) {
      const json = (await bootRes.json()) as AdminBootstrapData;
      setData(json);
    }
    setAuthChecked(true);
  }, []);

  useEffect(() => {
    loadBootstrap();
    const onRefresh = () => {
      loadBootstrap();
    };
    window.addEventListener("happiee:router-refresh", onRefresh);
    return () => window.removeEventListener("happiee:router-refresh", onRefresh);
  }, [loadBootstrap]);

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-parchment-light text-cocoa-900 font-serif">
        Verifying admin session...
      </div>
    );
  }

  if (!authenticated) {
    const redirectParam = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/admin/login?redirect=${redirectParam}`} replace />;
  }

  if (!data) {
    return (
      <AdminDashboardShell>
        <div className="py-20 text-center text-cocoa-800 font-serif">
          Loading management data...
        </div>
      </AdminDashboardShell>
    );
  }

  return (
    <AdminDashboardShell>
      <SeoHead
        title="Admin Dashboard | Happiee-Cakez"
        description="Happiee-Cakez management portal."
        path={location.pathname}
        noindex
      />
      <Outlet context={{ data, reload: loadBootstrap } satisfies AdminOutletContext} />
    </AdminDashboardShell>
  );
};

export const AdminDashboardRoute: React.FC = () => {
  const { data } = useOutletContext<AdminOutletContext>();
  const [analytics, setAnalytics] = useState<DashboardAnalyticsData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/analytics?preset=last_30_days", { credentials: "include" })
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load analytics");
        return r.json();
      })
      .then((json) => {
        if (json) setAnalytics(json as DashboardAnalyticsData);
      })
      .catch(() => {
        setError("Unable to load analytics right now.");
      });
  }, []);

  if (error) {
    return <div className="py-12 text-center text-sm text-rose-700">{error}</div>;
  }

  if (!analytics) {
    return <div className="py-12 text-center text-sm text-cocoa-700">Loading analytics...</div>;
  }

  return <DashboardClient initialData={analytics} brandName={data.settings.brandName} />;
};

export const AdminProductsRoute: React.FC = () => {
  const { data } = useOutletContext<AdminOutletContext>();
  return <ProductListClient initialProducts={data.products} categories={data.categories} />;
};

export const AdminNewProductRoute: React.FC = () => {
  const { data } = useOutletContext<AdminOutletContext>();
  return <ProductForm categories={data.categories} mode="create" />;
};

export const AdminEditProductRoute: React.FC = () => {
  const { id = "" } = useParams<{ id: string }>();
  const { data } = useOutletContext<AdminOutletContext>();
  const product = data.products.find((p) => p.id === id);
  if (!product) {
    return <div className="py-12 text-center text-sm text-cocoa-800">Product not found.</div>;
  }
  return <ProductForm initialProduct={product} categories={data.categories} mode="edit" />;
};

export const AdminCategoriesRoute: React.FC = () => {
  const { data } = useOutletContext<AdminOutletContext>();
  return <CategoryManagerClient initialCategories={data.categories} products={data.products} />;
};

export const AdminOffersRoute: React.FC = () => {
  const { data } = useOutletContext<AdminOutletContext>();
  return <OfferListClient initialOffers={data.offers} products={data.products} />;
};

export const AdminNewOfferRoute: React.FC = () => {
  const { data } = useOutletContext<AdminOutletContext>();
  return <OfferForm products={data.products} mode="create" />;
};

export const AdminEditOfferRoute: React.FC = () => {
  const { id = "" } = useParams<{ id: string }>();
  const { data } = useOutletContext<AdminOutletContext>();
  const offer = data.offers.find((o) => o.id === id);
  if (!offer) {
    return <div className="py-12 text-center text-sm text-cocoa-800">Offer not found.</div>;
  }
  return <OfferForm initialOffer={offer} products={data.products} mode="edit" />;
};

export const AdminEnquiriesRoute: React.FC = () => {
  const { data } = useOutletContext<AdminOutletContext>();
  return <EnquiryListClient initialEnquiries={data.enquiries} />;
};

export const AdminEnquiryDetailRoute: React.FC = () => {
  const { id = "" } = useParams<{ id: string }>();
  const { data } = useOutletContext<AdminOutletContext>();
  const enquiry = data.enquiries.find((e) => e.id === id);
  if (!enquiry) {
    return <div className="py-12 text-center text-sm text-cocoa-800">Enquiry not found.</div>;
  }
  return <EnquiryDetailClient enquiry={enquiry} />;
};

export const AdminHomepageRoute: React.FC = () => {
  const { data } = useOutletContext<AdminOutletContext>();
  return <HomepageCMSClient initialData={data.homepage} />;
};

export const AdminCustomizationRoute: React.FC = () => {
  const { data } = useOutletContext<AdminOutletContext>();
  return (
    <CustomizationCmsClient
      initialStyles={data.customization.styles}
      initialFlavours={data.customization.flavours}
      initialToppings={data.customization.toppings}
      initialOccasions={data.customization.occasions}
    />
  );
};

export const AdminMediaRoute: React.FC = () => {
  return <MediaLibraryClient />;
};

export const AdminSeoRoute: React.FC = () => {
  const { data } = useOutletContext<AdminOutletContext>();
  return <SEOManagementClient initialSettings={data.settings} />;
};

export const AdminSettingsRoute: React.FC = () => {
  const { data } = useOutletContext<AdminOutletContext>();
  return <SettingsClient initialSettings={data.settings} />;
};
