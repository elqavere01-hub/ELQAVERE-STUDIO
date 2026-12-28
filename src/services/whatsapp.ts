import type { OrderFormData } from '@/src/types';

export const DEFAULT_ADMIN_WHATSAPP = '6282133921190';
export const DEFAULT_ADMIN_WHATSAPP_DISPLAY = '082133921190';

export function buildProjectWhatsAppMessage(
  requestCode: string,
  form: Pick<
    OrderFormData,
    | 'fullName'
    | 'businessName'
    | 'whatsappNumber'
    | 'email'
    | 'location'
    | 'websiteType'
    | 'objectives'
    | 'requiredFeatures'
    | 'budgetRange'
    | 'targetCompletion'
    | 'referenceUrl'
    | 'description'
  >,
): string {
  const objectivesText = form.objectives.length > 0 ? form.objectives.join(', ') : '-';
  const featuresText = form.requiredFeatures.length > 0 ? form.requiredFeatures.join(', ') : '-';
  const referenceText = form.referenceUrl?.trim() ? form.referenceUrl.trim() : '-';
  const targetText = form.targetCompletion?.trim() ? form.targetCompletion.trim() : '-';
  const descriptionText = form.description?.trim() ? form.description.trim() : '-';

  return [
    'Halo Admin ELQAVERE Digital Studio,',
    '',
    'Saya ingin berkonsultasi mengenai pembuatan website.',
    '',
    'PROJECT REQUEST INFORMATION',
    '',
    `ID Request: ${requestCode}`,
    '',
    'CLIENT INFORMATION',
    `Nama: ${form.fullName.trim()}`,
    `Bisnis: ${form.businessName.trim()}`,
    `WhatsApp: ${form.whatsappNumber.trim()}`,
    `Email: ${form.email.trim()}`,
    `Lokasi: ${form.location.trim()}`,
    '',
    'PROJECT REQUIREMENTS',
    `Jenis Website: ${form.websiteType}`,
    `Tujuan: ${objectivesText}`,
    `Fitur: ${featuresText}`,
    `Budget: ${form.budgetRange}`,
    `Target Pengerjaan: ${targetText}`,
    '',
    'REFERENCE',
    referenceText,
    '',
    'PROJECT DESCRIPTION',
    descriptionText,
    '',
    'Mohon informasi lebih lanjut mengenai konsultasi, estimasi biaya, dan proses pengerjaan.',
    '',
    'Terima kasih.',
  ].join('\n');
}

export function buildWhatsAppUrl(message: string, phoneNumber?: string | null): string {
  const cleaned = (phoneNumber || DEFAULT_ADMIN_WHATSAPP).replace(/\D/g, '');
  const normalized = cleaned.startsWith('0') ? `62${cleaned.slice(1)}` : cleaned || DEFAULT_ADMIN_WHATSAPP;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildDirectConsultationUrl(topic?: string, phoneNumber?: string | null): string {
  const base = topic
    ? `Halo Admin ELQAVERE Digital Studio,\n\nSaya ingin berkonsultasi mengenai: ${topic}.\n\nMohon informasi lebih lanjut.\n\nTerima kasih.`
    : 'Halo Admin ELQAVERE Digital Studio,\n\nSaya ingin berkonsultasi mengenai pembuatan website untuk bisnis saya.\n\nTerima kasih.';
  return buildWhatsAppUrl(base, phoneNumber);
}
