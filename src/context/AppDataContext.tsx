import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { HomepageData } from "@/types/homepage";
import type { Product, Category } from "@/types/product";
import type { Offer } from "@/types/offer";
import type { SiteSettings } from "@/types/settings";

export interface PublicBootstrapData {
  homepage: HomepageData;
  products: Product[];
  categories: Category[];
  activeOffers: Offer[];
  settings: SiteSettings;
}

interface AppDataContextValue {
  data: PublicBootstrapData | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue>({
  data: null,
  loading: true,
  error: null,
  refresh: async () => {},
});

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [data, setData] = useState<PublicBootstrapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await fetch("/api/public/bootstrap");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as PublicBootstrapData;
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load site data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
    const onRefresh = () => {
      fetchBootstrap();
    };
    window.addEventListener("happiee:router-refresh", onRefresh);
    return () => window.removeEventListener("happiee:router-refresh", onRefresh);
  }, [fetchBootstrap]);

  return (
    <AppDataContext.Provider value={{ data, loading, error, refresh: fetchBootstrap }}>
      {children}
    </AppDataContext.Provider>
  );
};

export function useAppData() {
  return useContext(AppDataContext);
}
