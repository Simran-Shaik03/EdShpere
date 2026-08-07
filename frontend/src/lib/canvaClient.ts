/**
 * EdSphere — Canva Connect API Client
 * Utilities for fetching templates, design assets, and typography
 * from the Canva Connect API ecosystem.
 *
 * Docs: https://www.canva.com/developers/docs/connect/
 */

// ──────────────────────────────────────────────────────────────
//  Types
// ──────────────────────────────────────────────────────────────
export interface CanvaTemplate {
  id: string;
  name: string;
  thumbnailUrl: string;
  editUrl: string;
  category: string;
  tags: string[];
  dimensions: { width: number; height: number; unit: 'px' | 'mm' };
}

export interface CanvaFont {
  id: string;
  name: string;
  variants: string[];
  category: 'serif' | 'sans-serif' | 'monospace' | 'display' | 'handwriting';
}

export interface CanvaColor {
  id: string;
  hex: string;
  name: string;
  palette?: string;
}

export interface CanvaConnectConfig {
  apiKey: string;
  baseUrl?: string;
}

// ──────────────────────────────────────────────────────────────
//  Canva Client Class
// ──────────────────────────────────────────────────────────────
export class CanvaClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(config: CanvaConnectConfig) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl ?? 'https://api.canva.com/rest/v1';
  }

  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Canva API error ${res.status}: ${text}`);
    }

    return res.json() as Promise<T>;
  }

  /**
   * List available design templates by category.
   * @param category Canva template category slug
   * @param limit Max number of templates to return (max 50)
   */
  async listTemplates(category = 'certificate', limit = 12): Promise<CanvaTemplate[]> {
    try {
      const data = await this.request<{ items: CanvaTemplate[] }>(
        `/designs?type=template&category=${encodeURIComponent(category)}&limit=${limit}`
      );
      return data.items ?? [];
    } catch {
      return [];
    }
  }

  /**
   * Fetch a user's brand kit fonts and colors.
   */
  async getBrandKit(): Promise<{ fonts: CanvaFont[]; colors: CanvaColor[] }> {
    try {
      const data = await this.request<{ brand_kit: { fonts: CanvaFont[]; colors: CanvaColor[] } }>(
        '/brand-kits/me'
      );
      return data.brand_kit ?? { fonts: [], colors: [] };
    } catch {
      return { fonts: [], colors: [] };
    }
  }

  /**
   * Create a new design based on a template.
   * @param templateId Source template ID
   * @param title Design title
   */
  async createFromTemplate(templateId: string, title: string): Promise<{ id: string; editUrl: string } | null> {
    try {
      const data = await this.request<{ design: { id: string; urls: { edit_url: string } } }>(
        '/designs',
        {
          method: 'POST',
          body: JSON.stringify({
            asset_id: templateId,
            title,
          }),
        }
      );
      return { id: data.design.id, editUrl: data.design.urls.edit_url };
    } catch {
      return null;
    }
  }

  /**
   * Export a Canva design to PNG/PDF.
   * @param designId Canva design ID
   * @param format Export format
   */
  async exportDesign(
    designId: string,
    format: 'png' | 'pdf' | 'jpg' = 'png'
  ): Promise<{ downloadUrl: string } | null> {
    try {
      // Initiate export job
      const job = await this.request<{ job: { id: string } }>(
        `/designs/${designId}/exports`,
        {
          method: 'POST',
          body: JSON.stringify({ format: { type: format } }),
        }
      );

      // Poll for completion (max 10 seconds)
      for (let i = 0; i < 10; i++) {
        await new Promise((r) => setTimeout(r, 1000));
        const status = await this.request<{
          job: { status: string; urls?: { cdn_url: string }[] };
        }>(`/designs/${designId}/exports/${job.job.id}`);

        if (status.job.status === 'success' && status.job.urls?.[0]) {
          return { downloadUrl: status.job.urls[0].cdn_url };
        }
        if (status.job.status === 'failed') throw new Error('Export job failed');
      }
      return null;
    } catch {
      return null;
    }
  }
}

// ──────────────────────────────────────────────────────────────
//  Server-Side Factory (uses env var)
// ──────────────────────────────────────────────────────────────
export function createCanvaClient(): CanvaClient | null {
  const apiKey = process.env.CANVA_API_KEY;
  if (!apiKey) {
    console.warn('[CanvaClient] CANVA_API_KEY not set — Canva integration disabled');
    return null;
  }
  return new CanvaClient({ apiKey });
}

// ──────────────────────────────────────────────────────────────
//  Layout JSON → Canva Schema Transformer
// ──────────────────────────────────────────────────────────────
export interface EdSphereLayout {
  title: string;
  recipient: string;
  body: string;
  issueDate: string;
  accentColor: string;
  brandId: string;
}

/**
 * Transform an EdSphere layout JSON into a Canva-compatible
 * design data patch payload for text element updates.
 */
export function transformLayoutToCanvaPatch(
  layout: EdSphereLayout
): Record<string, { text: string }> {
  return {
    title_field: { text: layout.title },
    recipient_field: { text: layout.recipient },
    body_field: { text: layout.body },
    date_field: { text: layout.issueDate },
  };
}
