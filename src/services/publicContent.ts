import {
  DEFAULT_FAQS,
  DEFAULT_PORTFOLIO,
  DEFAULT_PRICING_PACKAGES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from '@/src/data/defaults';
import type {
  FaqItem,
  PortfolioProject,
  PricingPackage,
  ServiceItem,
  SiteSettings,
  Testimonial,
} from '@/src/types';

export interface PublicSiteData {
  settings: SiteSettings;
  services: ServiceItem[];
  portfolio: PortfolioProject[];
  pricing: PricingPackage[];
  faqs: FaqItem[];
  testimonials: Testimonial[];
  source: 'database' | 'default';
}

interface ServerPublicPayload {
  settings: SiteSettings | null;
  services: ServiceItem[];
  portfolio_projects: PortfolioProject[];
  pricing_packages: PricingPackage[];
  faqs: FaqItem[];
  testimonials: Testimonial[];
}

export async function fetchPublicSiteData(): Promise<PublicSiteData> {
  try {
    const res = await fetch('/api/public/site-data', { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = (await res.json()) as ServerPublicPayload;
    const hasDbData =
      Boolean(data.settings) ||
      data.services.length > 0 ||
      data.portfolio_projects.length > 0 ||
      data.pricing_packages.length > 0 ||
      data.faqs.length > 0 ||
      data.testimonials.length > 0;

    return {
      settings: data.settings || DEFAULT_SITE_SETTINGS,
      services: data.services.length > 0 ? data.services : DEFAULT_SERVICES,
      portfolio: data.portfolio_projects.length > 0 ? data.portfolio_projects : DEFAULT_PORTFOLIO,
      pricing: data.pricing_packages.length > 0 ? data.pricing_packages : DEFAULT_PRICING_PACKAGES,
      faqs: data.faqs.length > 0 ? data.faqs : DEFAULT_FAQS,
      testimonials: data.testimonials.length > 0 ? data.testimonials : DEFAULT_TESTIMONIALS,
      source: hasDbData ? 'database' : 'default',
    };
  } catch {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      services: DEFAULT_SERVICES,
      portfolio: DEFAULT_PORTFOLIO,
      pricing: DEFAULT_PRICING_PACKAGES,
      faqs: DEFAULT_FAQS,
      testimonials: DEFAULT_TESTIMONIALS,
      source: 'default',
    };
  }
}
