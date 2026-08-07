import { NextRequest, NextResponse } from 'next/server';

// ──────────────────────────────────────────────────────────────
//  Cache Store (in-memory, Edge-compatible)
// ──────────────────────────────────────────────────────────────
interface CacheEntry {
  data: unknown;
  fetchedAt: number;
  ttlMs: number;
}

const cache = new Map<string, CacheEntry>();

function getCached(key: string): unknown | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.fetchedAt > entry.ttlMs) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key: string, data: unknown, ttlMs: number): void {
  cache.set(key, { data, fetchedAt: Date.now(), ttlMs });
}

// ──────────────────────────────────────────────────────────────
//  Types
// ──────────────────────────────────────────────────────────────
type AssetProvider = 'canva' | 'adobe' | 'unsplash' | 'mock';
type AssetCategory = 'templates' | 'backgrounds' | 'fonts' | 'vectors' | 'photos';

interface AssetItem {
  id: string;
  name: string;
  provider: AssetProvider;
  category: AssetCategory;
  thumbnailUrl: string;
  previewUrl?: string;
  tags: string[];
  license: 'free' | 'pro' | 'enterprise';
  format: string[];
}

// ── Category → Unsplash keyword map ──
const CATEGORY_KEYWORDS: Record<AssetCategory, string> = {
  templates: 'education certificate design',
  backgrounds: 'abstract gradient texture wallpaper',
  fonts: 'typography lettering design',
  vectors: 'geometric pattern minimal design',
  photos: 'education classroom technology modern',
};

// ──────────────────────────────────────────────────────────────
//  Mock Assets (fallback when no API keys configured)
// ──────────────────────────────────────────────────────────────
function generateMockAssets(category: AssetCategory, limit: number): AssetItem[] {
  const templates: AssetItem[] = [
    {
      id: 'mock-cert-001',
      name: 'Academic Achievement Certificate',
      provider: 'mock',
      category: 'templates',
      thumbnailUrl: 'https://picsum.photos/seed/cert001/400/300',
      tags: ['certificate', 'academic', 'formal', 'gold'],
      license: 'free',
      format: ['png', 'pdf'],
    },
    {
      id: 'mock-cert-002',
      name: 'Professional Completion Badge',
      provider: 'mock',
      category: 'templates',
      thumbnailUrl: 'https://picsum.photos/seed/cert002/400/300',
      tags: ['badge', 'completion', 'professional', 'modern'],
      license: 'free',
      format: ['png', 'svg'],
    },
    {
      id: 'mock-cert-003',
      name: 'Bootcamp Graduate Credential',
      provider: 'mock',
      category: 'templates',
      thumbnailUrl: 'https://picsum.photos/seed/cert003/400/300',
      tags: ['bootcamp', 'graduate', 'tech', 'dark'],
      license: 'pro',
      format: ['png', 'pdf'],
    },
    {
      id: 'mock-bg-001',
      name: 'Deep Space Gradient',
      provider: 'mock',
      category: 'backgrounds',
      thumbnailUrl: 'https://picsum.photos/seed/bg001/400/300',
      tags: ['dark', 'gradient', 'space', 'premium'],
      license: 'free',
      format: ['jpg', 'png'],
    },
    {
      id: 'mock-bg-002',
      name: 'Aurora Borealis Abstract',
      provider: 'mock',
      category: 'backgrounds',
      thumbnailUrl: 'https://picsum.photos/seed/bg002/400/300',
      tags: ['abstract', 'colorful', 'aurora', 'premium'],
      license: 'free',
      format: ['jpg', 'png'],
    },
    {
      id: 'mock-vec-001',
      name: 'Geometric Frame Border',
      provider: 'mock',
      category: 'vectors',
      thumbnailUrl: 'https://picsum.photos/seed/vec001/400/300',
      tags: ['frame', 'border', 'geometric', 'gold'],
      license: 'free',
      format: ['svg'],
    },
    {
      id: 'mock-vec-002',
      name: 'Academic Seal Emblem',
      provider: 'mock',
      category: 'vectors',
      thumbnailUrl: 'https://picsum.photos/seed/vec002/400/300',
      tags: ['seal', 'emblem', 'academic', 'official'],
      license: 'pro',
      format: ['svg', 'png'],
    },
  ];

  return templates
    .filter((a) => category === 'templates' ? true : a.category === category)
    .slice(0, limit);
}

// ──────────────────────────────────────────────────────────────
//  Canva Connect API
// ──────────────────────────────────────────────────────────────
async function fetchCanvaAssets(category: AssetCategory, limit: number): Promise<AssetItem[]> {
  const apiKey = process.env.CANVA_API_KEY;
  if (!apiKey) return generateMockAssets(category, limit);

  try {
    const res = await fetch(
      `https://api.canva.com/rest/v1/assets?category=${category}&limit=${limit}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );
    if (!res.ok) throw new Error(`Canva API error: ${res.status}`);
    const data = await res.json();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data.items ?? []).map((item: any) => ({
      id: `canva-${item.id}`,
      name: item.name,
      provider: 'canva' as const,
      category,
      thumbnailUrl: item.thumbnail?.url ?? '',
      tags: item.tags ?? [],
      license: item.license ?? 'free',
      format: ['png'],
    }));
  } catch {
    return generateMockAssets(category, limit);
  }
}

// ──────────────────────────────────────────────────────────────
//  Unsplash Photos API
// ──────────────────────────────────────────────────────────────
async function fetchUnsplashAssets(
  category: AssetCategory,
  limit: number,
  query?: string
): Promise<AssetItem[]> {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY;
  if (!accessKey) return generateMockAssets(category, limit);

  const searchQuery = query || CATEGORY_KEYWORDS[category] || 'abstract design';

  try {
    const url = new URL('https://api.unsplash.com/search/photos');
    url.searchParams.set('query', searchQuery);
    url.searchParams.set('per_page', String(Math.min(limit, 30)));
    url.searchParams.set('orientation', 'landscape');
    url.searchParams.set('content_filter', 'high');

    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Client-ID ${accessKey}`,
        'Accept-Version': 'v1',
      },
    });

    if (!res.ok) throw new Error(`Unsplash API error: ${res.status}`);
    const data = await res.json();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data.results ?? []).map((photo: any) => ({
      id: `unsplash-${photo.id}`,
      name:
        photo.alt_description ||
        photo.description ||
        `Photo by ${photo.user?.name ?? 'Unsplash'}`,
      provider: 'unsplash' as const,
      category,
      // small = ~400px wide, good for thumbnails
      thumbnailUrl: photo.urls?.small ?? photo.urls?.thumb ?? '',
      // regular = ~1080px wide, good for preview/use
      previewUrl: photo.urls?.regular ?? photo.urls?.full ?? '',
      tags: (photo.tags ?? [])
        .map((t: { title: string }) => t.title)
        .filter(Boolean),
      license: 'free' as const,
      format: ['jpg', 'png'],
    }));
  } catch (err) {
    console.error('[Unsplash] Fetch error:', err);
    return generateMockAssets(category, limit);
  }
}

// ──────────────────────────────────────────────────────────────
//  Adobe Express / Stock API
// ──────────────────────────────────────────────────────────────
async function fetchAdobeAssets(category: AssetCategory, limit: number): Promise<AssetItem[]> {
  const clientId = process.env.ADOBE_CLIENT_ID;
  const accessToken = process.env.ADOBE_ACCESS_TOKEN;
  if (!clientId || !accessToken) return generateMockAssets(category, limit);

  try {
    const res = await fetch(
      `https://stock.adobe.io/Rest/Media/1/Search/Files?search_parameters[filters][content_type:illustration]=1&search_parameters[limit]=${limit}&search_parameters[words]=${category}`,
      {
        headers: {
          'x-api-key': clientId,
          Authorization: `Bearer ${accessToken}`,
          'x-product': 'EdSphere/1.0',
        },
      }
    );
    if (!res.ok) throw new Error(`Adobe API error: ${res.status}`);
    const data = await res.json();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data.files ?? []).slice(0, limit).map((file: any) => ({
      id: `adobe-${file.id}`,
      name: file.title ?? 'Adobe Asset',
      provider: 'adobe' as const,
      category,
      thumbnailUrl: file.thumbnail_url ?? '',
      previewUrl: file.comp_url,
      tags: (file.keywords ?? []).map((k: { name: string }) => k.name),
      license: 'pro' as const,
      format: ['jpg', 'png'],
    }));
  } catch {
    return generateMockAssets(category, limit);
  }
}

// ──────────────────────────────────────────────────────────────
//  Route Handler — GET
//  Params:
//    provider  = canva | unsplash | adobe | mock | all
//    category  = templates | backgrounds | fonts | vectors | photos
//    limit     = number (max 48)
//    query     = custom search keyword (for unsplash/all)
// ──────────────────────────────────────────────────────────────
export async function GET(req: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const provider = (searchParams.get('provider') ?? 'unsplash') as AssetProvider | 'all';
  const category = (searchParams.get('category') ?? 'backgrounds') as AssetCategory;
  const limit = Math.min(parseInt(searchParams.get('limit') ?? '12', 10), 48);
  const query = searchParams.get('query') ?? undefined;

  const cacheKey = `${provider}:${category}:${limit}:${query ?? ''}`;
  const cached = getCached(cacheKey);
  if (cached) {
    return NextResponse.json({ assets: cached, source: 'cache', provider, category });
  }

  try {
    let assets: AssetItem[];

    switch (provider) {
      case 'canva':
        assets = await fetchCanvaAssets(category, limit);
        break;

      case 'unsplash':
        assets = await fetchUnsplashAssets(category, limit, query);
        break;

      case 'adobe':
        assets = await fetchAdobeAssets(category, limit);
        break;

      case 'all': {
        // Merge Unsplash (real photos) + Canva templates side-by-side
        const half = Math.ceil(limit / 2);
        const [unsplashAssets, canvaAssets] = await Promise.all([
          fetchUnsplashAssets(category, half, query),
          fetchCanvaAssets(category, half),
        ]);
        assets = [...unsplashAssets, ...canvaAssets].slice(0, limit);
        break;
      }

      default:
        assets = generateMockAssets(category, limit);
    }

    // Cache for 10 minutes
    setCached(cacheKey, assets, 10 * 60 * 1000);

    return NextResponse.json({
      assets,
      source: 'live',
      provider,
      category,
      count: assets.length,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[external-assets] Error:', err);
    return NextResponse.json({ error: 'Failed to fetch assets' }, { status: 500 });
  }
}

// ──────────────────────────────────────────────────────────────
//  Route Handler — DELETE (cache invalidation)
// ──────────────────────────────────────────────────────────────
export async function DELETE(): Promise<NextResponse> {
  cache.clear();
  return NextResponse.json({ message: 'Asset cache cleared', timestamp: new Date().toISOString() });
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
