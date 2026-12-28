import { apiRequest } from '@/src/services/api';
import { validateUploadFile } from '@/src/utils/validation';

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadPublicImage(
  file: File,
): Promise<{ url: string | null; error: string | null }> {
  const validationError = validateUploadFile(file, true);
  if (validationError) {
    return { url: null, error: validationError };
  }

  try {
    const dataUrl = await fileToDataUrl(file);
    const res = await apiRequest<{ url: string }>('/api/admin/upload', {
      method: 'POST',
      body: { dataUrl, fileName: file.name },
    });
    return { url: res.url, error: null };
  } catch (err) {
    return {
      url: null,
      error: err instanceof Error ? err.message : 'Gagal mengunggah gambar.',
    };
  }
}
