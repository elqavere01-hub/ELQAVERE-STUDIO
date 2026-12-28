export const ALLOWED_UPLOAD_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidWhatsApp(phone: string): boolean {
  const digits = phone.replace(/[^\d+]/g, '');
  const numericOnly = digits.replace(/\D/g, '');
  return numericOnly.length >= 9 && numericOnly.length <= 16;
}

export function normalizeWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function isValidOptionalHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(candidate);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export function normalizeExternalUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function validateUploadFile(file: File, imagesOnly = false): string | null {
  const allowed = imagesOnly ? ALLOWED_IMAGE_TYPES : ALLOWED_UPLOAD_TYPES;
  if (!allowed.includes(file.type)) {
    return imagesOnly
      ? 'Only JPG, PNG, or WebP images are permitted.'
      : 'Only JPG, PNG, WebP, or PDF files are permitted.';
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return 'File size must be 5 MB or smaller.';
  }
  return null;
}
