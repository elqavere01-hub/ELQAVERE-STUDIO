import webLandingImg from '@/src/assets/images/web_mockup_landing_1798451586124.jpg';
import webCompanyImg from '@/src/assets/images/web_mockup_company_1798451590136.jpg';
import webEcommerceImg from '@/src/assets/images/web_mockup_ecommerce_1798451590687.jpg';
import webHospitalityImg from '@/src/assets/images/web_mockup_hospitality_1798451589869.jpg';
import webBookingImg from '@/src/assets/images/web_mockup_booking_1798451588367.jpg';
import webDashboardImg from '@/src/assets/images/web_mockup_dashboard_1798451591927.jpg';
import webHeroShowcaseImg from '@/src/assets/images/web_mockup_hero_showcase_1798451816917.jpg';
import webRoasteryImg from '@/src/assets/images/web_mockup_roastery_1798451816447.jpg';
import webSkincareImg from '@/src/assets/images/web_mockup_skincare_1798451817874.jpg';
import webBistroImg from '@/src/assets/images/web_mockup_bistro_1798451819001.jpg';
import webAdvisoryImg from '@/src/assets/images/web_mockup_advisory_1798451816321.jpg';
import webLinenImg from '@/src/assets/images/web_mockup_linen_1798451817934.jpg';

export const MEDIA_ASSETS = {
  // Legacy keys mapped to web mockup photography so any existing DB record stays consistent
  heroStudio: webHeroShowcaseImg,
  dining: webHospitalityImg,
  coffee: webRoasteryImg,
  beauty: webSkincareImg,
  commerce: webLinenImg,
  workspace: webAdvisoryImg,
  // Dedicated website mockup photography
  webLanding: webLandingImg,
  webCompany: webCompanyImg,
  webEcommerce: webEcommerceImg,
  webHospitality: webHospitalityImg,
  webBooking: webBookingImg,
  webDashboard: webDashboardImg,
  webHeroShowcase: webHeroShowcaseImg,
  webRoastery: webRoasteryImg,
  webSkincare: webSkincareImg,
  webBistro: webBistroImg,
  webAdvisory: webAdvisoryImg,
  webLinen: webLinenImg,
} as const;

export type MediaAssetKey = keyof typeof MEDIA_ASSETS;

export function resolveMediaUrl(
  imageUrl?: string | null,
  imageKey?: string | null,
  fallback: MediaAssetKey = 'webCompany',
): string {
  if (imageUrl && isSafeUrl(imageUrl)) {
    return imageUrl;
  }
  if (imageKey && imageKey in MEDIA_ASSETS) {
    return MEDIA_ASSETS[imageKey as MediaAssetKey];
  }
  return MEDIA_ASSETS[fallback];
}

export function isSafeUrl(value?: string | null): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
