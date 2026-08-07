/**
 * EdSphere — Adobe Express Embed & Photoshop API Client
 * Utilities for processing assets via Adobe Cloud Services,
 * including the Adobe Express Embed SDK and Photoshop API pipelines.
 *
 * Docs:
 *   - https://developer.adobe.com/express/embed-sdk/docs/
 *   - https://developer.adobe.com/photoshop/photoshop-api-docs/
 */

// ──────────────────────────────────────────────────────────────
//  Types
// ──────────────────────────────────────────────────────────────
export interface AdobeCredentials {
  clientId: string;
  clientSecret?: string;
  accessToken?: string;
  organizationId?: string;
}

export interface AdobeAsset {
  id: string;
  name: string;
  type: 'image' | 'vector' | 'template' | 'font';
  downloadUrl: string;
  thumbnailUrl: string;
  format: string;
  dimensions?: { width: number; height: number };
}

export interface PhotoshopTextLayer {
  name: string;
  text: string;
  fontFamily?: string;
  fontSize?: number;
  color?: { r: number; g: number; b: number };
  position?: { x: number; y: number };
}

export interface PhotoshopJob {
  jobId: string;
  status: 'pending' | 'running' | 'succeeded' | 'failed';
  outputUrl?: string;
  errors?: string[];
}

// ──────────────────────────────────────────────────────────────
//  Adobe Express Embed SDK Loader
// ──────────────────────────────────────────────────────────────
/**
 * Client-side utility to initialize the Adobe Express Embed SDK.
 * Call this from a Client Component's useEffect.
 */
export async function initAdobeExpressSDK(
  clientId: string,
  onPublish?: (output: { url: string; type: string }) => void
): Promise<void> {
  if (typeof window === 'undefined') return;

  // Dynamically load the Adobe Express Embed SDK script
  const scriptId = 'adobe-express-sdk';
  if (!document.getElementById(scriptId)) {
    const script = document.createElement('script');
    script.id = scriptId;
    script.src = 'https://sdk.cc.adobe.io/v1/editor/sdk.js';
    script.setAttribute('data-client-id', clientId);
    script.setAttribute('data-app-name', 'EdSphere');
    document.head.appendChild(script);

    await new Promise<void>((resolve) => {
      script.onload = () => resolve();
    });
  }

  // Initialize the SDK (when window.AdobeExpress is available)
  const AdobeExpress = (window as unknown as { AdobeExpress?: { initialize: (opts: unknown) => void } })
    .AdobeExpress;
  if (AdobeExpress) {
    AdobeExpress.initialize({
      clientId,
      appName: 'EdSphere Automation Suite',
      callbacks: {
        onPublish: (intentData: unknown) => {
          if (onPublish) {
            const data = intentData as { exportButtonType: string; outputLibraryItems?: Array<{ rendition: { url: string; type: string } }> };
            const item = data.outputLibraryItems?.[0];
            if (item) {
              onPublish({ url: item.rendition.url, type: item.rendition.type });
            }
          }
        },
      },
    });
  }
}

// ──────────────────────────────────────────────────────────────
//  Adobe Photoshop API Client
// ──────────────────────────────────────────────────────────────
export class AdobePhotoshopClient {
  private credentials: AdobeCredentials;
  private baseUrl = 'https://image.adobe.io/pie/psdService';

  constructor(credentials: AdobeCredentials) {
    this.credentials = credentials;
  }

  private get headers(): Record<string, string> {
    return {
      'x-api-key': this.credentials.clientId,
      Authorization: `Bearer ${this.credentials.accessToken ?? ''}`,
      'Content-Type': 'application/json',
      ...(this.credentials.organizationId
        ? { 'x-gw-ims-org-id': this.credentials.organizationId }
        : {}),
    };
  }

  /**
   * Edit text layers in a PSD document using the Photoshop API.
   * @param inputPsdUrl Pre-signed URL of the source PSD
   * @param outputUrl Pre-signed URL destination for the processed file
   * @param textLayers Array of text layer updates
   */
  async editTextLayers(
    inputPsdUrl: string,
    outputUrl: string,
    textLayers: PhotoshopTextLayer[]
  ): Promise<PhotoshopJob> {
    const payload = {
      inputs: [{ href: inputPsdUrl, storage: 'external' }],
      options: {
        layers: textLayers.map((layer) => ({
          name: layer.name,
          edit: {},
          text: {
            content: layer.text,
            ...(layer.fontFamily ? { fontFamily: layer.fontFamily } : {}),
            ...(layer.fontSize ? { size: layer.fontSize } : {}),
            ...(layer.color
              ? {
                  color: {
                    rgb: {
                      red: layer.color.r,
                      green: layer.color.g,
                      blue: layer.color.b,
                    },
                  },
                }
              : {}),
          },
        })),
      },
      outputs: [
        {
          href: outputUrl,
          storage: 'external',
          type: 'image/png',
          overwrite: true,
        },
      ],
    };

    try {
      const res = await fetch(`${this.baseUrl}/text`, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Photoshop API error ${res.status}: ${await res.text()}`);
      }

      const data = await res.json() as { _links: { self: { href: string } } };
      const jobStatusUrl = data._links.self.href;

      return this.pollJobStatus(jobStatusUrl);
    } catch (err) {
      return {
        jobId: 'error',
        status: 'failed',
        errors: [err instanceof Error ? err.message : String(err)],
      };
    }
  }

  /**
   * Poll the Photoshop job status until completion.
   */
  private async pollJobStatus(statusUrl: string): Promise<PhotoshopJob> {
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 2000));

      try {
        const res = await fetch(statusUrl, { headers: this.headers });
        const data = await res.json() as {
          jobId: string;
          status: string;
          outputs?: Array<{ _links: { renditions: Array<{ href: string }> } }>;
          errors?: Array<{ code: string; title: string }>;
        };

        if (data.status === 'succeeded') {
          return {
            jobId: data.jobId,
            status: 'succeeded',
            outputUrl: data.outputs?.[0]?._links?.renditions?.[0]?.href,
          };
        }

        if (data.status === 'failed') {
          return {
            jobId: data.jobId,
            status: 'failed',
            errors: data.errors?.map((e) => `${e.code}: ${e.title}`) ?? ['Job failed'],
          };
        }
      } catch {
        // Continue polling on transient errors
      }
    }

    return { jobId: 'timeout', status: 'failed', errors: ['Job polling timed out'] };
  }

  /**
   * Remove background from an image using Photoshop API.
   */
  async removeBackground(
    inputUrl: string,
    outputUrl: string
  ): Promise<PhotoshopJob> {
    const payload = {
      input: { href: inputUrl, storage: 'external' },
      output: { href: outputUrl, storage: 'external' },
    };

    try {
      const res = await fetch('https://image.adobe.io/sensei/cutout', {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(`Remove BG error ${res.status}`);
      const data = await res.json() as { job: { jobId: string; status: string } };
      return { jobId: data.job.jobId, status: 'pending' };
    } catch (err) {
      return { jobId: 'error', status: 'failed', errors: [String(err)] };
    }
  }
}

// ──────────────────────────────────────────────────────────────
//  Pre-flight Overprint Proofing
// ──────────────────────────────────────────────────────────────
export interface OverprintCheckResult {
  passed: boolean;
  colorConflicts: Array<{
    layerName: string;
    issue: string;
    recommendation: string;
  }>;
  cmykWarnings: string[];
}

/**
 * Adobe InDesign-inspired overprint proofing.
 * Checks color layers for potential print overprint issues.
 */
export function runOverprintCheck(
  layers: Array<{ name: string; colorHex: string; isOverprint?: boolean }>
): OverprintCheckResult {
  const conflicts: OverprintCheckResult['colorConflicts'] = [];
  const cmykWarnings: string[] = [];

  layers.forEach((layer) => {
    // Check for pure black overprint (common issue in print)
    if (layer.colorHex.toLowerCase() === '#000000' && layer.isOverprint) {
      conflicts.push({
        layerName: layer.name,
        issue: 'Pure black with overprint enabled may cause ink build-up',
        recommendation: 'Use rich black (C:60 M:40 Y:40 K:100) or disable overprint for text',
      });
    }

    // Check for out-of-gamut RGB colors that may shift in CMYK
    const r = parseInt(layer.colorHex.slice(1, 3), 16);
    const g = parseInt(layer.colorHex.slice(3, 5), 16);
    const b = parseInt(layer.colorHex.slice(5, 7), 16);

    // Highly saturated RGB values that often shift in CMYK
    if (r > 230 && g < 50 && b < 50) {
      cmykWarnings.push(
        `Layer "${layer.name}": Vivid red (#${layer.colorHex}) may appear duller in CMYK print`
      );
    }
    if (r < 50 && g < 50 && b > 230) {
      cmykWarnings.push(
        `Layer "${layer.name}": Electric blue (#${layer.colorHex}) is outside sRGB CMYK gamut`
      );
    }
  });

  return {
    passed: conflicts.length === 0,
    colorConflicts: conflicts,
    cmykWarnings,
  };
}

// ──────────────────────────────────────────────────────────────
//  Server-Side Factory
// ──────────────────────────────────────────────────────────────
export function createAdobeClient(): AdobePhotoshopClient | null {
  const clientId = process.env.ADOBE_CLIENT_ID;
  const accessToken = process.env.ADOBE_ACCESS_TOKEN;
  const orgId = process.env.ADOBE_ORG_ID;

  if (!clientId) {
    console.warn('[AdobeClient] ADOBE_CLIENT_ID not set — Adobe integration disabled');
    return null;
  }

  return new AdobePhotoshopClient({
    clientId,
    accessToken,
    organizationId: orgId,
  });
}
