# EdSphere Automation Suite

**EdSphere** is an enterprise-grade Educational Asset & Presentation Automation Platform built with **Next.js 16**, **React 19**, and **Express / MongoDB**. It enables educators, institutions, and professionals to synthesize, customize, and export print-ready certificates, digital badges, presentations, ATS-optimized resumes, and social media reels — powered by a multi-tier resilient AI pipeline.

---

## 🌟 Modules & Core Features

### 🎓 1. Digital Credential Studio
- **📜 Certificates Studio:**
  - Create print-ready A4 & Letter course completion certificates.
  - High-resolution brand logo integration (supports preset logos like `edmentor-logo.png` & `favicon.png` or custom file uploads).
  - Customizable instructor signatures, verification QR hashes, and color themes.
  - Instant **300 DPI PNG** and vector-grade **PDF** export using `html-to-image` and `jsPDF`.
- **🏅 Badges Studio (Digital Micro-Credentials):**
  - **7 Vector Silhouette Shapes:** Hexagon ⬡, Shield 🛡️, Ribbon Crest 🏵️, Starburst ⭐, Diamond 💎, Circle Ring ⭕, and Octagon 🛑.
  - **5 Metallic & Foil Rank Gradients:** Gold, Silver, Bronze, Platinum, and Cyber Emerald.
  - **Center Emblem Customization:** 11+ Lucide vector icons, brand logo presets, or custom image uploads.
  - **Draggable Sidebar Width Resizer:** Interactive panel resizer matching professional design suites.
  - **Transparent PNG Export:** High-res 300 DPI transparent PNG exports tailored for LinkedIn, resumes, and email signatures.

### 📊 2. Slide Studio (AI Presentation & Data Synthesis)
- **Data-Driven Slide Layout Engine:**
  - **Metric & KPI Stat Callouts:** Hero statistic displays (`+85%`, `$4.2M`) with glowing badge borders and contextual explanatory cards.
  - **Quote & Strategic Insight Blocks:** Italicized callouts with custom source attribution tags and background quotes.
  - **Glassmorphic Takeaway Cards:** Numbered indicator pills (`01`, `02`, `03`) inside frosted-glass containers.
  - **Category Metadata Tags:** Visual category badges (`[EXECUTIVE SUMMARY]`, `[DATA INSIGHT]`, `[KEY TAKEAWAY]`) for visual chunking.
- **One-Click Graphic Design Theme Presets:**
  - Select between curated presets: *Slate Dark*, *Midnight Gold*, *Organic Emerald*, *Cyber Glow*, and *Warm Editorial*.
- **Document & File Extraction:** Upload `.pdf`, `.docx`, or `.txt` files (`pdf-parse`, `mammoth`) to auto-generate structured presentations.
- **Multi-Format Export:** One-click download as native `.pptx` (Microsoft PowerPoint) via `pptxgenjs` or `.pdf` with full metric & quote support.
- **4-Tier Resilient AI Pipeline:** Built-in automatic fallback chain for zero downtime:
  1. **Google Gemini 1.5 Flash** (Primary structuring engine)
  2. **OpenRouter API** (ChatGPT `gpt-4o-mini` & Open Models)
  3. **Groq AI** (Ultra-fast `llama-3.3-70b-versatile` under 200ms)
  4. **Pollinations AI** (Unlimited $0 cost fallback)

### 🔐 3. Multi-Tenant Unique User Workspaces
- **MongoDB & JWT Account Isolation:** Strict per-user asset querying (`userId: req.user.id`) across MongoDB collections.
- **User-Scoped Storage & Persistence:** Slide decks, AI Image Studio galleries, badges, certificates, and resumes are isolated per account ID (`${user.id}`).
- **Seamless Account Switching:** Signing out and logging in with another account dynamically re-fetches and loads that specific user's unique workspace.

### 📄 4. Resume Builder & ATS Checker
- **ATS Optimization:** Live ATS keyword checker, content auditor, and score analyzer.
- **AI Text Polish Console:** Rewrite resume summaries and bullet points with targeted tone control.
- **Print-Ready Export:** Export clean A4 PDF resumes without layout shifting.

### 🎨 5. AI Image Studio
- **Multi-Provider AI Asset Generation:** Generate high-res educational graphics, avatars, and banner art using natural language prompts via Gemini, Pollinations, and Unsplash.
- **Account-Scoped Gallery:** Per-user MongoDB workspace synchronization for saved and generated image assets.

### 🎬 6. Social & Video Studio
- **Mobile Reel Preview:** 15-second promo video reel playback with audio note synthesis and soundwave visualization.
- **Social Post Builder:** Clean brand overlays, unconstrained transparent logo embedding, and instant social card export.

---

## 🏗️ Tech Stack & Architecture

- **Frontend:** Next.js 16.2.9 (App Router / Turbopack), React 19, Lucide Icons, Tailwind CSS
- **Backend:** Express.js, TypeScript, Node.js, Multer
- **Database & Storage:** MongoDB / Mongoose, Redis, LocalStorage Persistence
- **Render Engines:** `html-to-image`, `html2canvas`, `jspdf`, `pptxgenjs`
- **AI Integration Gateway:** Google Gemini API, OpenRouter API (ChatGPT), Groq API, Pollinations AI, Adobe API, Canva Connect API, Unsplash Photos API

---

## 🚀 Getting Started

### Prerequisites
- **Node.js:** v18.0.0 or higher
- **npm:** v9.0.0 or higher
- **Docker Desktop:** (Optional, for containerized database & backend setup)

---

### 🔑 Environment Setup

1. Copy the template `.env.example` files in `frontend/` and `backend/`:
   ```bash
   cp frontend/.env.example frontend/.env
   cp backend/.env.example backend/.env
   ```

2. Open `frontend/.env` and `backend/.env` to configure your API keys:
   ```env
   # ── AI API Keys ──
   GEMINI_API_KEY=your_gemini_api_key
   OPENROUTER_API_KEY=your_openrouter_api_key
   GROQ_API_KEY=your_groq_api_key
   POLLINATIONS_API_KEY=your_pollinations_api_key

   # ── Design & Asset APIs ──
   UNSPLASH_ACCESS_KEY=your_unsplash_access_key
   ADOBE_CLIENT_ID=your_adobe_client_id
   CANVA_API_KEY=your_canva_api_key

   # ── App Config ──
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

---

### 💻 Running Locally (Development Mode)

1. **Start the Backend Server:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   *Backend runs on `http://localhost:4000`*

2. **Start the Frontend App (in a new terminal):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   *Frontend runs on `http://localhost:3000`*

---

### 🐳 Running with Docker Compose

Run the entire application stack (Frontend, Backend, MongoDB, Redis) with a single command:

```bash
docker-compose up -d --build
```

- **Frontend Application:** [http://localhost:3000](http://localhost:3000)
- **Backend API:** [http://localhost:4000](http://localhost:4000)

---

## 🛡️ License

Distributed under the MIT License. See `LICENSE` for more information.
