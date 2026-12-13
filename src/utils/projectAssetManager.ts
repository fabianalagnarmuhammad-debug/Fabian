export interface StoredProjectAsset {
  id: string;
  url: string;
  fileName: string;
  mimeType: string;
  width: number;
  height: number;
  sizeKb: number;
  createdAt: number;
}

export const MAX_ASSET_DATA_URL_CHARS = 120_000;

const ASSET_INDEX_STORAGE_KEY = 'fabian-portfolio-project-assets-meta';
const assetRegistry = new Map<string, StoredProjectAsset>();

function persistAssetIndex(asset: StoredProjectAsset) {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(ASSET_INDEX_STORAGE_KEY);
    const parsed: Omit<StoredProjectAsset, 'url'>[] = raw ? JSON.parse(raw) : [];
    const next = [
      {
        id: asset.id,
        fileName: asset.fileName,
        mimeType: asset.mimeType,
        width: asset.width,
        height: asset.height,
        sizeKb: asset.sizeKb,
        createdAt: asset.createdAt,
      },
      ...parsed.filter((item) => item.id !== asset.id),
    ].slice(0, 40);
    window.localStorage.setItem(ASSET_INDEX_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore localStorage quota or private-mode errors
  }
}

export function createLocalPreviewUrl(file: File): string {
  return URL.createObjectURL(file);
}

export function revokeLocalPreviewUrl(url: string | null | undefined) {
  if (url && url.startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
}

/**
 * Processes an uploaded image file, compresses it within Firestore-safe bounds,
 * registers it in the app's client-side asset manager, and returns its URL
 * for assignment to Project.imageUrl or Project.evidencePhotos.
 */
export async function processAndStoreProjectAsset(file: File): Promise<StoredProjectAsset> {
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith('.heic') || lowerName.endsWith('.heif') || file.type === 'image/heic' || file.type === 'image/heif') {
    throw new Error('Format HEIC/HEIF tidak didukung langsung oleh browser. Ubah gambar ke JPG, PNG, atau WebP terlebih dahulu.');
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('File harus berupa gambar (JPG, PNG, atau WebP).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error('Gagal membaca file gambar. Pastikan formatnya JPG, PNG, atau WebP yang valid.'));
      el.src = objectUrl;
    });

    const renderCompressed = (
      maxDim: number,
      quality: number
    ): { dataUrl: string; width: number; height: number } => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height, 1));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Browser tidak mendukung pemrosesan gambar.');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      return {
        dataUrl: canvas.toDataURL('image/jpeg', quality),
        width,
        height,
      };
    };

    let output = renderCompressed(900, 0.72);
    if (output.dataUrl.length > MAX_ASSET_DATA_URL_CHARS) {
      output = renderCompressed(720, 0.58);
    }
    if (output.dataUrl.length > MAX_ASSET_DATA_URL_CHARS) {
      output = renderCompressed(560, 0.48);
    }
    if (output.dataUrl.length > MAX_ASSET_DATA_URL_CHARS) {
      throw new Error('Ukuran gambar terlalu besar. Gunakan gambar lebih kecil atau tautan URL.');
    }

    const asset: StoredProjectAsset = {
      id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      url: output.dataUrl,
      fileName: file.name,
      mimeType: 'image/jpeg',
      width: output.width,
      height: output.height,
      sizeKb: Math.max(1, Math.round((output.dataUrl.length * 3) / 4 / 1024)),
      createdAt: Date.now(),
    };

    assetRegistry.set(asset.id, asset);
    persistAssetIndex(asset);
    return asset;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function getStoredProjectAssets(): StoredProjectAsset[] {
  return Array.from(assetRegistry.values()).sort((a, b) => b.createdAt - a.createdAt);
}
