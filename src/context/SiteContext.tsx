import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  DEFAULT_FAQS,
  DEFAULT_PORTFOLIO,
  DEFAULT_PRICING_PACKAGES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from '@/src/data/defaults';
import { fetchPublicSiteData } from '@/src/services/publicContent';
import type {
  FaqItem,
  PortfolioProject,
  PricingPackage,
  ServiceItem,
  SiteSettings,
  Testimonial,
} from '@/src/types';

interface SiteContextValue {
  settings: SiteSettings;
  services: ServiceItem[];
  portfolio: PortfolioProject[];
  pricing: PricingPackage[];
  faqs: FaqItem[];
  testimonials: Testimonial[];
  dataSource: 'database' | 'default';
  loading: boolean;
  refresh: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue>({
  settings: DEFAULT_SITE_SETTINGS,
  services: DEFAULT_SERVICES,
  portfolio: DEFAULT_PORTFOLIO,
  pricing: DEFAULT_PRICING_PACKAGES,
  faqs: DEFAULT_FAQS,
  testimonials: DEFAULT_TESTIMONIALS,
  dataSource: 'default',
  loading: false,
  refresh: async () => {},
});

export function SiteProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [portfolio, setPortfolio] = useState<PortfolioProject[]>(DEFAULT_PORTFOLIO);
  const [pricing, setPricing] = useState<PricingPackage[]>(DEFAULT_PRICING_PACKAGES);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(DEFAULT_TESTIMONIALS);
  const [dataSource, setDataSource] = useState<'database' | 'default'>('default');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await fetchPublicSiteData();
    setSettings(data.settings);
    setServices(data.services);
    setPortfolio(data.portfolio);
    setPricing(data.pricing);
    setFaqs(data.faqs);
    setTestimonials(data.testimonials);
    setDataSource(data.source);

    if (data.settings.seo_title) {
      document.title = data.settings.seo_title;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && data.settings.seo_description) {
      metaDesc.setAttribute('content', data.settings.seo_description);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <SiteContext.Provider
      value={{
        settings,
        services,
        portfolio,
        pricing,
        faqs,
        testimonials,
        dataSource,
        loading,
        refresh: load,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
