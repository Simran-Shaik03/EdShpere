# EdSphere Automation Suite

EdSphere is an Education Asset Automation Suite built with Next.js 16 and React 19. It allows you to generate sleek credentials at any scale, including certificates, badges, and ATS-optimized resumes. Features are rendered in your browser, polished by AI, and exported at full resolution with zero server overhead.

## Features
- **Poster Studio:** Generate high-resolution certificates and badges entirely in the browser with live preview and one-click PNG export.
- **Resume Builder:** Design ATS-optimized A4 resumes with instant print-ready PDF export using `html2canvas` and `jsPDF`.
- **AI Polish Engine:** Rewrite summaries and bullets with ATS keyword injection and targeted tone control.
- **AI Image Studio:** Synthesize high-resolution assets using natural language prompts.
- **Pre-Flight Check:** InDesign-inspired layout scanner for detecting text clipping and canvas violations before export.
- **Social & Video Studio:** Generate square social posters and 15-second vertical video promo reels.

## Tech Stack
- **Framework:** Next.js 16.2.9 (App Router)
- **Library:** React 19
- **Styling:** Tailwind CSS 4
- **PDF & Image Generation:** `html-to-image`, `html2canvas`, `jspdf`
- **AI Integrations:** Google Gemini, Groq, Pollinations AI, OpenAI

## Getting Started

### Prerequisites
Make sure you have Node.js and npm installed on your machine.

### Installation & Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Environment Variables:**
   Create a `.env` file in the root directory (`edsphere-app`) and configure the necessary API keys. Here are the required and optional variables:

   ```env
   # ── Google Gemini AI (Used for Image Generation only) ──
   # Get your key at: https://aistudio.google.com/app/apikey
   GEMINI_API_KEY=your_gemini_api_key_here

   # ── Pollinations AI (Used for AI Image, Video, Audio, and Text generation) ──
   # Get your key at: https://enter.pollinations.ai
   POLLINATIONS_API_KEY=your_pollinations_api_key_here

   # ── Groq AI (Used for ATS Checker, Text Polish, Resume Parser) ──
   # Get your FREE key at: https://console.groq.com/keys
   GROQ_API_KEY=your_groq_api_key_here

   # ── Canva Connect API (Optional) ──
   # Required for: Canva template fetching, brand kit sync
   CANVA_API_KEY=your_canva_api_key_here
   CANVA_APP_ID=your_canva_app_id_here
   CANVA_APP_ORIGIN=your_canva_app_origin_here
   CANVA_HMR_ENABLED=TRUE

   # ── Unsplash Photos API ──
   # Required for: Real photo search and backgrounds in Image Studio
   UNSPLASH_ACCESS_KEY=your_unsplash_access_key_here

   # ── Adobe API (Optional) ──
   # Required for: Adobe Express Embed, Photoshop API, Adobe Stock
   ADOBE_CLIENT_ID=your_adobe_client_id_here
   ADOBE_CLIENT_SECRET=your_adobe_client_secret_here
   ADOBE_ACCESS_TOKEN=your_adobe_access_token_here
   ADOBE_ORG_ID=your_adobe_org_id_here

   # ── App Config ──
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NEXT_PUBLIC_APP_NAME=EdSphere
   ```

3. **Run the Development Server:**
   ```bash
   npm run dev
   ```

   The app will be running at [http://localhost:3000](http://localhost:3000).
