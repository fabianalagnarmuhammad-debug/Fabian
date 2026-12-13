import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const OWNER_EMAILS = new Set([
  'fabianalagnarmuhammad@gmail.com',
  'alagnarfabian@gmail.com',
]);

interface FirebaseConfigFile {
  apiKey?: string;
}

function loadFirebaseApiKey(): string {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const raw = fs.readFileSync(configPath, 'utf-8');
    const parsed = JSON.parse(raw) as FirebaseConfigFile;
    return typeof parsed.apiKey === 'string' ? parsed.apiKey : '';
  } catch {
    return '';
  }
}

const FIREBASE_WEB_API_KEY = loadFirebaseApiKey();

async function verifyOwnerBearerToken(authHeader: string | undefined): Promise<boolean> {
  if (!authHeader || !authHeader.startsWith('Bearer ') || !FIREBASE_WEB_API_KEY) {
    return false;
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 8192) {
    return false;
  }
  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!lookupRes.ok) return false;
    const data = (await lookupRes.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.email || user.emailVerified !== true) return false;
    return OWNER_EMAILS.has(user.email.toLowerCase());
  } catch {
    return false;
  }
}

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

function resolveImagePart(
  imageDataUrl: unknown,
  localAssetPath: unknown
): { mimeType: string; data: string } | { error: string } {
  if (typeof imageDataUrl === 'string' && imageDataUrl.trim().length > 0) {
    const trimmed = imageDataUrl.trim();
    if (trimmed.length > 2_500_000) {
      return { error: 'Ukuran gambar terlalu besar untuk dianalisis.' };
    }
    const match = trimmed.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      return { error: 'Format gambar tidak didukung. Gunakan JPG, PNG, atau WebP.' };
    }
    const mime = match[1] === 'jpg' ? 'image/jpeg' : `image/${match[1]}`;
    return { mimeType: mime, data: match[2] };
  }

  if (typeof localAssetPath === 'string' && localAssetPath.trim().length > 0) {
    const cleaned = localAssetPath.trim().split('?')[0];
    if (!cleaned.startsWith('/assets/')) {
      return {
        error:
          'Analisis otomatis hanya mendukung foto yang diunggah atau aset lokal (/assets/...).',
      };
    }
    const assetsBaseDir = path.resolve(process.cwd(), 'public', 'assets');
    const relativeSubpath = cleaned.slice('/assets/'.length);
    const resolvedPath = path.resolve(assetsBaseDir, relativeSubpath);
    if (!resolvedPath.startsWith(assetsBaseDir + path.sep)) {
      return { error: 'Path aset gambar tidak valid.' };
    }
    const ext = path.extname(resolvedPath).toLowerCase();
    const mimeType = MIME_BY_EXT[ext];
    if (!mimeType) {
      return { error: 'Format file aset tidak didukung. Gunakan JPG, PNG, atau WebP.' };
    }
    if (!fs.existsSync(resolvedPath)) {
      return { error: 'File gambar lokal tidak ditemukan.' };
    }
    const stat = fs.statSync(resolvedPath);
    if (!stat.isFile() || stat.size > 8 * 1024 * 1024) {
      return { error: 'Ukuran file gambar lokal melebihi batas analisis (8 MB).' };
    }
    const bytes = fs.readFileSync(resolvedPath);
    return { mimeType, data: bytes.toString('base64') };
  }

  return { error: 'Unggah atau pilih gambar terlebih dahulu sebelum memakai pengisian otomatis AI.' };
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.post('/api/ai/describe-image', async (req: Request, res: Response) => {
    try {
      const isOwner = await verifyOwnerBearerToken(req.headers.authorization);
      if (!isOwner) {
        res.status(403).json({
          error: 'Akses ditolak. Hanya pemilik portofolio yang terverifikasi dapat menggunakan fitur AI.',
        });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(500).json({
          error:
            'Kunci API Gemini belum tersedia di server. Periksa pengaturan di panel Settings > Secrets.',
        });
        return;
      }

      const body = (req.body ?? {}) as Record<string, unknown>;
      const locale = body.locale === 'en' ? 'en' : 'id';
      const targetType =
        body.targetType === 'project-cover' ||
        body.targetType === 'project-photo' ||
        body.targetType === 'course-photo'
          ? body.targetType
          : 'course-photo';
      const contextTitle =
        typeof body.contextTitle === 'string' ? body.contextTitle.trim().slice(0, 200) : '';

      const imageResult = resolveImagePart(body.imageDataUrl, body.localAssetPath);
      if ('error' in imageResult) {
        res.status(400).json({ error: imageResult.error });
        return;
      }

      const langInstruction =
        locale === 'en'
          ? 'Write strictly in natural, professional English.'
          : 'Tulis seluruh hasil dalam Bahasa Indonesia yang rapi, teknis, dan profesional.';

      const scopeHint =
        targetType === 'project-cover'
          ? locale === 'en'
            ? 'Generate a concise portfolio project title (5–10 words) and a clear 1–2 sentence project description based on the visual evidence in the image.'
            : 'Buat judul proyek portofolio yang ringkas (5–10 kata) dan deskripsi proyek 1–2 kalimat yang jelas berdasarkan isi visual gambar.'
          : targetType === 'project-photo'
            ? locale === 'en'
              ? 'Generate a concise photo caption/title (5–12 words) and a brief 1-sentence description for this project documentation photo.'
              : 'Buat judul/keterangan foto dokumentasi proyek yang ringkas (5–12 kata) dan deskripsi singkat 1 kalimat berdasarkan isi gambar.'
            : locale === 'en'
              ? 'Generate a concise lab/coursework documentation image title (5–12 words) and a brief 1-sentence description based strictly on what is shown in the image.'
              : 'Buat judul gambar dokumentasi praktikum/mata kuliah yang ringkas (5–12 kata) dan deskripsi singkat 1 kalimat berdasarkan isi visual gambar.';

      const contextLine = contextTitle
        ? locale === 'en'
          ? `Course/Project context: "${contextTitle}".`
          : `Konteks mata kuliah/proyek: "${contextTitle}".`
        : '';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: imageResult.mimeType,
                data: imageResult.data,
              },
            },
            {
              text: `${scopeHint} ${contextLine} Describe only what is actually visible (such as lab instruments, fieldwork, data tables, maps, diagrams, slides, or group activities). Do not invent numbers, dates, or locations that are not visible.`,
            },
          ],
        },
        config: {
          systemInstruction: `You assist an Environmental Engineering & Management (IPB University) graduate in titling and describing portfolio documentation photos. ${langInstruction} Keep outputs concise, factual, and ready to publish on a professional portfolio without markdown formatting or quotation marks.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Concise, clear title or photo caption (max 120 characters).',
              },
              description: {
                type: Type.STRING,
                description: 'Short, factual 1-2 sentence description (max 320 characters).',
              },
            },
            required: ['title', 'description'],
          },
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText) as { title?: string; description?: string };
      const title = typeof parsed.title === 'string' ? parsed.title.trim().slice(0, 140) : '';
      const description =
        typeof parsed.description === 'string' ? parsed.description.trim().slice(0, 360) : '';

      if (!title && !description) {
        res.status(502).json({ error: 'AI tidak mengembalikan hasil. Silakan coba lagi.' });
        return;
      }

      res.json({ title, description });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('AI describe-image error:', msg);
      if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'Kuota permintaan AI sedang penuh. Tunggu sebentar lalu coba lagi.',
        });
        return;
      }
      if (msg.includes('403') || msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
        res.status(403).json({
          error: 'Kunci API Gemini tidak valid. Periksa pengaturan di Settings > Secrets.',
        });
        return;
      }
      res.status(500).json({ error: 'Gagal menghasilkan judul/deskripsi otomatis dari AI.' });
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
