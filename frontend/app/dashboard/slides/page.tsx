'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useBrand } from '@/context/BrandContext';
import { useAuth } from '@/context/AuthContext';
import { workspaceService } from '@/services/workspaceService';
import { FileText, Download, Wand2, Plus, GripVertical, Settings2, Upload, Loader2, Presentation, Save, Trash2, Edit3, Bookmark, Check, BookMarked } from 'lucide-react';
import { slideService, SlidePresentation, SlideItem } from '@/services/slideService';
import SlideCard from '@/components/slides/SlideCard';
import pptxgen from 'pptxgenjs';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export interface SavedDeck {
  id: string;
  presentationTitle: string;
  presentation: SlidePresentation;
  theme: {
    bgColor: string;
    accentColor: string;
    textColor: string;
    fontFamily: string;
  };
  createdAt: string;
}

export default function SlideStudioPage() {
  const { brand } = useBrand();
  const { user } = useAuth();

  // Navigation Tab State
  const [activeTab, setActiveTab] = useState<'create' | 'saved'>('create');

  // Input State
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  
  // Config State
  const [slideCount, setSlideCount] = useState('Auto');
  const [tone, setTone] = useState('Professional');
  const [apiKey, setApiKey] = useState('');
  const [bgColor, setBgColor] = useState('#1a1a2e');
  const [accentColor, setAccentColor] = useState('#6c47ff');
  const [fontFamily, setFontFamily] = useState('Inter, sans-serif');
  const [textColor, setTextColor] = useState('#ffffff');

  // Generation & Saved State
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [presentation, setPresentation] = useState<SlidePresentation | null>(null);
  const [currentDeckId, setCurrentDeckId] = useState<string | null>(null);
  const [savedDecks, setSavedDecks] = useState<SavedDeck[]>([]);
  
  // Notification State
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3500);
  };
  
  const deckRef = useRef<HTMLDivElement>(null);

  // User-scoped LocalStorage Key
  const userStorageKey = user ? `edsphere_saved_slides_${user.id}` : 'edsphere_saved_slides_guest';

  // Load saved decks from MongoDB backend & user-scoped LocalStorage
  const loadUserDecks = useCallback(async () => {
    let localDecks: SavedDeck[] = [];
    try {
      const stored = localStorage.getItem(userStorageKey);
      if (stored) {
        localDecks = JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to load local saved decks:', e);
    }

    try {
      const backendAssets = await workspaceService.getAssets();
      const slideAssets = backendAssets.filter((a: any) => a.assetType === 'slide');
      if (slideAssets.length > 0) {
        const remoteDecks: SavedDeck[] = slideAssets.map((a: any) => ({
          id: a._id,
          presentationTitle: a.name || a.payload.presentationTitle,
          presentation: a.payload.presentation || a.payload,
          theme: a.payload.theme || { bgColor: '#1a1a2e', accentColor: '#6c47ff', textColor: '#ffffff', fontFamily: 'Inter, sans-serif' },
          createdAt: new Date(a.updatedAt || a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        }));
        setSavedDecks(remoteDecks);
        localStorage.setItem(userStorageKey, JSON.stringify(remoteDecks));
        return;
      }
    } catch {
      // Degrade to local decks if backend fetch fails
    }

    setSavedDecks(localDecks);
  }, [userStorageKey]);

  useEffect(() => {
    loadUserDecks();
  }, [loadUserDecks]);

  // Sync saved decks to user-scoped localStorage
  const persistSavedDecks = (decks: SavedDeck[]) => {
    setSavedDecks(decks);
    try {
      localStorage.setItem(userStorageKey, JSON.stringify(decks));
    } catch (e) {
      console.error('Failed to save decks:', e);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setSelectedFile(file);
    setIsExtracting(true);
    setError('');

    try {
      const extracted = await slideService.extractTextFromFile(file);
      setInputText(extracted);
      showNotification('success', 'File text extracted successfully.');
    } catch (err: any) {
      const msg = err.message || 'Failed to extract text from file';
      setError(msg);
      showNotification('error', msg);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleGenerate = async () => {
    if (!inputText.trim()) {
      setError('Please provide some text or upload a document first.');
      return;
    }

    setIsGenerating(true);
    setError('');
    setCurrentDeckId(null);

    try {
      const result = await slideService.generateSlides(inputText, { slideCount, tone, apiKey });
      setPresentation(result);
      showNotification('success', 'Presentation generated successfully!');
    } catch (err: any) {
      const msg = err.message || 'Failed to generate slides';
      setError(msg);
      showNotification('error', msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSlideUpdate = (index: number, updatedSlide: SlideItem) => {
    if (!presentation) return;
    const newSlides = [...presentation.slides];
    newSlides[index] = updatedSlide;
    setPresentation({ ...presentation, slides: newSlides });
  };

  // SAVE DECK TO USER BACKEND WORKSPACE
  const handleSaveDeck = async () => {
    if (!presentation) return;

    const deckId = currentDeckId || `deck_${Date.now()}`;
    const newDeck: SavedDeck = {
      id: deckId,
      presentationTitle: presentation.presentationTitle,
      presentation,
      theme: { bgColor, accentColor, textColor, fontFamily },
      createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };

    try {
      const savedAsset = await workspaceService.saveAsset({
        id: currentDeckId ? currentDeckId : undefined,
        assetType: 'slide',
        name: presentation.presentationTitle,
        payload: newDeck
      });
      if (savedAsset && savedAsset._id) {
        newDeck.id = savedAsset._id;
      }
    } catch (e) {
      console.warn('Backend save failed, saved locally:', e);
    }

    const existingIndex = savedDecks.findIndex(d => d.id === deckId || d.id === newDeck.id);
    let updatedList: SavedDeck[];

    if (existingIndex >= 0) {
      updatedList = [...savedDecks];
      updatedList[existingIndex] = newDeck;
    } else {
      updatedList = [newDeck, ...savedDecks];
    }

    setCurrentDeckId(newDeck.id);
    persistSavedDecks(updatedList);
    showNotification('success', 'Presentation saved to your workspace!');
  };

  // LOAD DECK FOR EDITING/PREVIEWING
  const handleLoadDeck = (deck: SavedDeck) => {
    setPresentation(deck.presentation);
    setBgColor(deck.theme.bgColor);
    setAccentColor(deck.theme.accentColor);
    setTextColor(deck.theme.textColor);
    setFontFamily(deck.theme.fontFamily);
    setCurrentDeckId(deck.id);
    showNotification('success', `Loaded "${deck.presentationTitle}"`);
  };

  // DELETE DECK FROM BACKEND WORKSPACE
  const handleDeleteDeck = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await workspaceService.deleteAsset(id);
    } catch {
      // Ignore backend delete failure for local-only items
    }
    const updated = savedDecks.filter(d => d.id !== id);
    persistSavedDecks(updated);
    if (currentDeckId === id) {
      setCurrentDeckId(null);
    }
    showNotification('success', 'Presentation removed.');
  };

  // PPTX EXPORT
  const exportPPTX = (targetPresentation?: SlidePresentation, targetTheme?: SavedDeck['theme']) => {
    const presToExport = targetPresentation || presentation;
    const themeToUse = targetTheme || { bgColor, accentColor, textColor, fontFamily };

    if (!presToExport) return;
    
    const pres = new pptxgen();
    pres.author = 'EdSphere';
    pres.company = 'EdSphere';
    pres.title = presToExport.presentationTitle;

    presToExport.slides.forEach((slide) => {
      const slideObj = pres.addSlide();
      slideObj.background = { color: themeToUse.bgColor.replace('#', '') };

      if (slide.type === 'title' || slide.type === 'closing') {
        slideObj.addText(slide.title, {
          x: 1, y: 2, w: 8, h: 1.5,
          fontSize: 44, color: themeToUse.accentColor.replace('#', ''), bold: true, align: 'center', fontFace: themeToUse.fontFamily.split(',')[0]
        });
        if (slide.subtitle) {
          slideObj.addText(slide.subtitle, {
            x: 1, y: 3.5, w: 8, h: 1,
            fontSize: 24, color: themeToUse.textColor.replace('#', ''), align: 'center', fontFace: themeToUse.fontFamily.split(',')[0]
          });
        }
      } else if (slide.type === 'stat') {
        slideObj.addText(slide.statValue || '+85%', {
          x: 0.8, y: 1.5, w: 4, h: 2,
          fontSize: 60, color: themeToUse.accentColor.replace('#', ''), bold: true, align: 'center', fontFace: themeToUse.fontFamily.split(',')[0]
        });
        slideObj.addText(slide.title, {
          x: 5, y: 1.8, w: 4.5, h: 1,
          fontSize: 28, color: themeToUse.textColor.replace('#', ''), bold: true, fontFace: themeToUse.fontFamily.split(',')[0]
        });
        if (slide.subtitle) {
          slideObj.addText(slide.subtitle, {
            x: 5, y: 2.8, w: 4.5, h: 1.5,
            fontSize: 18, color: themeToUse.textColor.replace('#', ''), fontFace: themeToUse.fontFamily.split(',')[0]
          });
        }
      } else if (slide.type === 'quote') {
        slideObj.addText(`"${slide.subtitle || slide.title}"`, {
          x: 1, y: 1.8, w: 8, h: 2,
          fontSize: 24, color: themeToUse.textColor.replace('#', ''), italic: true, align: 'center', fontFace: themeToUse.fontFamily.split(',')[0]
        });
        if (slide.quoteAuthor) {
          slideObj.addText(`— ${slide.quoteAuthor}`, {
            x: 1, y: 4, w: 8, h: 0.8,
            fontSize: 16, color: themeToUse.accentColor.replace('#', ''), bold: true, align: 'center', fontFace: themeToUse.fontFamily.split(',')[0]
          });
        }
      } else if (slide.type === 'content') {
        slideObj.addText(slide.title, {
          x: 0.5, y: 0.5, w: 9, h: 1,
          fontSize: 32, color: themeToUse.accentColor.replace('#', ''), bold: true, fontFace: themeToUse.fontFamily.split(',')[0]
        });
        
        if (slide.bullets && slide.bullets.length > 0) {
          slideObj.addText(
            slide.bullets.map(b => ({ text: b, options: { bullet: true } })),
            { x: 0.5, y: 1.8, w: 9, h: 3.5, fontSize: 20, color: themeToUse.textColor.replace('#', ''), fontFace: themeToUse.fontFamily.split(',')[0], lineSpacing: 32 }
          );
        }
      }

      if (slide.speakerNotes) {
        slideObj.addNotes(slide.speakerNotes);
      }
    });

    pres.writeFile({ fileName: `${presToExport.presentationTitle.replace(/\s+/g, '_')}.pptx` });
  };

  // PDF EXPORT
  const exportPDF = async () => {
    if (!presentation || !deckRef.current) return;
    
    const slideElements = deckRef.current.querySelectorAll('.slide-card');
    if (slideElements.length === 0) return;

    const pdf = new jsPDF('l', 'px', [1920, 1080]);
    
    for (let i = 0; i < slideElements.length; i++) {
      const el = slideElements[i] as HTMLElement;
      const canvas = await html2canvas(el, { scale: 2 });
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      
      if (i > 0) pdf.addPage([1920, 1080], 'l');
      pdf.addImage(imgData, 'JPEG', 0, 0, 1920, 1080);
    }

    pdf.save(`${presentation.presentationTitle.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: 'var(--brand-background)' }}>
      {/* ── LEFT PANEL: CONFIG & SAVED LIST ── */}
      <aside
        style={{
          width: 340, backgroundColor: 'var(--brand-surface)', borderRight: '1px solid var(--brand-surface-border)',
          display: 'flex', flexDirection: 'column', zIndex: 20,
        }}
      >
        <header style={{ padding: '24px 20px 16px', borderBottom: '1px solid var(--brand-surface-border)' }}>
          <h1 style={{ fontFamily: brand.typography.headingFont, fontSize: 22, fontWeight: 600, color: 'var(--brand-text-primary)', letterSpacing: '-0.02em', marginBottom: 16 }}>
            Slide Studio
          </h1>

          {/* TAB SWITCHER */}
          <div style={{ display: 'flex', gap: 6, backgroundColor: 'var(--brand-background)', padding: 4, borderRadius: 8 }}>
            <button
              onClick={() => setActiveTab('create')}
              title="Create Presentation"
              style={{
                flex: 1, padding: '8px 12px', borderRadius: 6, border: 'none', cursor: 'pointer',
                backgroundColor: activeTab === 'create' ? 'var(--brand-surface)' : 'transparent',
                color: activeTab === 'create' ? 'var(--brand-text-primary)' : 'var(--brand-text-muted)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.2s'
              }}
            >
              <Wand2 size={16} />
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              title={`Library (${savedDecks.length})`}
              style={{
                flex: 1, padding: '8px 12px', borderRadius: 6, border: 'none', cursor: 'pointer',
                backgroundColor: activeTab === 'saved' ? 'var(--brand-surface)' : 'transparent',
                color: activeTab === 'saved' ? 'var(--brand-text-primary)' : 'var(--brand-text-muted)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s'
              }}
            >
              <BookMarked size={16} />
            </button>
          </div>
        </header>

        {activeTab === 'create' ? (
          <div style={{ padding: '20px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
            
            {/* Source Material */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p className="section-overline" style={{ fontSize: 10 }}>Source Material</p>
              
              <label 
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  padding: '24px 16px', border: '2px dashed var(--brand-surface-border)', borderRadius: 12,
                  cursor: 'pointer', backgroundColor: 'var(--brand-surface-elevated)', transition: 'border-color 0.2s',
                  textAlign: 'center',
                }}
              >
                <input type="file" accept=".txt,.pdf,.docx" style={{ display: 'none' }} onChange={handleFileUpload} />
                {isExtracting ? <Loader2 className="animate-spin" size={24} color="var(--brand-text-secondary)" /> : <Upload size={24} color="var(--brand-text-secondary)" />}
                <span style={{ marginTop: 12, fontSize: 13, fontWeight: 600, color: 'var(--brand-text-primary)' }}>
                  {selectedFile ? selectedFile.name : 'Upload PDF, DOCX, or TXT'}
                </span>
                <span style={{ marginTop: 4, fontSize: 11, color: 'var(--brand-text-muted)' }}>Or paste text below</span>
              </label>

              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste article, notes, or raw content here..."
                style={{
                  width: '100%', height: 120, padding: 12, borderRadius: 8, border: '1px solid var(--brand-surface-border)',
                  backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)', fontSize: 12, outline: 'none', resize: 'none', fontFamily: brand.typography.bodyFont
                }}
              />
            </div>

            {/* Configuration */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p className="section-overline" style={{ fontSize: 10 }}>Generation Settings</p>
              
              <div>
                <label className="label">Slide Count</label>
                <select className="select-input" value={slideCount} onChange={(e) => setSlideCount(e.target.value)}>
                  <option value="Auto">Auto (AI decides)</option>
                  <option value="5">5 Slides</option>
                  <option value="10">10 Slides</option>
                  <option value="15">15 Slides</option>
                </select>
              </div>

              <div>
                <label className="label">Presentation Tone</label>
                <select className="select-input" value={tone} onChange={(e) => setTone(e.target.value)}>
                  <option value="Professional">Professional & Corporate</option>
                  <option value="Academic">Academic & Educational</option>
                  <option value="Creative">Creative & Engaging</option>
                  <option value="Simple">Simple & Concise</option>
                </select>
              </div>
            </div>

            {/* Graphic Design Theme Presets */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <p className="section-overline" style={{ fontSize: 10, margin: 0 }}>Graphic Design Presets</p>
                <span style={{ fontSize: 10, color: 'var(--brand-primary)', fontWeight: 700 }}>Data Studio Inspired</span>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
                {[
                  { name: 'Slate Dark', bg: '#0D1117', accent: '#38BDF8', text: '#F0F6FC', font: 'Inter, sans-serif' },
                  { name: 'Midnight Gold', bg: '#111827', accent: '#EAB308', text: '#F9FAFB', font: 'Sora, sans-serif' },
                  { name: 'Organic Emerald', bg: '#064E3B', accent: '#A7F3D0', text: '#ECFDF5', font: 'Poppins, sans-serif' },
                  { name: 'Cyber Glow', bg: '#1E1B4B', accent: '#EC4899', text: '#FDF4FF', font: 'Inter, sans-serif' },
                  { name: 'Warm Editorial', bg: '#FDF8F0', accent: '#991B1B', text: '#1C1917', font: 'Georgia, serif' },
                ].map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setBgColor(preset.bg);
                      setAccentColor(preset.accent);
                      setTextColor(preset.text);
                      setFontFamily(preset.font);
                    }}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: `1px solid ${bgColor === preset.bg ? brand.colors.primary : 'var(--brand-surface-border)'}`,
                      backgroundColor: bgColor === preset.bg ? `${brand.colors.primary}18` : 'var(--brand-background)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      cursor: 'pointer',
                      fontSize: 11,
                      fontWeight: 600,
                      color: 'var(--brand-text-primary)',
                      textAlign: 'left',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                      <div style={{ width: 8, height: 14, borderRadius: 2, backgroundColor: preset.bg }} />
                      <div style={{ width: 8, height: 14, borderRadius: 2, backgroundColor: preset.accent }} />
                    </div>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{preset.name}</span>
                  </button>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 4 }}>
                <div>
                  <label className="label">Background</label>
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} style={{ width: '100%', height: 36, border: 'none', borderRadius: 8, cursor: 'pointer', padding: 0 }} />
                </div>
                <div>
                  <label className="label">Accent Color</label>
                  <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} style={{ width: '100%', height: 36, border: 'none', borderRadius: 8, cursor: 'pointer', padding: 0 }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Text Color</label>
                  <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} style={{ width: '100%', height: 36, border: 'none', borderRadius: 8, cursor: 'pointer', padding: 0 }} />
                </div>
                <div>
                  <label className="label">Font Family</label>
                  <select className="select-input" value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}>
                    <option value="Inter, sans-serif">Inter</option>
                    <option value="Sora, sans-serif">Sora</option>
                    <option value="Poppins, sans-serif">Poppins</option>
                    <option value="Georgia, serif">Georgia</option>
                    <option value="Courier New, monospace">Courier</option>
                    <option value="system-ui, sans-serif">System Default</option>
                  </select>
                </div>
              </div>
            </div>
            
            {error && (
              <div style={{ padding: 12, backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: 8, fontSize: 12 }}>
                {error}
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={isGenerating || isExtracting}
              className="btn-primary"
              style={{ width: '100%', padding: '14px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, fontSize: 13 }}
            >
              {isGenerating ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
              {isGenerating ? 'Synthesizing Slides...' : 'Generate Deck'}
            </button>
          </div>
        ) : (
          /* SAVED TAB SIDEBAR LIST */
          <div style={{ padding: '16px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p className="section-overline" style={{ fontSize: 10, marginBottom: 4 }}>Saved Decks ({savedDecks.length})</p>
            {savedDecks.length === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--brand-text-muted)' }}>No saved presentations yet.</p>
            ) : (
              savedDecks.map((deck) => (
                <div
                  key={deck.id}
                  onClick={() => handleLoadDeck(deck)}
                  style={{
                    backgroundColor: currentDeckId === deck.id ? 'var(--brand-surface-elevated)' : 'var(--brand-surface)',
                    border: `1px solid ${currentDeckId === deck.id ? brand.colors.primary : 'var(--brand-surface-border)'}`,
                    borderRadius: 10,
                    padding: 14,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1, paddingRight: 8 }}>
                      <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--brand-text-primary)', marginBottom: 4, lineHeight: 1.3 }}>
                        {deck.presentationTitle}
                      </h4>
                      <p style={{ fontSize: 11, color: 'var(--brand-text-muted)', margin: 0 }}>
                        {deck.presentation.slides.length} slides • {deck.createdAt}
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: 4, marginTop: 2 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: deck.theme.bgColor, border: '1px solid var(--brand-surface-border)' }} />
                      <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: deck.theme.accentColor }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', borderTop: '1px solid var(--brand-surface-border)', paddingTop: 8 }}>
                    <button
                      onClick={(e) => { e.stopPropagation(); exportPPTX(deck.presentation, deck.theme); }}
                      className="btn-secondary"
                      title="Download PPTX"
                      style={{ padding: '4px 8px', fontSize: 11 }}
                    >
                      <Download size={12} />
                    </button>
                    <button
                      onClick={(e) => handleDeleteDeck(deck.id, e)}
                      className="btn-secondary"
                      title="Delete Deck"
                      style={{ padding: '4px 8px', fontSize: 11, color: '#ef4444' }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </aside>

      {/* ── CENTER WORKSPACE: PREVIEW CANVAS ── */}
      <section className="canvas-grid-pattern" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
        
        {/* Header Actions */}
        <header style={{
          height: 72, borderBottom: '1px solid var(--brand-surface-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 24px', backgroundColor: 'var(--brand-background)', position: 'sticky', top: 0, zIndex: 10
        }}>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--brand-text-primary)' }}>
              {presentation ? presentation.presentationTitle : 'Deck Preview'}
            </h2>
            <p style={{ fontSize: 12, color: 'var(--brand-text-muted)', margin: 0 }}>
              {presentation ? `${presentation.slides.length} slides` : 'Awaiting generation...'}
            </p>
          </div>

          {presentation && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {/* SAVE ICON BUTTON */}
              <button 
                onClick={handleSaveDeck} 
                className="btn-secondary" 
                title="Save Presentation"
                style={{ padding: '8px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--brand-text-primary)' }}
              >
                <Save size={16} />
              </button>

              {/* PPTX EXPORT ICON BUTTON */}
              <button 
                onClick={() => exportPPTX()} 
                className="btn-secondary" 
                title="Export PPTX"
                style={{ padding: '8px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <Download size={16} /> PPTX
              </button>

              {/* PDF EXPORT ICON BUTTON */}
              <button 
                onClick={exportPDF} 
                className="btn-secondary" 
                title="Export PDF"
                style={{ padding: '8px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <Download size={16} /> PDF
              </button>
            </div>
          )}
        </header>

        {/* Canvas Area */}
        <div style={{ padding: '40px', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }} ref={deckRef}>
          {!presentation && !isGenerating && (
            <div style={{ textAlign: 'center', color: 'var(--brand-text-muted)', marginTop: '10vh' }}>
              <Presentation size={48} style={{ opacity: 0.2, margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--brand-text-secondary)', marginBottom: 8 }}>Empty Canvas</h3>
              <p style={{ fontSize: 13, maxWidth: 300 }}>Upload a document or paste text on the left to generate your slides, or select a saved deck from the Saved tab.</p>
            </div>
          )}

          {isGenerating && (
            <div style={{ textAlign: 'center', color: brand.colors.primary, marginTop: '10vh' }}>
              <Loader2 size={48} className="animate-spin" style={{ margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--brand-text-primary)' }}>Analyzing Context & Structuring Narrative...</h3>
            </div>
          )}

          {presentation && presentation.slides.map((slide, i) => (
            <div key={i} style={{ width: '100%', maxWidth: 960 }}>
              <SlideCard 
                slide={slide} 
                index={i} 
                theme={{ bg: bgColor, accent: accentColor, font: fontFamily, text: textColor }}
                onUpdate={(updated) => handleSlideUpdate(i, updated)}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ── NOTIFICATION TOAST ── */}
      {notification && (
        <div style={{
          position: 'fixed',
          bottom: 32,
          right: 32,
          backgroundColor: notification.type === 'success' ? '#10b981' : '#ef4444',
          color: '#fff',
          padding: '12px 24px',
          borderRadius: 8,
          fontSize: 14,
          fontWeight: 600,
          boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
          zIndex: 1000,
          animation: 'slide-up 0.3s ease-out forwards',
          display: 'flex',
          alignItems: 'center',
          gap: 8
        }}>
          <style>{`
            @keyframes slide-up {
              from { transform: translateY(20px); opacity: 0; }
              to { transform: translateY(0); opacity: 1; }
            }
          `}</style>
          {notification.message}
        </div>
      )}
    </div>
  );
}
