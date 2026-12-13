import { auth } from '../firebase';
import type { Language } from '../data/localizedContent';

export type AiDescribeTarget = 'project-cover' | 'project-photo' | 'course-photo';

export interface AiImageSuggestion {
  title: string;
  description: string;
}

/**
 * Sends an uploaded image (data URL) or local /assets/... path to the server-side
 * Gemini endpoint to auto-generate a concise title and description.
 */
export async function generateAiImageMetadata(params: {
  imageSrc: string;
  locale: Language;
  targetType: AiDescribeTarget;
  contextTitle?: string;
}): Promise<AiImageSuggestion> {
  const { imageSrc, locale, targetType, contextTitle } = params;
  const trimmed = imageSrc.trim();
  if (!trimmed) {
    throw new Error('Unggah atau masukkan gambar terlebih dahulu sebelum mengisi otomatis dengan AI.');
  }

  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Sesi pemilik tidak aktif. Silakan masuk kembali.');
  }
  const idToken = await currentUser.getIdToken();

  const payload: Record<string, string> = {
    locale,
    targetType,
  };
  if (contextTitle?.trim()) {
    payload.contextTitle = contextTitle.trim();
  }

  if (trimmed.startsWith('data:image/')) {
    payload.imageDataUrl = trimmed;
  } else if (trimmed.startsWith('/assets/')) {
    payload.localAssetPath = trimmed;
  } else {
    throw new Error(
      'Pengisian otomatis AI mendukung foto yang diunggah langsung dari perangkat atau aset lokal (/assets/...).'
    );
  }

  const response = await fetch('/api/ai/describe-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as {
    title?: string;
    description?: string;
    error?: string;
  };

  if (!response.ok) {
    throw new Error(data.error || 'Gagal mendapatkan saran otomatis dari AI.');
  }

  return {
    title: data.title ?? '',
    description: data.description ?? '',
  };
}
