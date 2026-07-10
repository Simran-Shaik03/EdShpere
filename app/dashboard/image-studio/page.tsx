'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useBrand } from '@/context/BrandContext';
import { Scissors, Zap, RefreshCw, Download, Upload, Heart, Trash2, Award, FileText, Library, Search, Sparkles, GraduationCap, Presentation, Smartphone, Share2, Send } from 'lucide-react';
import PosterCanvas from '@/components/posters/PosterCanvas';

interface AssetItem {
  id: string;
  name: string;
  provider: 'canva' | 'adobe' | 'unsplash' | 'mock';
  category: 'templates' | 'backgrounds' | 'fonts' | 'vectors' | 'photos';
  thumbnailUrl: string;
  previewUrl?: string;
  tags: string[];
  license: 'free' | 'pro' | 'enterprise';
  format: string[];
}

// ──────────────────────────────────────────────────────────────
//  Pre-Generated Assets Map (for example prompts)
// ──────────────────────────────────────────────────────────────
const PRE_GENERATED_ASSETS = {
  classroom: '/ai-studio/smart_classroom.png',
  office: '/ai-studio/office_banner.png',
  ai: '/ai-studio/educational_ai.png',
  linkedin: '/ai-studio/linkedin_cover.png',
};

const FALLBACK_ASSETS = [
  {
    name: 'Abstract Fluid',
    url: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1000&q=80',
    tags: ['abstract', 'gradient'],
  },
  {
    name: 'Digital Neural Network',
    url: 'https://images.unsplash.com/photo-1606159068539-43f36b99d1b2?auto=format&fit=crop&w=1000&q=80',
    tags: ['education', 'ai', 'tech'],
  },
  {
    name: 'Cyberpunk Neon Street',
    url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1000&q=80',
    tags: ['neon', 'future', 'cyberpunk'],
  },
  {
    name: 'Minimalist Office Space',
    url: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1000&q=80',
    tags: ['corporate', 'minimalist'],
  },
  {
    name: 'Soft Watercolor Flow',
    url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1000&q=80',
    tags: ['watercolor', 'art'],
  },
  {
    name: 'Warm Sunset Geometry',
    url: 'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1000&q=80',
    tags: ['minimalist', 'gradient'],
  },
];

// ──────────────────────────────────────────────────────────────
//  Styles config
// ──────────────────────────────────────────────────────────────
interface ImageStyle {
  id: string;
  name: string;
  gradient: string;
  desc: string;
  enhancement: string;
  filter: string;
}

const IMAGE_STYLES: ImageStyle[] = [
  { id: 'realistic', name: 'Realistic', gradient: 'linear-gradient(135deg, #1e293b, #334155)', desc: 'Photorealistic 8K render', enhancement: 'ultra-realistic, 8k resolution, cinematic lighting, shot on 35mm lens, highly detailed textures', filter: 'contrast(1.05) saturate(1.0)' },
  { id: '3d-render', name: '3D Render', gradient: 'linear-gradient(135deg, #ec4899, #8b5cf6)', desc: 'Smooth CGI & Octane engine', enhancement: 'smooth 3D CGI model, Octane render, Unreal Engine 5, raytraced, ambient occlusion, glowing details', filter: 'saturate(1.1) contrast(1.15) brightness(1.03)' },
  { id: 'anime', name: 'Anime', gradient: 'linear-gradient(135deg, #f43f5e, #fb923c)', desc: 'Hand-drawn Japanese animation', enhancement: 'Makoto Shinkai style, anime aesthetic art, rich skies, highly detailed hand-drawn backdrop, gorgeous coloring', filter: 'saturate(1.4) contrast(1.1) hue-rotate(8deg)' },
  { id: 'cartoon', name: 'Cartoon', gradient: 'linear-gradient(135deg, #eab308, #3b82f6)', desc: 'Playful bold flat graphics', enhancement: 'playful cartoon vector illustration, bold clean outlines, solid flat shading, energetic colors', filter: 'contrast(1.3) saturate(1.25)' },
  { id: 'watercolor', name: 'Watercolor', gradient: 'linear-gradient(135deg, #06b6d4, #10b981)', desc: 'Soft hand-painted canvas', enhancement: 'watercolor splash art, bleed textures, soft hand-painted pastel tones, textured paper background', filter: 'saturate(0.85) sepia(0.15) contrast(0.9) blur(0.3px)' },
  { id: 'digital-art', name: 'Digital Art', gradient: 'linear-gradient(135deg, #8b5cf6, #ec4899)', desc: 'Fantasy environment painting', enhancement: 'fantasy conceptual digital painting, speedpaint brushstrokes, dramatic lighting, detailed brushes', filter: 'contrast(1.1) saturate(1.15) hue-rotate(-5deg)' },
  { id: 'flat-design', name: 'Flat Design', gradient: 'linear-gradient(135deg, #10b981, #6366f1)', desc: 'Clean vector geometric layouts', enhancement: 'minimalist flat vector design, geometric layouts, clean pastel theme, modern corporate graphic', filter: 'contrast(1.08) saturate(1.05)' },
  { id: 'corporate', name: 'Corporate', gradient: 'linear-gradient(135deg, #2563eb, #1e3a8a)', desc: 'Professional branding tone', enhancement: 'professional corporate brand graphic, sleek technology lines, clean dark-blue corporate layout', filter: 'hue-rotate(200deg) saturate(0.9) contrast(1.05)' },
  { id: 'educational', name: 'Educational', gradient: 'linear-gradient(135deg, #f97316, #b45309)', desc: 'Diagrams & textbooks style', enhancement: 'informative textbook illustration style, clean outline structure, clear technical diagram aesthetic', filter: 'sepia(0.12) saturate(1.1) contrast(0.98)' },
  { id: 'minimalist', name: 'Minimalist', gradient: 'linear-gradient(135deg, #78716c, #d6d3d1)', desc: 'Elegant shapes & neutral sands', enhancement: 'stunning minimalist abstract art, simple geometry, high contrast, warm sand color palette, soft shadows', filter: 'grayscale(0.3) contrast(1.15) brightness(1.02)' },
];

interface GalleryItem {
  id: string;
  prompt: string;
  enhancedPrompt: string;
  style: string;
  aspectRatio: string;
  resolution: string;
  url: string;
  isFavorite: boolean;
  bgRemoved: boolean;
  upscaled: boolean;
  timestamp: string;
}

export default function ImageStudioPage() {
  const { brand } = useBrand();

  const [leftPanelWidth, setLeftPanelWidth] = useState(330);

  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = leftPanelWidth;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      // Allow dragging between 240px and 600px width
      const newWidth = Math.max(240, Math.min(600, startWidth + deltaX));
      setLeftPanelWidth(newWidth);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [leftPanelWidth]);

  // ──────────────────────────────────────────────────────────────
  //  State variables
  // ──────────────────────────────────────────────────────────────
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('blurry, low quality, distorted text, ugly');
  const [selectedStyle, setSelectedStyle] = useState('3d-render');
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9' | '4:5' | '9:16'>('1:1');
  const [resolution, setResolution] = useState('1024x1024');
  const [selectedModel, setSelectedModel] = useState('flux');
  const [isEnhancing, setIsEnhancing] = useState(false);

  // Generation statuses
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationStep, setGenerationStep] = useState('');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState<string | null>(null);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);

  // Loaded Image state
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [isBgRemoved, setIsBgRemoved] = useState(false);
  const [upscaleLevel, setUpscaleLevel] = useState<1 | 2 | 4>(1);
  const [isUpscaling, setIsUpscaling] = useState(false);

  // Gallery database
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCollection, setSelectedCollection] = useState('All');

  const [canvaImages, setCanvaImages] = useState<AssetItem[]>([]);
  const [loadingCanva, setLoadingCanva] = useState(false);
  const [canvaError, setCanvaError] = useState<string | null>(null);

  // Interactive mockups tabs
  const [integrationTab, setIntegrationTab] = useState<'poster' | 'resume' | 'slide' | 'reel' | 'social'>('poster');

  // Social platform publish state
  const [socialCaption, setSocialCaption] = useState('Innovating creative workflows at EdSphere! ✦ check out this AI generated visual.');
  const [socialPlatform, setSocialPlatform] = useState<'linkedin' | 'twitter' | 'instagram'>('linkedin');
  const [socialFeed, setSocialFeed] = useState<Array<{ id: string; platform: string; caption: string; imageUrl: string; date: string }>>([]);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState(false);

  // Reel video player
  const [isPlayingReel, setIsPlayingReel] = useState(false);
  const [reelProgress, setReelProgress] = useState(0);

  // ──────────────────────────────────────────────────────────────
  //  Load and Save Gallery (localStorage)
  // ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('edsphere-image-gallery');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setGallery(parsed);
          if (parsed.length > 0) {
            setCurrentImage(parsed[0].url);
            setOriginalImage(parsed[0].url);
            setIsBgRemoved(parsed[0].bgRemoved);
            setUpscaleLevel(parsed[0].upscaled ? 4 : 1);
          }
        } catch (e) {
          console.error('Error loading gallery', e);
        }
      } else {
        // Populate gallery with default pre-generated assets so the page looks ready
        const defaults: GalleryItem[] = [
          {
            id: 'default-1',
            prompt: 'Create a futuristic smart classroom',
            enhancedPrompt: 'A futuristic smart classroom with floating holographic screens, interactive quantum desks, warm ambient volumetric lighting, photorealistic 8k',
            style: 'realistic',
            aspectRatio: '16:9',
            resolution: '1920x1080',
            url: PRE_GENERATED_ASSETS.classroom,
            isFavorite: true,
            bgRemoved: false,
            upscaled: false,
            timestamp: new Date(Date.now() - 3600000 * 2).toLocaleString(),
          },
          {
            id: 'default-2',
            prompt: 'Design a professional LinkedIn cover image',
            enhancedPrompt: 'A professional LinkedIn cover image, minimalist and elegant dark abstract geometric background, subtle gradients, thin glowing lines',
            style: 'minimalist',
            aspectRatio: '16:9',
            resolution: '1920x1080',
            url: PRE_GENERATED_ASSETS.linkedin,
            isFavorite: false,
            bgRemoved: false,
            upscaled: false,
            timestamp: new Date(Date.now() - 3600000).toLocaleString(),
          },
        ];
        setGallery(defaults);
        setCurrentImage(defaults[0].url);
        setOriginalImage(defaults[0].url);
        localStorage.setItem('edsphere-image-gallery', JSON.stringify(defaults));
      }

      // Load social publications
      const storedSocial = localStorage.getItem('edsphere-social-feed');
      if (storedSocial) {
        setSocialFeed(JSON.parse(storedSocial));
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function loadCanvaImages() {
      setLoadingCanva(true);
      setCanvaError(null);
      try {
        const params = new URLSearchParams({
          provider: 'all',
          category: 'backgrounds',
          limit: '24',
        });
        if (searchQuery.trim()) {
          params.set('query', searchQuery.trim());
        }
        const res = await fetch(`/api/external-assets?${params.toString()}`);
        if (!res.ok) {
          throw new Error(`Failed to load backgrounds: ${res.status}`);
        }
        const data = await res.json();
        if (active) {
          setCanvaImages(data.assets || []);
        }
      } catch (err: any) {
        if (active) {
          console.error('[ImageStudio] Error loading external assets:', err);
          setCanvaError(err.message || 'Failed to load backgrounds');
        }
      } finally {
        if (active) {
          setLoadingCanva(false);
        }
      }
    }
    loadCanvaImages();
    return () => {
      active = false;
    };
  }, [searchQuery]);


  const saveGalleryToStorage = (updated: GalleryItem[]) => {
    setGallery(updated);
    localStorage.setItem('edsphere-image-gallery', JSON.stringify(updated));
  };

  const handleGalleryImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (!dataUrl) return;

      const newItem: GalleryItem = {
        id: `uploaded-${Date.now()}`,
        prompt: `Uploaded: ${file.name.replace(/\.[^/.]+$/, "")}`,
        enhancedPrompt: `User uploaded image: ${file.name}`,
        style: 'uploaded',
        aspectRatio: '1:1',
        resolution: '1024x1024',
        url: dataUrl,
        isFavorite: false,
        bgRemoved: false,
        upscaled: false,
        timestamp: new Date().toLocaleString(),
      };

      const updatedGallery = [newItem, ...gallery];
      saveGalleryToStorage(updatedGallery);

      // Select the newly uploaded image
      setCurrentImage(newItem.url);
      setOriginalImage(newItem.url);
      setIsBgRemoved(false);
      setUpscaleLevel(1);
    };
    reader.readAsDataURL(file);
  };

  // ──────────────────────────────────────────────────────────────
  //  Simulate Prompt Generation
  // ──────────────────────────────────────────────────────────────
  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setGenerationProgress(0);
    setCurrentImage(null);
    setIsBgRemoved(false);
    setUpscaleLevel(1);

    // Start API generation in parallel
    const apiPromise = fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: prompt.trim(),
        aspectRatio: aspectRatio,
        style: selectedStyle,
        model: selectedModel,
      }),
    }).then(async (res) => {
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error ${res.status}`);
      }
      return res.json();
    });

    const steps = [
      { text: 'Parsing prompt tokens and context...', pct: 15 },
      { text: 'Enhancing prompt via Smart Assistant...', pct: 35 },
      { text: 'Loading AI structural weights...', pct: 55 },
      { text: 'Synthesizing noise latents & color curves...', pct: 75 },
      { text: 'Applying selected style overlay...', pct: 90 },
      { text: 'Rendering final output pixels...', pct: 98 },
    ];

    try {
      for (const step of steps) {
        setGenerationStep(step.text);
        let p = generationProgress;
        while (p < step.pct) {
          p += Math.floor(Math.random() * 8) + 2;
          if (p > step.pct) p = step.pct;
          setGenerationProgress(p);
          await new Promise((resolve) => setTimeout(resolve, 60));
        }
      }

      // Await API completion
      const data = await apiPromise;
      const finalUrl = data.imageUrl;

      setGenerationStep('Rendering final output pixels...');
      setGenerationProgress(100);
      await new Promise((resolve) => setTimeout(resolve, 200));

      if (data.warning) {
        console.warn('[ImageStudio] API Warning:', data.warning);
        alert(data.warning);
      }

      const styleObj = IMAGE_STYLES.find((s) => s.id === selectedStyle);
      const enhancement = styleObj ? styleObj.enhancement : '';

      const newItem: GalleryItem = {
        id: `img-${Date.now()}`,
        prompt: prompt.trim(),
        enhancedPrompt: `${prompt.trim()}, ${enhancement}`,
        style: selectedStyle,
        aspectRatio,
        resolution,
        url: finalUrl,
        isFavorite: false,
        bgRemoved: false,
        upscaled: false,
        timestamp: new Date().toLocaleString(),
      };

      const updatedGallery = [newItem, ...gallery];
      saveGalleryToStorage(updatedGallery);
      setCurrentImage(finalUrl);
      setOriginalImage(finalUrl);
      // Reset any generated video or audio for the new canvas
      setGeneratedVideoUrl(null);
      setGeneratedAudioUrl(null);
    } catch (err) {
      console.error('Image generation error:', err);
      alert(err instanceof Error ? err.message : 'An error occurred during image generation.');
    } finally {
      setIsGenerating(false);
    }
  };

  // ──────────────────────────────────────────────────────────────
  //  Prompt Enhancer
  // ──────────────────────────────────────────────────────────────
  const handleEnhancePrompt = async () => {
    if (!prompt.trim() || isEnhancing) return;
    setIsEnhancing(true);
    try {
      const res = await fetch('/api/enhance-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim(), style: selectedStyle }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.enhancedPrompt) {
          setPrompt(data.enhancedPrompt);
        }
        if (data.warning) {
          console.warn('[ImageStudio] API Warning during enhancement:', data.warning);
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error ${res.status}`);
      }
    } catch (e: any) {
      console.error('Failed to enhance prompt:', e);
      // Local fallback
      const styleObj = IMAGE_STYLES.find((s) => s.id === selectedStyle);
      const enhancement = styleObj ? styleObj.enhancement : 'cinematic composition, high resolution';
      setPrompt((prev) => {
        const cleanPrev = prev.split(', detailed')[0].split(', ultra')[0];
        return `${cleanPrev}, detailed ${enhancement}`;
      });
    } finally {
      setIsEnhancing(false);
    }
  };

  // ──────────────────────────────────────────────────────────────
  //  Animate to Video Handler
  // ──────────────────────────────────────────────────────────────
  const handleGenerateVideo = async () => {
    if (!prompt.trim() || isGeneratingVideo) return;
    setIsGeneratingVideo(true);
    try {
      const res = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          aspectRatio: '9:16',
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.videoUrl) {
          setGeneratedVideoUrl(data.videoUrl);
          setIsPlayingReel(true);
          setReelProgress(0);
        }
        if (data.warning) {
          alert(data.warning);
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error ${res.status}`);
      }
    } catch (err: any) {
      console.error('Video generation error:', err);
      alert(err.message || 'An error occurred during video generation.');
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  // ──────────────────────────────────────────────────────────────
  //  Generate Audio Voiceover Handler
  // ──────────────────────────────────────────────────────────────
  const handleGenerateAudio = async (textToSpeak: string) => {
    if (!textToSpeak.trim() || isGeneratingAudio) return;
    setIsGeneratingAudio(true);
    try {
      const res = await fetch('/api/generate-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToSpeak,
          voice: 'nova',
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.audioUrl) {
          setGeneratedAudioUrl(data.audioUrl);
          // Play the audio instantly
          const audio = new Audio(data.audioUrl);
          audio.play();
        }
        if (data.warning) {
          alert(data.warning);
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error ${res.status}`);
      }
    } catch (err: any) {
      console.error('Audio generation error:', err);
      alert(err.message || 'An error occurred during audio generation.');
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  // ──────────────────────────────────────────────────────────────
  //  Background Removal simulation
  // ──────────────────────────────────────────────────────────────
  const toggleBgRemoval = () => {
    setIsBgRemoved(!isBgRemoved);
  };

  // ──────────────────────────────────────────────────────────────
  //  Upscaling simulation
  // ──────────────────────────────────────────────────────────────
  const handleUpscale = async () => {
    if (upscaleLevel > 1) {
      setUpscaleLevel(1);
      return;
    }

    setIsUpscaling(true);
    await new Promise((r) => setTimeout(r, 1200));
    setUpscaleLevel(4);
    setIsUpscaling(false);
  };

  // ──────────────────────────────────────────────────────────────
  //  Social Publishing
  // ──────────────────────────────────────────────────────────────
  const handlePublish = async () => {
    if (!currentImage) return;
    setIsPublishing(true);
    await new Promise((r) => setTimeout(r, 1500));

    const newPost = {
      id: `post-${Date.now()}`,
      platform: socialPlatform,
      caption: socialCaption,
      imageUrl: currentImage,
      date: new Date().toLocaleString(),
    };

    const updated = [newPost, ...socialFeed];
    setSocialFeed(updated);
    localStorage.setItem('edsphere-social-feed', JSON.stringify(updated));

    setIsPublishing(false);
    setPublishSuccess(true);
    setTimeout(() => setPublishSuccess(false), 2000);
  };

  // ──────────────────────────────────────────────────────────────
  //  Reel Player simulation
  // ──────────────────────────────────────────────────────────────
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlayingReel) {
      interval = setInterval(() => {
        setReelProgress((prev) => {
          if (prev >= 100) {
            setIsPlayingReel(false);
            return 0;
          }
          return prev + 1;
        });
      }, 50);
    }
    return () => clearInterval(interval);
  }, [isPlayingReel]);

  // ──────────────────────────────────────────────────────────────
  //  Gallery favorites & delete
  // ──────────────────────────────────────────────────────────────
  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = gallery.map((item) =>
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    );
    saveGalleryToStorage(updated);
  };

  const deleteGalleryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = gallery.filter((item) => item.id !== id);
    saveGalleryToStorage(updated);
    if (gallery.length > 0 && currentImage === gallery.find(item => item.id === id)?.url) {
      const nextActive = updated[0]?.url || null;
      setCurrentImage(nextActive);
      setOriginalImage(nextActive);
    }
  };

  const selectGalleryItem = (item: GalleryItem) => {
    setCurrentImage(item.url);
    setOriginalImage(item.url);
    setIsBgRemoved(item.bgRemoved);
    setUpscaleLevel(item.upscaled ? 4 : 1);
    setPrompt(item.prompt);
    setSelectedStyle(item.style);
    setAspectRatio(item.aspectRatio as any);
  };

  // ──────────────────────────────────────────────────────────────
  //  Downloads
  // ──────────────────────────────────────────────────────────────
  const triggerDownload = (format: string) => {
    if (!currentImage) return;
    const a = document.createElement('a');
    a.href = currentImage;
    a.download = `edsphere-ai-image.${format.toLowerCase()}`;
    a.click();
  };

  // Filters
  const combinedGallery = [
    ...gallery,
    ...canvaImages.map((img) => ({
      id: img.id,
      prompt: `Canva Background: ${img.name}`,
      enhancedPrompt: `Canva Background Template: ${img.name}`,
      style: 'minimalist',
      aspectRatio: '16:9',
      resolution: '1920x1080',
      url: `/api/proxy-image?url=${encodeURIComponent(img.thumbnailUrl)}`,
      isFavorite: false,
      bgRemoved: false,
      upscaled: false,
      timestamp: new Date().toLocaleDateString(),
      isCanva: true,
      rawThumbnailUrl: img.thumbnailUrl,
    })),
  ];

  const filteredGallery = combinedGallery.filter((item) => {
    const matchesSearch = item.prompt.toLowerCase().includes(searchQuery.toLowerCase());
    if (selectedCollection === 'All') return matchesSearch;
    if (selectedCollection === 'Favorites') return matchesSearch && item.isFavorite;
    if (selectedCollection === 'Certificates') {
      return matchesSearch && (item.prompt.toLowerCase().includes('classroom') || item.prompt.toLowerCase().includes('certificate') || item.prompt.toLowerCase().includes('space') || item.prompt.toLowerCase().includes('aurora') || item.prompt.toLowerCase().includes('gradient') || item.prompt.toLowerCase().includes('abstract'));
    }
    if (selectedCollection === 'Resumes') {
      return matchesSearch && (item.prompt.toLowerCase().includes('linkedin') || item.prompt.toLowerCase().includes('profile') || item.prompt.toLowerCase().includes('resume'));
    }
    if (selectedCollection === 'Social') {
      return matchesSearch && (item.prompt.toLowerCase().includes('banner') || item.prompt.toLowerCase().includes('corporate'));
    }
    return false;
  });

  const filteredCanvaImages = canvaImages.filter((item) => {
    return item.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const activeStyleObj = IMAGE_STYLES.find((s) => s.id === selectedStyle);
  const activeStyleFilter = activeStyleObj ? activeStyleObj.filter : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      
      {/* ── Header ── */}
      <header
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 24px',
          backgroundColor: 'var(--brand-surface-elevated)',
          borderBottom: '1px solid var(--brand-surface-border)',
          flexShrink: 0,
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: brand.typography.headingFont,
              fontSize: 22, fontWeight: 600,
              color: 'var(--brand-text-primary)',
              letterSpacing: '-0.02em',
            }}
          >
            AI Image Creation Studio
          </h1>
          <p style={{ fontSize: 12.5, color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont }}>
            Prompt-to-Image Generation, AI Art Studio, & Content Creation Pipeline
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          {currentImage && (
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                id="btn-use-certificate"
                onClick={() => {
                  window.location.href = `/dashboard/posters?bgOverride=${encodeURIComponent(currentImage)}`;
                }}
                className="btn-secondary"
                style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px' }}
              >
                <GraduationCap size={14} /> Use in Certificate
              </button>
              <button
                id="btn-use-resume"
                onClick={() => {
                  window.location.href = `/dashboard/resumes?photoUrl=${encodeURIComponent(currentImage)}`;
                }}
                className="btn-secondary"
                style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px' }}
              >
                <FileText size={14} /> Add to Resume
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ── Main Dashboard Workspace Grid ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* ── LEFT PANEL: Inputs & AI Controls ── */}
        <aside
          style={{
            width: leftPanelWidth,
            flexShrink: 0,
            backgroundColor: 'var(--brand-surface-elevated)',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            padding: '16px',
            gap: 20,
          }}
        >
          {/* Section: Text Prompt */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label className="label" htmlFor="studio-prompt-input" style={{ marginBottom: 0 }}>Natural Language Prompt</label>
              <button
                id="btn-enhance-prompt"
                onClick={handleEnhancePrompt}
                disabled={!prompt.trim() || isGenerating || isEnhancing}
                style={{
                  fontSize: 11, fontWeight: 700,
                  backgroundColor: `${brand.colors.primary}12`,
                  color: brand.colors.primaryDark,
                  border: `1px solid ${brand.colors.primary}25`,
                  borderRadius: 6, cursor: 'pointer',
                  padding: '3px 8px', fontFamily: brand.typography.bodyFont,
                  opacity: !prompt.trim() || isEnhancing ? 0.5 : 1,
                }}
              >
                {isEnhancing ? '✦ Enhancing...' : '✦ Enhance'}
              </button>
            </div>
            <textarea
              id="studio-prompt-input"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Create a futuristic smart classroom with glowing holograms..."
              style={{
                width: '100%', padding: '10px 12px',
                borderRadius: 10,
                border: '1px solid var(--brand-surface-border)',
                backgroundColor: 'var(--brand-background)',
                color: 'var(--brand-text-primary)',
                fontFamily: brand.typography.bodyFont,
                fontSize: 13.5, outline: 'none', resize: 'vertical',
                boxShadow: 'var(--shadow-xs)',
              }}
            />

            {/* Quick Prompt Badges */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {[
                { label: 'Smart Classroom', prompt: 'Create a futuristic smart classroom with floating holographic screens' },
                { label: 'Office Banner', prompt: 'Generate a modern corporate office banner showing skyline at sunset' },
                { label: 'AI Poster', prompt: 'Create an educational poster about artificial intelligence and networks' },
                { label: 'LinkedIn Cover', prompt: 'Design a professional LinkedIn cover image with minimalist abstract curves' },
              ].map((badge) => (
                <button
                  key={badge.label}
                  id={`badge-${badge.label.replace(/\s+/g, '-').toLowerCase()}`}
                  onClick={() => { setPrompt(badge.prompt); }}
                  style={{
                    padding: '4px 8px', borderRadius: 5, fontSize: 10.5,
                    border: '1px solid var(--brand-surface-border)',
                    backgroundColor: 'var(--brand-background)',
                    color: 'var(--brand-text-secondary)',
                    cursor: 'pointer', fontFamily: brand.typography.bodyFont,
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = brand.colors.primary;
                    e.currentTarget.style.backgroundColor = `${brand.colors.primary}0D`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--brand-surface-border)';
                    e.currentTarget.style.backgroundColor = 'var(--brand-background)';
                  }}
                >
                  {badge.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section: Style Selection */}
          <div>
            <label className="label">Image Style Concept</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {IMAGE_STYLES.map((style) => {
                const active = selectedStyle === style.id;
                return (
                  <button
                    key={style.id}
                    id={`style-btn-${style.id}`}
                    onClick={() => setSelectedStyle(style.id)}
                    style={{
                      padding: '10px 8px', borderRadius: 8,
                      border: `1px solid ${active ? brand.colors.primary : 'var(--brand-surface-border)'}`,
                      backgroundColor: active ? `${brand.colors.primary}0B` : 'var(--brand-background)',
                      textAlign: 'left', cursor: 'pointer',
                      transition: 'all 0.18s',
                      position: 'relative', overflow: 'hidden',
                    }}
                  >
                    {/* Gradient preview corner */}
                    <div style={{
                      position: 'absolute', top: 0, right: 0, width: 14, height: 14,
                      background: style.gradient, borderBottomLeftRadius: 6,
                    }} />
                    <p style={{
                      fontSize: 12, fontWeight: 700,
                      color: active ? brand.colors.primaryDark : 'var(--brand-text-primary)',
                      fontFamily: brand.typography.bodyFont, margin: '0 0 2px',
                    }}>
                      {style.name}
                    </p>
                    <p style={{ fontSize: 9.5, color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont, margin: 0, lineHeight: 1.15 }}>
                      {style.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section: Negative Prompt */}
          <div>
            <label className="label" htmlFor="studio-negative-prompt">Negative Prompt</label>
            <input
              id="studio-negative-prompt"
              type="text"
              value={negativePrompt}
              onChange={(e) => setNegativePrompt(e.target.value)}
              style={{
                width: '100%', padding: '8px 11px',
                borderRadius: 8, border: '1px solid var(--brand-surface-border)',
                backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                fontFamily: brand.typography.bodyFont, fontSize: 12, outline: 'none',
              }}
            />
          </div>

          {/* Section: Image Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p className="section-overline" style={{ fontSize: 10 }}>Image Configurations</p>

            {/* Aspect Ratio */}
            <div>
              <label className="label" style={{ fontSize: 11 }}>Aspect Ratio</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
                {([
                  { val: '1:1', label: '1:1 Square' },
                  { val: '16:9', label: '16:9 Wide' },
                  { val: '4:5', label: '4:5 Portrait' },
                  { val: '9:16', label: '9:16 Story' },
                ] as Array<{ val: '1:1' | '16:9' | '4:5' | '9:16'; label: string }>).map((opt) => {
                  const active = aspectRatio === opt.val;
                  return (
                    <button
                      key={opt.val}
                      id={`aspect-btn-${opt.val.replace(/:/g, '-')}`}
                      onClick={() => {
                        setAspectRatio(opt.val);
                        // Auto-adjust resolution default
                        if (opt.val === '1:1') setResolution('1024x1024');
                        if (opt.val === '16:9') setResolution('1920x1080');
                        if (opt.val === '4:5') setResolution('1080x1350');
                        if (opt.val === '9:16') setResolution('1080x1920');
                      }}
                      style={{
                        padding: '6px 0', borderRadius: 6, fontSize: 11, fontWeight: 600,
                        fontFamily: brand.typography.bodyFont, cursor: 'pointer',
                        border: `1px solid ${active ? brand.colors.primary : 'var(--brand-surface-border)'}`,
                        backgroundColor: active ? brand.colors.primary : 'transparent',
                        color: active ? '#fff' : 'var(--brand-text-muted)',
                        transition: 'all 0.15s',
                      }}
                    >
                      {opt.val}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Resolution dropdown */}
            <div>
              <label className="label" htmlFor="resolution-select" style={{ fontSize: 11 }}>Output Resolution</label>
              <select
                id="resolution-select"
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                style={{
                  width: '100%', padding: '8px 10px', borderRadius: 8,
                  backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                  border: '1px solid var(--brand-surface-border)', fontSize: 12, outline: 'none',
                  fontFamily: brand.typography.monoFont,
                }}
              >
                <option value="512x512">512 × 512 px (Draft)</option>
                <option value="1024x1024">1024 × 1024 px (HD Standard)</option>
                <option value="1920x1080">1920 × 1080 px (FHD Landscape)</option>
                <option value="1080x1350">1080 × 1350 px (Portrait Instagram)</option>
                <option value="1080x1920">1080 × 1920 px (Mobile Reel)</option>
                <option value="2048x2048">2048 × 2048 px (UHD Pro)</option>
              </select>
            </div>

            {/* AI Generation Model selector */}
            <div>
              <label className="label" htmlFor="model-select" style={{ fontSize: 11 }}>AI Generation Model</label>
              <select
                id="model-select"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                style={{
                  width: '100%', padding: '8px 10px', borderRadius: 8,
                  backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                  border: '1px solid var(--brand-surface-border)', fontSize: 12, outline: 'none',
                  fontFamily: brand.typography.bodyFont,
                }}
              >
                <option value="flux">Flux (High Quality & Detail)</option>
                <option value="ideogram-v4-balanced">Ideogram v4 (Text-Dense & Balanced)</option>
                <option value="grok-imagine">Grok Imagine (Creative & Cinematic)</option>
                <option value="zimage">ZImage (Sleek Illustrations)</option>
                <option value="wan-image">Wan Image (Photorealistic & Artistic)</option>
                <option value="nanobanana-pro">Nanobanana Pro (Fast Drafts)</option>
              </select>
            </div>
          </div>

          {/* Trigger Generate Button */}
          <button
            id="btn-trigger-generation"
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="btn-primary"
            style={{
              padding: '12px', borderRadius: 10,
              fontSize: 14, fontWeight: 700,
              cursor: isGenerating || !prompt.trim() ? 'not-allowed' : 'pointer',
              opacity: isGenerating || !prompt.trim() ? 0.6 : 1,
              marginTop: 10,
            }}
          >
            {isGenerating ? '🔮 Rendering AI Canvas...' : '🔮 Synthesize Image'}
          </button>
        </aside>

        {/* Resize Handler */}
        <div
          onMouseDown={startResizing}
          style={{
            width: 6,
            cursor: 'col-resize',
            backgroundColor: 'transparent',
            borderRight: '1px solid var(--brand-surface-border)',
            zIndex: 10,
            transition: 'background-color 0.15s',
            marginRight: -3,
            marginLeft: -3,
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--brand-primary)44'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        />

        {/* ── CENTER WORKSPACE: Main View & Post-Processing ── */}
        <section
          style={{
            flex: 1,
            backgroundColor: 'var(--brand-background)',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
          }}
        >
          {/* Canvas Display Area */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
              position: 'relative',
              width: '100%',
            }}
          >
            {/* Generating State */}
            {isGenerating && (
              <div style={{ textAlign: 'center', maxWidth: 360, width: '100%', zIndex: 10 }}>
                {/* Glowing Spinner */}
                <div
                  style={{
                    width: 70, height: 70, borderRadius: '50%',
                    border: `4px solid ${brand.colors.surfaceBorder}`,
                    borderTopColor: brand.colors.primary,
                    margin: '0 auto 24px',
                    animation: 'spin 1s linear infinite',
                  }}
                />
                <style>{`
                  @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                  }
                  @keyframes pulse-glow {
                    0%, 100% { opacity: 0.2; transform: scale(1); }
                    50% { opacity: 0.6; transform: scale(1.05); }
                  }
                `}</style>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--brand-text-primary)', fontFamily: brand.typography.headingFont, marginBottom: 8 }}>
                  Generating Visual Asset
                </h3>
                {/* Progress bar */}
                <div style={{ width: '100%', height: 6, backgroundColor: 'var(--brand-surface-border)', borderRadius: 3, overflow: 'hidden', marginBottom: 12 }}>
                  <div style={{ width: `${generationProgress}%`, height: '100%', backgroundColor: brand.colors.primary, transition: 'width 0.2s' }} />
                </div>
                <p style={{ fontSize: 12, color: brand.colors.primary, fontFamily: brand.typography.monoFont, fontWeight: 600, margin: 0 }}>
                  {generationProgress}% · {generationStep}
                </p>
              </div>
            )}

            {/* Empty State */}
            {!isGenerating && !currentImage && (
              <div style={{ textAlign: 'center', maxWidth: 320, color: 'var(--brand-text-muted)' }}>
                <div style={{ fontSize: 44, marginBottom: 16 }}>🔮</div>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--brand-text-secondary)', marginBottom: 6 }}>
                  Studio Canvas Empty
                </h3>
                <p style={{ fontSize: 12, lineHeight: 1.6, marginBottom: 20 }}>
                  Type a prompt on the left, choose a style concept, and click Synthesize to create professional-quality graphics.
                </p>
                <div style={{ border: '1.5px dashed var(--brand-surface-border)', padding: '20px 16px', borderRadius: 12, backgroundColor: 'var(--brand-surface-elevated)' }}>
                  <p style={{ fontSize: 11.5, margin: '0 0 10px', color: 'var(--brand-text-secondary)', fontWeight: 600 }}>Or, upload an image from your device:</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          if (event.target?.result) {
                            setCurrentImage(event.target.result as string);
                            setOriginalImage(event.target.result as string);
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    style={{ fontSize: 11.5, width: '100%', cursor: 'pointer', fontFamily: brand.typography.bodyFont }}
                  />
                </div>
              </div>
            )}

            {/* Success Loaded Image State */}
            {!isGenerating && currentImage && (
              <div
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20,
                  maxWidth: '100%',
                }}
              >
                {/* Image frame */}
                {/* Image frame */}
                <div
                  style={{
                    position: 'relative',
                    borderRadius: 14,
                    boxShadow: '0 24px 72px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.06)',
                    overflow: 'hidden',
                    backgroundColor: isBgRemoved ? '#fff' : 'transparent',
                    backgroundImage: isBgRemoved
                      ? 'conic-gradient(#eee 0.25turn, #fff 0.25turn 0.5turn, #eee 0.5turn 0.75turn, #fff 0.75turn) 0 0/16px 16px'
                      : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s ease',
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    id="generated-studio-image"
                    src={currentImage}
                    alt="AI Generated Concept"
                    style={{
                      maxHeight: '340px',
                      maxWidth: '100%',
                      height: 'auto',
                      width: 'auto',
                      objectFit: 'contain',
                      filter: `${activeStyleFilter} ${isUpscaling ? 'blur(2px)' : ''}`,
                      transition: 'all 0.3s ease',
                      maskImage: isBgRemoved ? 'radial-gradient(circle, black 65%, transparent 100%)' : 'none',
                      WebkitMaskImage: isBgRemoved ? 'radial-gradient(circle, black 65%, transparent 100%)' : 'none',
                    }}
                  />

                  {/* Upscale Scanning Effect overlay */}
                  {isUpscaling && (
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: 'linear-gradient(to bottom, transparent 48%, rgba(160,128,96,0.3) 50%, transparent 52%)',
                      backgroundSize: '100% 200%',
                      animation: 'scan 1.2s linear infinite',
                    }} />
                  )}

                  <style>{`
                    @keyframes scan {
                      0% { background-position: 0% -100%; }
                      100% { background-position: 0% 100%; }
                    }
                  `}</style>
                </div>

                {/* Floating Metadata Overlay (Moved down outside the image frame) */}
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 8,
                  zIndex: 10,
                  marginTop: -6,
                }}>
                  <span style={{
                    backgroundColor: 'var(--brand-surface-elevated)',
                    border: '1px solid var(--brand-surface-border)',
                    padding: '4px 10px',
                    borderRadius: 6,
                    fontSize: 10.5,
                    fontWeight: 600,
                    fontFamily: brand.typography.monoFont,
                    color: 'var(--brand-text-secondary)',
                    boxShadow: 'var(--shadow-sm)',
                  }}>
                    Size: {upscaleLevel > 1 ? parseInt(resolution.split('x')[0])*2 : resolution.split('x')[0]} × {upscaleLevel > 1 ? parseInt(resolution.split('x')[1])*2 : resolution.split('x')[1]} px
                  </span>
                  <span style={{
                    backgroundColor: 'var(--brand-surface-elevated)',
                    border: '1px solid var(--brand-surface-border)',
                    padding: '4px 10px',
                    borderRadius: 6,
                    fontSize: 10.5,
                    fontWeight: 600,
                    fontFamily: brand.typography.monoFont,
                    color: 'var(--brand-text-secondary)',
                    boxShadow: 'var(--shadow-sm)',
                  }}>
                    Style: {selectedStyle.replace('-', ' ')}
                  </span>
                  <span style={{
                    backgroundColor: 'var(--brand-surface-elevated)',
                    border: '1px solid var(--brand-surface-border)',
                    padding: '4px 10px',
                    borderRadius: 6,
                    fontSize: 10.5,
                    fontWeight: 600,
                    fontFamily: brand.typography.monoFont,
                    color: 'var(--brand-text-secondary)',
                    boxShadow: 'var(--shadow-sm)',
                  }}>
                    Scale: {upscaleLevel}x {upscaleLevel > 1 && ' (HQ)'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* AI Controls Actions toolbar */}
          {currentImage && (
            <div
              style={{
                padding: '14px 24px',
                backgroundColor: 'var(--brand-surface-elevated)',
                borderTop: '1px solid var(--brand-surface-border)',
                borderBottom: '1px solid var(--brand-surface-border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {/* Background Removal */}
                <button
                  id="btn-remove-background"
                  onClick={toggleBgRemoval}
                  style={{
                    padding: '8px 14px', borderRadius: 8, fontSize: 12.5, fontWeight: 600,
                    cursor: 'pointer', fontFamily: brand.typography.bodyFont,
                    backgroundColor: isBgRemoved ? `${brand.colors.primary}1A` : 'var(--brand-background)',
                    color: isBgRemoved ? brand.colors.primaryDark : 'var(--brand-text-secondary)',
                    border: `1px solid ${isBgRemoved ? brand.colors.primary : 'var(--brand-surface-border)'}`,
                    transition: 'all 0.15s',
                  }}
                >
                  ✂️ {isBgRemoved ? 'Restore Background' : 'Remove Background'}
                </button>

                {/* Upscaling */}
                <button
                  id="btn-upscale-image"
                  onClick={handleUpscale}
                  disabled={isUpscaling}
                  style={{
                    padding: '8px 14px', borderRadius: 8, fontSize: 12.5, fontWeight: 600,
                    cursor: isUpscaling ? 'wait' : 'pointer', fontFamily: brand.typography.bodyFont,
                    backgroundColor: upscaleLevel > 1 ? `${brand.colors.primary}1A` : 'var(--brand-background)',
                    color: upscaleLevel > 1 ? brand.colors.primaryDark : 'var(--brand-text-secondary)',
                    border: `1px solid ${upscaleLevel > 1 ? brand.colors.primary : 'var(--brand-surface-border)'}`,
                    transition: 'all 0.15s',
                  }}
                >
                  {isUpscaling ? '⚡ Upscaling...' : upscaleLevel > 1 ? '✓ Upscaled 4K' : '⚡ Upscale Image (4x)'}
                </button>

                {/* Image Variations */}
                <button
                  id="btn-image-variations"
                  onClick={() => {
                    // Use the current image's prompt, or the prompt field value
                    // Find the active gallery item to grab its prompt if prompt field is empty
                    if (!prompt.trim()) {
                      const activeItem = gallery.find(item => item.url === currentImage);
                      if (activeItem) {
                        setPrompt(activeItem.prompt);
                        // Use a slight variation on the prompt to create a new result
                        const variationPrompt = activeItem.prompt + ', alternative variation, different composition';
                        fetch('/api/generate-image', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ prompt: variationPrompt, aspectRatio, style: selectedStyle, model: selectedModel }),
                        })
                          .then(res => res.json())
                          .then(data => {
                            if (data.imageUrl) {
                              const styleObj = IMAGE_STYLES.find((s) => s.id === selectedStyle);
                              const newItem: GalleryItem = {
                                id: `img-${Date.now()}`,
                                prompt: activeItem.prompt,
                                enhancedPrompt: variationPrompt,
                                style: selectedStyle,
                                aspectRatio,
                                resolution,
                                url: data.imageUrl,
                                isFavorite: false,
                                bgRemoved: false,
                                upscaled: false,
                                timestamp: new Date().toLocaleString(),
                              };
                              const updatedGallery = [newItem, ...gallery];
                              saveGalleryToStorage(updatedGallery);
                              setCurrentImage(data.imageUrl);
                              setOriginalImage(data.imageUrl);
                            }
                          })
                          .catch(err => console.error('Variation error:', err));
                      } else {
                        alert('Please enter a prompt first to generate variations.');
                      }
                      return;
                    }
                    handleGenerate();
                  }}
                  disabled={isGenerating}
                  title={!prompt.trim() ? 'Select an image from the gallery or enter a prompt first' : 'Generate a new variation of this image'}
                  style={{
                    padding: '8px 14px', borderRadius: 8, fontSize: 12.5, fontWeight: 600,
                    cursor: isGenerating ? 'wait' : 'pointer', fontFamily: brand.typography.bodyFont,
                    backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-secondary)',
                    border: '1px solid var(--brand-surface-border)',
                    opacity: isGenerating ? 0.6 : 1,
                    transition: 'all 0.15s',
                  }}
                >
                  {isGenerating ? '🌀 Generating...' : '🌀 Generate Variations'}
                </button>
              </div>

              {/* Downloads & Favorites */}
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <select
                  id="download-format-select"
                  onChange={(e) => triggerDownload(e.target.value)}
                  defaultValue=""
                  style={{
                    padding: '8px 12px', borderRadius: 8, fontSize: 12.5, fontWeight: 600,
                    backgroundColor: brand.colors.primary, color: '#fff', border: 'none',
                    fontFamily: brand.typography.bodyFont, cursor: 'pointer',
                  }}
                >
                  <option value="" disabled>↓ Export Image</option>
                  <option value="PNG">Export PNG</option>
                  <option value="JPG">Export JPG</option>
                  <option value="WebP">Export WebP</option>
                  <option value="SVG">Export SVG vector</option>
                  <option value="Transparent PNG">Export Transparent PNG</option>
                </select>
              </div>
            </div>
          )}

          {/* ── WORKFLOWS AND MOCKUPS INTEGRATIONS PANEL ── */}
          {currentImage && (
            <div style={{ padding: '24px' }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, fontFamily: brand.typography.headingFont, color: 'var(--brand-text-primary)', marginBottom: 12 }}>
                Unified Creative Pipelines (Live Previews)
              </h2>

              {/* Workflow tabs */}
              <div style={{ display: 'flex', borderBottom: '1px solid var(--brand-surface-border)', marginBottom: 20 }}>
                {([
                  { id: 'poster', label: 'Certificate Preview', icon: GraduationCap },
                  { id: 'resume', label: 'Resume Preview', icon: FileText },
                  { id: 'slide', label: 'Slide Presentation', icon: Presentation },
                  { id: 'reel', label: 'Mobile Reel/Video', icon: Smartphone },
                  { id: 'social', label: 'Social Publish Feed', icon: Share2 },
                ] as const).map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      id={`workflow-tab-${tab.id}`}
                      onClick={() => setIntegrationTab(tab.id)}
                      style={{
                        padding: '10px 16px', fontSize: 12.5, fontWeight: 600,
                        border: 'none', cursor: 'pointer', backgroundColor: 'transparent',
                        fontFamily: brand.typography.bodyFont,
                        color: integrationTab === tab.id ? brand.colors.primaryDark : 'var(--brand-text-muted)',
                        borderBottom: `2px solid ${integrationTab === tab.id ? brand.colors.primary : 'transparent'}`,
                        transition: 'all 0.15s',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Icon size={14} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab Previews content */}
              <div style={{ backgroundColor: 'var(--brand-surface-elevated)', border: '1px solid var(--brand-surface-border)', borderRadius: 12, padding: 20 }}>
                
                {/* 1. Certificate preview */}
                {integrationTab === 'poster' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 24, alignItems: 'center' }}>
                    <div style={{ padding: 12, borderRight: '1px solid var(--brand-surface-border)' }}>
                      <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--brand-text-primary)', marginBottom: 6 }}>
                        Certificate Background Layer
                      </h3>
                      <p style={{ fontSize: 12, color: 'var(--brand-text-secondary)', lineHeight: 1.5, marginBottom: 14 }}>
                        Embed this visual directly as the background image for your official credential templates.
                      </p>
                      <button
                        id="btn-confirm-use-certificate"
                        onClick={() => {
                          window.location.href = `/dashboard/posters?bgOverride=${encodeURIComponent(currentImage)}`;
                        }}
                        className="btn-primary"
                        style={{ fontSize: 12.5, padding: '8px 16px' }}
                      >
                        Launch in Poster Studio →
                      </button>
                    </div>
                    {/* Mock certificate */}
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', overflow: 'hidden' }}>
                      <PosterCanvas
                        data={{
                          recipientName: 'Alexandra Chen',
                          title: 'Certificate of Merit',
                          subtitle: 'INNOVATION LEADER',
                          bodyText: 'For outstanding achievements in creative technology and AI automated workflow design.',
                          issueDate: new Date().toLocaleDateString(),
                          courseName: 'Advanced Creative Automation Masterclass',
                          instructorName: 'Dr. Evelyn Vance',
                          verificationCode: 'EM-83726-AI',
                          bgOverride: currentImage || undefined,
                        }}
                        knobs={{
                          paddingX: 30,
                          paddingY: 30,
                          titleSize: 32,
                          subtitleSize: 14,
                          bodySize: 12,
                          nameSize: 22,
                          lineHeight: 1.4,
                          borderRadius: 12,
                          showBorder: true,
                          borderOpacity: 30,
                          showWatermark: true,
                          bgGradientAngle: 135,
                          bgBlur: 0,
                          bgDimOpacity: 10,
                        }}
                        aspectRatio={aspectRatio === '16:9' ? '16:9' : aspectRatio === '4:5' ? '4:5' : '1:1'}
                        scale={0.28}
                      />
                    </div>
                  </div>
                )}

                {/* 2. Resume preview */}
                {integrationTab === 'resume' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 24, alignItems: 'center' }}>
                    <div style={{ padding: 12, borderRight: '1px solid var(--brand-surface-border)' }}>
                      <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--brand-text-primary)', marginBottom: 6 }}>
                        Professional Profile Avatar
                      </h3>
                      <p style={{ fontSize: 12, color: 'var(--brand-text-secondary)', lineHeight: 1.5, marginBottom: 14 }}>
                        Save and attach this generated profile visual to your ATS-Optimized portfolio resume.
                      </p>
                      <button
                        id="btn-confirm-use-resume"
                        onClick={() => {
                          window.location.href = `/dashboard/resumes?photoUrl=${encodeURIComponent(currentImage)}`;
                        }}
                        className="btn-primary"
                        style={{ fontSize: 12.5, padding: '8px 16px' }}
                      >
                        Insert in Resume Builder →
                      </button>
                    </div>
                    {/* Mock resume section */}
                    <div style={{
                      width: '100%', borderRadius: 8, border: '1px solid #e8ecf4', backgroundColor: '#fff',
                      padding: 16, display: 'flex', gap: 14, alignItems: 'center', boxShadow: 'var(--shadow-sm)',
                    }}>
                      {/* Avatar circle */}
                      <div style={{
                        width: 60, height: 60, borderRadius: '50%',
                        backgroundImage: `url(${currentImage})`, backgroundSize: 'cover', backgroundPosition: 'center',
                        border: `2px solid ${brand.colors.primary}`, flexShrink: 0,
                      }} />
                      <div>
                        <h4 style={{ fontSize: 14, margin: '0 0 2px', color: '#1a1a2e', fontFamily: brand.typography.headingFont }}>Alexandra Chen</h4>
                        <span style={{ fontSize: 10, color: brand.colors.primaryDark, fontWeight: 600 }}>SENIOR DEVELOPER</span>
                        <p style={{ fontSize: 9, color: '#666', margin: '4px 0 0', lineHeight: 1.3 }}>
                          Results-driven engineer architecting high-performance creative pipelines at scale.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. Slide Presentation preview */}
                {integrationTab === 'slide' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 24, alignItems: 'center' }}>
                    <div style={{ padding: 12, borderRight: '1px solid var(--brand-surface-border)' }}>
                      <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--brand-text-primary)', marginBottom: 6 }}>
                        Presentation Slide Visual
                      </h3>
                      <p style={{ fontSize: 12, color: 'var(--brand-text-secondary)', lineHeight: 1.5, marginBottom: 14 }}>
                        Inject this image directly into slide templates to illustrate corporate slide points.
                      </p>
                      <button
                        onClick={() => triggerDownload('PNG')}
                        className="btn-secondary"
                        style={{ fontSize: 12.5, padding: '8px 16px' }}
                      >
                        ↓ Download slide-ready PNG
                      </button>
                    </div>
                    {/* Mock slide */}
                    <div style={{
                      aspectRatio: '16/9', width: '100%', borderRadius: 8, border: '1px solid var(--brand-surface-border)',
                      backgroundColor: '#1e293b', color: '#fff', display: 'flex', overflow: 'hidden',
                    }}>
                      <div style={{ flex: 1, padding: 16, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <span style={{ fontSize: 8, color: brand.colors.primaryLight, letterSpacing: '0.1em' }}>MODULE 04</span>
                        <h4 style={{ fontSize: 13, fontWeight: 800, margin: '4px 0 8px', color: '#fff' }}>The Future of AI and Classrooms</h4>
                        <ul style={{ margin: 0, paddingLeft: 10, fontSize: 8, color: '#cbd5e1', lineHeight: 1.5 }}>
                          <li>Volumetric 3D interactive learning assets</li>
                          <li>Personalized smart feedback loops</li>
                          <li>Adaptive real-time curriculum generation</li>
                        </ul>
                      </div>
                      <div style={{
                        width: '45%', backgroundImage: `url(${currentImage})`,
                        backgroundSize: 'cover', backgroundPosition: 'center',
                      }} />
                    </div>
                  </div>
                )}

                {/* 4. Mobile Reel preview */}
                {integrationTab === 'reel' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 24, alignItems: 'center' }}>
                    <div style={{ padding: 12, borderRight: '1px solid var(--brand-surface-border)' }}>
                      <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--brand-text-primary)', marginBottom: 6 }}>
                        Mobile Video/Reel Animator
                      </h3>
                      <p style={{ fontSize: 12, color: 'var(--brand-text-secondary)', lineHeight: 1.5, marginBottom: 14 }}>
                        Format and animate this asset into a vertical educational story reel complete with timeline audio beats.
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <button
                          id="btn-play-reel"
                          onClick={() => {
                            setIsPlayingReel(!isPlayingReel);
                            if (!isPlayingReel) setReelProgress(0);
                          }}
                          className="btn-secondary"
                          style={{ fontSize: 12.5, padding: '8px 16px', display: 'inline-flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}
                        >
                          {isPlayingReel ? '⏸ Pause Zoom Loop' : '▶ Play Zoom Loop'}
                        </button>
                        <button
                          id="btn-generate-video-reel"
                          onClick={handleGenerateVideo}
                          disabled={isGeneratingVideo}
                          className="btn-primary"
                          style={{ fontSize: 12.5, padding: '8px 16px', display: 'inline-flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}
                        >
                          {isGeneratingVideo ? '🔮 Animating Video...' : '🔮 Animate to Video'}
                        </button>
                      </div>
                    </div>
                    {/* Mock mobile reel screen */}
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                      <div style={{
                        width: 170, height: 280, borderRadius: 18, border: '6px solid #111', backgroundColor: '#000',
                        position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column',
                      }}>
                        {/* Status bar */}
                        <div style={{ position: 'absolute', top: 4, left: 0, right: 0, display: 'flex', justifyContent: 'space-between', padding: '0 10px', fontSize: 7, color: '#fff', zIndex: 10 }}>
                          <span>9:41</span>
                          <span>🔋 100%</span>
                        </div>

                        {/* Video body (play real video if generated, otherwise slow zoom effect on image) */}
                        {generatedVideoUrl ? (
                          <video
                            src={generatedVideoUrl}
                            autoPlay
                            loop
                            muted
                            playsInline
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                            }}
                          />
                        ) : (
                          <div style={{
                            flex: 1,
                            backgroundImage: `url(${currentImage})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            transform: isPlayingReel ? `scale(${1 + reelProgress / 400})` : 'scale(1)',
                            transition: 'transform 0.1s linear',
                          }} />
                        )}

                        {/* Video elements overlay */}
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 60%, rgba(0,0,0,0.6) 100%)', zIndex: 2 }} />

                        {/* Text and music info overlay */}
                        <div style={{ position: 'absolute', bottom: 10, left: 10, right: 10, color: '#fff', zIndex: 3, display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <span style={{ fontSize: 8, fontWeight: 700 }}>@edsphere_app</span>
                          <p style={{ fontSize: 7, margin: 0, color: '#eee', lineHeight: 1.2 }}>Enhancing modern learning structures dynamically. 💡</p>
                          <span style={{ fontSize: 6.5, color: '#aaa' }}>🎵 Original Audio · Future Beats</span>
                        </div>

                        {/* Video timeline scrubber */}
                        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, backgroundColor: 'rgba(255,255,255,0.3)', zIndex: 5 }}>
                          <div style={{ width: `${reelProgress}%`, height: '100%', backgroundColor: brand.colors.primary }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. Social Publisher preview */}
                {integrationTab === 'social' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 24 }}>
                    <div style={{ padding: 12, borderRight: '1px solid var(--brand-surface-border)' }}>
                      <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--brand-text-primary)', marginBottom: 6 }}>
                        Direct Social Publisher
                      </h3>
                      <p style={{ fontSize: 12, color: 'var(--brand-text-secondary)', lineHeight: 1.5, marginBottom: 14 }}>
                        Schedule and publish this visual directly to social networks from EdSphere.
                      </p>

                      {/* Select Platform */}
                      <label className="label" htmlFor="platform-select" style={{ fontSize: 11 }}>Choose Platform</label>
                      <select
                        id="platform-select"
                        value={socialPlatform}
                        onChange={(e) => setSocialPlatform(e.target.value as any)}
                        style={{
                          width: '100%', padding: '6px 8px', borderRadius: 6, marginBottom: 12,
                          backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                          border: '1px solid var(--brand-surface-border)', fontSize: 12, outline: 'none',
                        }}
                      >
                        <option value="linkedin">LinkedIn Profile</option>
                        <option value="twitter">Twitter / X Post</option>
                        <option value="instagram">Instagram Feed</option>
                      </select>

                      {/* Caption Input */}
                      <label className="label" htmlFor="caption-textarea" style={{ fontSize: 11 }}>Post Description</label>
                      <textarea
                        id="caption-textarea"
                        rows={2}
                        value={socialCaption}
                        onChange={(e) => setSocialCaption(e.target.value)}
                        style={{
                          width: '100%', padding: '8px 10px', borderRadius: 8, marginBottom: 14,
                          backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                          border: '1px solid var(--brand-surface-border)', fontSize: 12, outline: 'none',
                          resize: 'none',
                        }}
                      />

                      {/* AI Voiceover Generator */}
                      <button
                        id="btn-generate-voiceover"
                        onClick={() => handleGenerateAudio(socialCaption)}
                        disabled={isGeneratingAudio || !socialCaption.trim()}
                        className="btn-secondary"
                        style={{ width: '100%', padding: '8px', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 10 }}
                      >
                        {isGeneratingAudio ? '🔊 Synthesizing Voice...' : '🔊 Generate AI Voiceover'}
                      </button>

                      <button
                        id="btn-publish-social"
                        onClick={handlePublish}
                        disabled={isPublishing}
                        className="btn-primary"
                        style={{ width: '100%', padding: '10px', fontSize: 12.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                      >
                        {isPublishing ? (
                          'Publishing...'
                        ) : publishSuccess ? (
                          <>✓ Post Published!</>
                        ) : (
                          <>
                            <Send size={14} />
                            <span>Publish to Social Network Now</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Mock Social Feed Post */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--brand-text-muted)' }}>LIVE POST PREVIEW</span>
                      <div style={{
                        borderRadius: 10, border: '1px solid #e2e8f0', backgroundColor: '#fff',
                        padding: 14, boxShadow: 'var(--shadow-sm)', color: '#334155',
                      }}>
                        {/* Header */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                          <div style={{ width: 34, height: 34, borderRadius: '50%', backgroundColor: brand.colors.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: '#fff' }}>
                            👤
                          </div>
                          <div>
                            <h5 style={{ fontSize: 12, margin: 0, fontWeight: 700, color: '#1e293b' }}>Alexandra Chen</h5>
                            <span style={{ fontSize: 9, color: '#64748b' }}>EdSphere Creative Lead · Just now</span>
                          </div>
                        </div>
                        {/* Caption */}
                        <p style={{ fontSize: 11, margin: '0 0 10px', lineHeight: 1.4, color: '#334155' }}>{socialCaption}</p>
                        {/* Image attachment */}
                        <div style={{
                          borderRadius: 6, border: '1px solid #f1f5f9', overflow: 'hidden',
                          backgroundImage: `url(${currentImage})`, backgroundSize: 'cover', backgroundPosition: 'center',
                          aspectRatio: aspectRatio === '16:9' ? '16/9' : aspectRatio === '9:16' ? '9/16' : '1/1',
                          width: '100%', maxHeight: 180,
                        }} />
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}

          {/* Published social feed history */}
          {socialFeed.length > 0 && (
            <div style={{ padding: '0 24px 24px' }}>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--brand-text-secondary)', marginBottom: 10 }}>
                Social Publication Log ({socialFeed.length})
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
                {socialFeed.map((post) => (
                  <div key={post.id} style={{ display: 'flex', gap: 10, padding: 10, borderRadius: 8, border: '1px solid var(--brand-surface-border)', backgroundColor: 'var(--brand-surface-elevated)' }}>
                    <div style={{ width: 50, height: 50, borderRadius: 4, backgroundImage: `url(${post.imageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', flexShrink: 0 }} />
                    <div style={{ overflow: 'hidden' }}>
                      <span style={{ fontSize: 10, textTransform: 'uppercase', color: brand.colors.primaryDark, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Send size={10} />
                        {post.platform}
                      </span>
                      <p style={{ fontSize: 11, margin: '2px 0 4px', color: 'var(--brand-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {post.caption}
                      </p>
                      <span style={{ fontSize: 9, color: 'var(--brand-text-muted)', fontFamily: brand.typography.monoFont }}>{post.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── GALLERY & SAVED ASSETS BROWSER ── */}
          <footer
            style={{
              marginTop: 'auto',
              borderTop: '1px solid var(--brand-surface-border)',
              backgroundColor: 'var(--brand-surface-elevated)',
              padding: '20px 24px',
            }}
          >
            {/* Filter toolbar */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, fontFamily: brand.typography.headingFont, color: 'var(--brand-text-primary)', margin: 0 }}>
                  My Creative Library Gallery
                </h3>
                <label
                  htmlFor="gallery-image-upload"
                  className="btn-secondary"
                  style={{
                    padding: '5px 12px',
                    fontSize: 11.5,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    margin: 0,
                    borderRadius: 8,
                  }}
                >
                  <span>📤</span> Upload Image
                </label>
                <input
                  id="gallery-image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleGalleryImageUpload}
                  style={{ display: 'none' }}
                />
              </div>

              {/* Collections switcher tabs */}
              <div
                style={{
                  display: 'flex', gap: 4, padding: 3,
                  backgroundColor: 'var(--brand-background)',
                  border: '1px solid var(--brand-surface-border)',
                  borderRadius: 8,
                }}
              >
                {['All', 'Favorites', 'Canva', 'Certificates', 'Resumes', 'Social'].map((collection) => (
                  <button
                    key={collection}
                    id={`collection-tab-${collection.toLowerCase()}`}
                    onClick={() => setSelectedCollection(collection)}
                    style={{
                      padding: '4px 10px', borderRadius: 5, fontSize: 11, fontWeight: 600,
                      border: 'none', cursor: 'pointer', fontFamily: brand.typography.bodyFont,
                      backgroundColor: selectedCollection === collection ? brand.colors.primary : 'transparent',
                      color: selectedCollection === collection ? '#fff' : 'var(--brand-text-muted)',
                      transition: 'all 0.15s',
                    }}
                  >
                    {collection}
                  </button>
                ))}
              </div>

              {/* Search bar input */}
              <input
                id="gallery-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search gallery prompts..."
                style={{
                  padding: '6px 12px', borderRadius: 8,
                  border: '1px solid var(--brand-surface-border)',
                  backgroundColor: 'var(--brand-background)',
                  color: 'var(--brand-text-primary)',
                  fontSize: 12, outline: 'none', width: 200,
                  fontFamily: brand.typography.bodyFont,
                }}
              />
            </div>

            {/* Gallery Grid */}
            {selectedCollection === 'Canva' ? (
              loadingCanva ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 12 }}>
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div
                      key={i}
                      className="poster-pulse"
                      style={{
                        width: '100%',
                        aspectRatio: '1/1',
                        borderRadius: 10,
                        backgroundColor: 'var(--brand-surface-border)',
                      }}
                    />
                  ))}
                  <style dangerouslySetInnerHTML={{ __html: `
                    @keyframes poster-pulse {
                      0%, 100% { opacity: 0.6; }
                      50% { opacity: 0.35; }
                    }
                    .poster-pulse {
                      animation: poster-pulse 1.5s infinite ease-in-out;
                    }
                  `}} />
                </div>
              ) : canvaError ? (
                <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--brand-error)', fontSize: 12.5 }}>
                  {canvaError}
                </div>
              ) : filteredCanvaImages.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--brand-text-muted)', fontSize: 12.5 }}>
                  No Canva images found matching "{searchQuery}"
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                    gap: 12,
                  }}
                >
                  <style dangerouslySetInnerHTML={{ __html: `
                    .canva-card {
                      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
                    }
                    .canva-card:hover {
                      transform: translateY(-2px) scale(1.03);
                      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                    }
                    .canva-card:active {
                      transform: translateY(0) scale(0.98);
                    }
                  `}} />
                  {filteredCanvaImages.map((item) => {
                    const proxiedUrl = `/api/proxy-image?url=${encodeURIComponent(item.thumbnailUrl)}`;
                    const active = currentImage === proxiedUrl || currentImage === item.thumbnailUrl;

                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          setCurrentImage(proxiedUrl);
                          setOriginalImage(proxiedUrl);
                          setIsBgRemoved(false);
                          setUpscaleLevel(1);
                          setPrompt(`Canva Background: ${item.name}`);
                          setSelectedStyle('minimalist');
                        }}
                        className="canva-card"
                        style={{
                          borderRadius: 10,
                          border: `2px solid ${active ? brand.colors.primary : 'var(--brand-surface-border)'}`,
                          backgroundColor: 'var(--brand-surface-elevated)',
                          overflow: 'hidden',
                          cursor: 'pointer',
                          position: 'relative',
                          aspectRatio: '1/1',
                          transition: 'all 0.18s',
                          boxShadow: active ? '0 8px 20px rgba(0,0,0,0.1)' : 'none',
                        }}
                      >
                        <div
                          style={{
                            width: '100%',
                            height: '100%',
                            backgroundImage: `url(${item.thumbnailUrl})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            backgroundColor: 'var(--brand-surface-border)',
                          }}
                        />

                        <div
                          style={{
                            position: 'absolute',
                            top: 6,
                            left: 6,
                            background: 'linear-gradient(135deg, #00C4CC, #7D2AE8)',
                            color: '#fff',
                            borderRadius: 4,
                            fontSize: 8,
                            fontWeight: 800,
                            padding: '2px 5px',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                          }}
                        >
                          CANVA
                        </div>

                        <div
                          style={{
                            position: 'absolute',
                            bottom: 4,
                            left: 4,
                            right: 4,
                            backgroundColor: 'rgba(0,0,0,0.65)',
                            color: '#fff',
                            borderRadius: 4,
                            fontSize: 8,
                            padding: '2px 4px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontFamily: brand.typography.monoFont,
                          }}
                        >
                          <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '100%' }}>
                            {item.name}
                          </span>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )
            ) : filteredGallery.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--brand-text-muted)', fontSize: 12.5 }}>
                No images found in "{selectedCollection}" matching "{searchQuery}"
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                  gap: 12,
                }}
              >
                {filteredGallery.map((item) => {
                  const active = currentImage === item.url;
                  const isCanvaItem = (item as any).isCanva;
                  const displayUrl = isCanvaItem ? (item as any).rawThumbnailUrl : item.url;

                  return (
                    <div
                      key={item.id}
                      onClick={() => selectGalleryItem(item)}
                      style={{
                        borderRadius: 10,
                        border: `2px solid ${active ? brand.colors.primary : 'var(--brand-surface-border)'}`,
                        backgroundColor: 'var(--brand-background)',
                        overflow: 'hidden', cursor: 'pointer',
                        position: 'relative',
                        aspectRatio: '1/1',
                        transition: 'all 0.18s',
                        boxShadow: active ? '0 8px 20px rgba(0,0,0,0.1)' : 'none',
                      }}
                      onMouseEnter={(e) => {
                        if (!active) e.currentTarget.style.borderColor = brand.colors.primaryLight;
                      }}
                      onMouseLeave={(e) => {
                        if (!active) e.currentTarget.style.borderColor = 'var(--brand-surface-border)';
                      }}
                    >
                      {/* Image cover background */}
                      <div
                        style={{
                          width: '100%', height: '100%',
                          backgroundImage: `url(${displayUrl})`,
                          backgroundSize: 'cover', backgroundPosition: 'center',
                          filter: IMAGE_STYLES.find((s) => s.id === item.style)?.filter || '',
                        }}
                      />

                      {/* Small action button overlays */}
                      <div
                        style={{
                          position: 'absolute', top: 6, right: 6, left: 6,
                          display: 'flex', justifyContent: 'space-between',
                          opacity: 0.85, zIndex: 5,
                        }}
                      >
                        {/* Favorite button / Canva Badge */}
                        {!isCanvaItem ? (
                          <button
                            onClick={(e) => toggleFavorite(item.id, e)}
                            style={{
                              border: 'none', backgroundColor: 'rgba(255,255,255,0.85)',
                              width: 22, height: 22, borderRadius: '50%',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 10, cursor: 'pointer', outline: 'none',
                            }}
                          >
                            {item.isFavorite ? '❤️' : '🖤'}
                          </button>
                        ) : (
                          <div style={{
                            background: 'linear-gradient(135deg, #00C4CC, #7D2AE8)',
                            color: '#fff',
                            borderRadius: 4,
                            fontSize: 7,
                            fontWeight: 800,
                            padding: '2px 4px',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                          }}>
                            CANVA
                          </div>
                        )}

                        {/* Delete button (hidden for Canva) */}
                        {!isCanvaItem && (
                          <button
                            onClick={(e) => deleteGalleryItem(item.id, e)}
                            style={{
                              border: 'none', backgroundColor: 'rgba(255,255,255,0.85)',
                              width: 22, height: 22, borderRadius: '50%',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 10, cursor: 'pointer', outline: 'none',
                            }}
                          >
                            🗑️
                          </button>
                        )}
                      </div>

                      {/* Aspect Ratio text label overlay at bottom */}
                      <div
                        style={{
                          position: 'absolute', bottom: 4, left: 4, right: 4,
                          backgroundColor: 'rgba(0,0,0,0.65)', color: '#fff',
                          borderRadius: 4, fontSize: 8, padding: '2px 4px',
                          display: 'flex', justifyContent: 'space-between',
                          fontFamily: brand.typography.monoFont,
                        }}
                      >
                        <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '100%' }}>
                          {item.prompt}
                        </span>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </footer>

        </section>

      </div>
    </div>
  );
}
