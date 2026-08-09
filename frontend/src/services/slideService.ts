export interface SlideItem {
  type: 'title' | 'content' | 'stat' | 'quote' | 'closing';
  title: string;
  subtitle?: string;
  bullets?: string[];
  speakerNotes?: string;
  imageUrl?: string;
  categoryTag?: string;
  statValue?: string;
  statLabel?: string;
  quoteAuthor?: string;
}

export interface SlidePresentation {
  presentationTitle: string;
  slides: SlideItem[];
}

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';
const API_URL = `${BACKEND_URL.replace(/\/$/, '')}/api`;

export const slideService = {
  async extractTextFromFile(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_URL}/slides/extract-file`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to extract text from file');
    }

    const data = await response.json();
    return data.text;
  },

  async generateSlides(
    text: string,
    options: { slideCount: string; tone: string; apiKey?: string }
  ): Promise<SlidePresentation> {
    const response = await fetch(`${API_URL}/slides/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        slideCount: options.slideCount,
        tone: options.tone,
        apiKey: options.apiKey,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to generate slides');
    }

    return await response.json();
  }
};
