import { normalizeExternalUrl, validateUploadFile } from '@/src/utils/validation';
import type { OrderFormData } from '@/src/types';

export interface SubmitLeadResult {
  savedToDatabase: boolean;
  reason?: 'error';
  message: string;
}

export async function submitProjectLead(
  requestCode: string,
  form: OrderFormData,
): Promise<SubmitLeadResult> {
  if (form.attachmentFile) {
    const fileError = validateUploadFile(form.attachmentFile, false);
    if (fileError) {
      return {
        savedToDatabase: false,
        reason: 'error',
        message: fileError,
      };
    }
  }

  const payload = {
    request_code: requestCode,
    full_name: form.fullName.trim(),
    business_name: form.businessName.trim(),
    whatsapp_number: form.whatsappNumber.trim(),
    email: form.email.trim().toLowerCase(),
    location: form.location.trim(),
    instagram_url: form.instagramUrl.trim() ? normalizeExternalUrl(form.instagramUrl) : null,
    website_type: form.websiteType,
    objectives: form.objectives,
    budget_range: form.budgetRange,
    target_completion: form.targetCompletion.trim() || null,
    required_features: form.requiredFeatures,
    reference_url: form.referenceUrl.trim() ? normalizeExternalUrl(form.referenceUrl) : null,
    description: form.description.trim(),
    attachment_name: form.attachmentFile?.name || null,
    status: 'New Lead',
  };

  try {
    const res = await fetch('/api/public/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errBody = (await res.json().catch(() => null)) as { error?: string } | null;
      return {
        savedToDatabase: false,
        reason: 'error',
        message:
          errBody?.error ||
          'Permintaan belum dapat disimpan ke basis data saat ini. Silakan lanjutkan melalui WhatsApp agar admin tetap menerima rincian lengkap Anda.',
      };
    }

    return {
      savedToDatabase: true,
      message: 'Permintaan proyek Anda telah tercatat di database admin. Membuka WhatsApp untuk melanjutkan konsultasi.',
    };
  } catch {
    return {
      savedToDatabase: false,
      reason: 'error',
      message:
        'Koneksi ke server database terputus sementara. Silakan lanjutkan melalui WhatsApp agar admin tetap menerima rincian lengkap Anda.',
    };
  }
}
