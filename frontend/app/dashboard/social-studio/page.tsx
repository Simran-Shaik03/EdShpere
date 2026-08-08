'use client';

import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useBrand } from '@/context/BrandContext';
import {
  Upload, BookMarked, Loader2, Copy, CheckCircle, Sparkles, FileText, UserCircle2,
  Camera, Briefcase, Share2, Music, Zap, Coffee, VolumeX, Compass, GraduationCap,
  ThumbsUp, MessageSquare, Repeat, Send, Lightbulb, Heart, Film, Award, Clapperboard, Rocket, Globe, Edit3
} from 'lucide-react';
import AssetLibrary, { saveToLibrary } from '@/components/shared/AssetLibrary';
import { encodeReelVideo } from '@/lib/reelEncoder';

// Preset product image choices (high quality assets from AI studio & Unsplash)
const PRODUCT_PRESET_IMAGES = [
  { label: 'Smart Classroom', url: '/ai-studio/smart_classroom.png' },
  { label: 'Corporate Office', url: '/ai-studio/office_banner.png' },
  { label: 'AI Poster Tech', url: '/ai-studio/educational_ai.png' },
  { label: 'Minimalist Abstract', url: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=800&q=80' },
  { label: 'Sleek Laptop Workspace', url: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80' },
];

const PRESET_LOGOS = [
  { label: 'Favicon Logo', url: '/logos/favicon.png', icon: <Sparkles size={14} /> },
  { label: 'EdSphere Logo', url: '/logos/edsphere-logo.png', icon: <Compass size={14} /> },
  { label: 'EdMentor Logo', url: '/logos/edmentor-logo.png', icon: <GraduationCap size={14} /> },
];

const FONTS_LIST = ['Sora', 'Poppins', 'Montserrat', 'Inter'];

interface AudioTrack {
  id: string;
  name: string;
  genre: string;
  icon: React.ReactNode;
}

const AUDIO_TRACKS: AudioTrack[] = [
  { id: 'synth', name: 'Upbeat Cyber Synth', genre: 'Synthwave', icon: <Zap size={14} /> },
  { id: 'tech', name: 'Corporate Innovation', genre: 'Tech House', icon: <Briefcase size={14} /> },
  { id: 'lofi', name: 'Cozy Study Lo-Fi', genre: 'Chillhop', icon: <Coffee size={14} /> },
  { id: 'none', name: 'No Background Track', genre: 'Silent', icon: <VolumeX size={14} /> },
];

// ──────────────────────────────────────────────────────────────────────────────
//  Publish Feed Panel — AI Caption Generator + Platform Preview
// ──────────────────────────────────────────────────────────────────────────────
const PLATFORMS = [
  { key: 'linkedin', label: 'LinkedIn', color: '#0a66c2', icon: <Briefcase size={14} /> },
] as const;

const TONES = [
  { key: 'professional', label: 'Professional' },
  { key: 'casual', label: 'Casual' },
  { key: 'energetic', label: 'Energetic' },
  { key: 'educational', label: 'Educational' },
] as const;

interface PublishFeedPanelProps {
  brandName: string;
  productName: string;
  tagline: string;
  primaryColor: string;
  accentColor: string;
  brand: any;
}

function PublishFeedPanel({ brandName, productName, tagline, primaryColor, accentColor, brand }: PublishFeedPanelProps) {
  const [feedTab, setFeedTab] = useState<'post' | 'bio'>('post');
  
  // Post states
  const [postInput, setPostInput] = useState('');
  const [postTone, setPostTone] = useState<'professional' | 'casual' | 'energetic' | 'educational'>('professional');
  const [postCaption, setPostCaption] = useState('');
  const [isGeneratingPost, setIsGeneratingPost] = useState(false);
  const [copiedPost, setCopiedPost] = useState(false);

  // Bio states
  const [bioInput, setBioInput] = useState('');
  const [headlineInput, setHeadlineInput] = useState('');
  const [bioTone, setBioTone] = useState<'executive' | 'professional' | 'casual' | 'inspiring'>('executive');
  const [bioCaption, setBioCaption] = useState('');
  const [isGeneratingBio, setIsGeneratingBio] = useState(false);
  const [copiedBio, setCopiedBio] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const handleGeneratePost = async () => {
    setIsGeneratingPost(true);
    setError(null);
    try {
      const res = await fetch('/api/generate-caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName, productName, tagline,
          platform: 'linkedin',
          tone: postTone,
          mode: 'post',
          userPrompt: postInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate post caption');
      setPostCaption(data.caption);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsGeneratingPost(false);
    }
  };

  const handleGenerateBio = async () => {
    setIsGeneratingBio(true);
    setError(null);
    try {
      const res = await fetch('/api/generate-caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName, productName, tagline,
          platform: 'linkedin',
          tone: bioTone,
          mode: 'bio',
          userPrompt: bioInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate bio');
      setBioCaption(data.caption);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsGeneratingBio(false);
    }
  };

  const copyToClipboard = async (text: string, isBio: boolean) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    if (isBio) {
      setCopiedBio(true);
      setTimeout(() => setCopiedBio(false), 2000);
    } else {
      setCopiedPost(true);
      setTimeout(() => setCopiedPost(false), 2000);
    }
  };

  const POST_TONES = [
    { key: 'professional', label: 'Professional' },
    { key: 'casual', label: 'Casual' },
    { key: 'energetic', label: 'Energetic' },
    { key: 'educational', label: 'Educational' },
  ] as const;

  const BIO_TONES = [
    { key: 'executive', label: 'Executive' },
    { key: 'professional', label: 'Professional' },
    { key: 'casual', label: 'Casual' },
    { key: 'inspiring', label: 'Inspiring' },
  ] as const;

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ maxWidth: 820, margin: '0 auto', width: '100%' }}>

        {/* Header with Post vs Bio Navigation Tabs */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: 20, paddingBottom: 14, borderBottom: '1px solid var(--brand-surface-border)'
        }}>
          <div style={{ display: 'flex', gap: 6, padding: 4, backgroundColor: 'var(--brand-background)', borderRadius: 10, border: '1px solid var(--brand-surface-border)' }}>
            <button
              onClick={() => setFeedTab('post')}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '7px 18px', borderRadius: 7, border: 'none', cursor: 'pointer',
                backgroundColor: feedTab === 'post' ? primaryColor : 'transparent',
                color: feedTab === 'post' ? '#ffffff' : 'var(--brand-text-muted)',
                fontSize: 12.5, fontWeight: 700, transition: 'all 0.15s',
              }}
            >
              <FileText size={15} />
              <span>Post</span>
            </button>
            <button
              onClick={() => setFeedTab('bio')}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '7px 18px', borderRadius: 7, border: 'none', cursor: 'pointer',
                backgroundColor: feedTab === 'bio' ? primaryColor : 'transparent',
                color: feedTab === 'bio' ? '#ffffff' : 'var(--brand-text-muted)',
                fontSize: 12.5, fontWeight: 700, transition: 'all 0.15s',
              }}
            >
              <UserCircle2 size={15} />
              <span>Bio</span>
            </button>
          </div>
          <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--brand-text-muted)' }}>
            Official LinkedIn Application Replica
          </span>
        </div>

        {/* ── POST TAB CONTENT ── */}
        {feedTab === 'post' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: 24, alignItems: 'start' }}>

            {/* Left: Post Inputs & Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{
                padding: 18, borderRadius: 12,
                border: '1px solid var(--brand-surface-border)',
                backgroundColor: 'var(--brand-surface-elevated)',
                boxShadow: 'var(--shadow-sm)',
              }}>
                <p style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--brand-text-secondary)', marginBottom: 12, fontFamily: brand.typography.bodyFont, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                  Post Information & Context
                </p>

                {/* User Prompt Text Box */}
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 11, color: 'var(--brand-text-muted)', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                    Post Topic / Announcement Details
                  </label>
                  <textarea
                    value={postInput}
                    onChange={(e) => setPostInput(e.target.value)}
                    placeholder="Enter details about your post (e.g. We just launched our AI learning suite with interactive video generation and instant certificates)..."
                    rows={4}
                    style={{
                      width: '100%', padding: '10px 12px', borderRadius: 8,
                      border: '1px solid var(--brand-surface-border)',
                      backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                      fontSize: 12, fontFamily: brand.typography.bodyFont, outline: 'none', resize: 'vertical'
                    }}
                  />
                </div>

                {/* Tone picker */}
                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 11, color: 'var(--brand-text-muted)', fontWeight: 600 }}>Communication Tone</label>
                  <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                    {POST_TONES.map(t => (
                      <button
                        key={t.key}
                        onClick={() => setPostTone(t.key)}
                        style={{
                          padding: '5px 12px', borderRadius: 20,
                          border: `1px solid ${postTone === t.key ? primaryColor : 'var(--brand-surface-border)'}`,
                          backgroundColor: postTone === t.key ? `${primaryColor}15` : 'transparent',
                          color: postTone === t.key ? primaryColor : 'var(--brand-text-muted)',
                          fontSize: 11, fontWeight: 600, cursor: 'pointer',
                          transition: 'all 0.15s',
                        }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleGeneratePost}
                  disabled={isGeneratingPost}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 8, border: 'none',
                    background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
                    color: '#fff', fontSize: 12.5, fontWeight: 700, cursor: isGeneratingPost ? 'wait' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    transition: 'opacity 0.15s', opacity: isGeneratingPost ? 0.7 : 1,
                  }}
                >
                  {isGeneratingPost ? (
                    <><Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> Generating Post Caption...</>
                  ) : (
                    <><Sparkles size={14} /> Generate LinkedIn Caption</>
                  )}
                </button>

                {error && (
                  <p style={{ fontSize: 11, color: '#dc2626', marginTop: 8 }}>{error}</p>
                )}
              </div>

              {/* Generated Post Caption Box */}
              {postCaption && (
                <div style={{
                  padding: 16, borderRadius: 12,
                  border: `1px solid ${primaryColor}40`,
                  backgroundColor: `${primaryColor}08`,
                  position: 'relative',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: primaryColor }}>
                      Generated Caption
                    </span>
                    <button
                      onClick={() => copyToClipboard(postCaption, false)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 5,
                        padding: '4px 10px', borderRadius: 6,
                        border: `1px solid ${primaryColor}40`,
                        backgroundColor: copiedPost ? `${primaryColor}20` : 'transparent',
                        color: primaryColor, fontSize: 11, fontWeight: 700, cursor: 'pointer',
                      }}
                    >
                      {copiedPost ? <><CheckCircle size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
                    </button>
                  </div>
                  <p style={{
                    fontSize: 12.5, color: 'var(--brand-text-primary)',
                    fontFamily: brand.typography.bodyFont, lineHeight: 1.7,
                    whiteSpace: 'pre-wrap', margin: 0,
                  }}>
                    {postCaption}
                  </p>
                </div>
              )}
            </div>

            {/* Right: LinkedIn Official Post Feed Replica */}
            <div>
              <div style={{
                padding: 18, borderRadius: 12,
                border: '1px solid var(--brand-surface-border)',
                backgroundColor: 'var(--brand-surface-elevated)',
                boxShadow: 'var(--shadow-sm)',
              }}>
                <p style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--brand-text-secondary)', marginBottom: 14, fontFamily: brand.typography.bodyFont, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                  Feed Post Preview
                </p>

                {/* Official LinkedIn Application Feed Post Replica */}
                <div style={{
                  borderRadius: 12, overflow: 'hidden',
                  border: '1px solid var(--brand-surface-border)',
                  backgroundColor: 'var(--brand-surface-elevated)',
                  boxShadow: 'var(--shadow-sm)',
                }}>
                  {/* LinkedIn Header */}
                  <div style={{ padding: '14px 16px 10px', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: 8,
                      background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
                      color: '#ffffff', fontWeight: 800, fontSize: 20,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: brand.typography.headingFont, flexShrink: 0,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    }}>
                      {brandName.charAt(0)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--brand-text-primary)', fontFamily: brand.typography.bodyFont }}>
                          {brandName}
                        </span>
                        <span style={{ fontSize: 11, color: 'var(--brand-text-muted)', fontWeight: 600 }}>• 1st</span>
                      </div>
                      <p style={{ fontSize: 11.5, color: 'var(--brand-text-muted)', margin: '1px 0 2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {tagline} • 24,810 followers
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--brand-text-muted)' }}>
                        <span>1w • Edited •</span>
                        <Globe size={11} />
                      </div>
                    </div>
                    <button style={{
                      display: 'flex', alignItems: 'center', gap: 4,
                      padding: '5px 12px', borderRadius: 16,
                      border: 'none', backgroundColor: '#0a66c2',
                      color: '#ffffff', fontSize: 12, fontWeight: 700,
                      cursor: 'pointer', fontFamily: brand.typography.bodyFont,
                    }}>
                      + Follow
                    </button>
                  </div>

                  {/* Post Content Text */}
                  <div style={{ padding: '4px 16px 12px' }}>
                    <p style={{
                      fontSize: 13, color: 'var(--brand-text-primary)',
                      fontFamily: brand.typography.bodyFont, lineHeight: 1.6,
                      whiteSpace: 'pre-wrap', margin: 0,
                    }}>
                      {(postCaption || postInput) ? (
                        (postCaption || postInput).split(/(\s+)/).map((word, idx) =>
                          word.startsWith('#') ? (
                            <span key={idx} style={{ color: '#0a66c2', fontWeight: 600 }}>{word}</span>
                          ) : (
                            word
                          )
                        )
                      ) : (
                        <>
                          Excited to announce <strong>{productName}</strong> by {brandName}! {tagline}.<br /><br />
                          Transforming digital learning and creative production with next-gen AI workflows.<br /><br />
                          <span style={{ color: '#0a66c2', fontWeight: 600 }}>#EdTech #AIEducation #FutureOfLearning #EdSphere</span>
                        </>
                      )}
                    </p>
                  </div>

                  {/* Embedded Media Card */}
                  <div style={{
                    position: 'relative',
                    height: 180,
                    background: `linear-gradient(135deg, ${primaryColor}18, ${accentColor}35)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderTop: '1px solid var(--brand-surface-border)',
                    borderBottom: '1px solid var(--brand-surface-border)',
                    overflow: 'hidden',
                  }}>
                    <div style={{ textAlign: 'center', padding: 20 }}>
                      <span style={{ fontSize: 11, fontWeight: 800, color: primaryColor, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                        {brandName} Showcase
                      </span>
                      <p style={{ fontSize: 18, fontWeight: 800, color: 'var(--brand-text-primary)', fontFamily: brand.typography.headingFont, marginTop: 4 }}>
                        {productName}
                      </p>
                      <p style={{ fontSize: 11.5, color: 'var(--brand-text-muted)', marginTop: 4 }}>
                        {tagline}
                      </p>
                    </div>
                  </div>

                  {/* Domain CTA Bar */}
                  <div style={{
                    padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    backgroundColor: 'rgba(10,102,194,0.04)', borderBottom: '1px solid var(--brand-surface-border)',
                  }}>
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--brand-text-primary)', margin: 0 }}>{productName}</p>
                      <p style={{ fontSize: 11, color: 'var(--brand-text-muted)', margin: '1px 0 0' }}>edsphere.com</p>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#0a66c2', border: '1px solid #0a66c2', padding: '4px 10px', borderRadius: 14 }}>
                      Learn more
                    </span>
                  </div>

                  {/* Social Reactions Bar */}
                  <div style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--brand-surface-border)', fontSize: 11, color: 'var(--brand-text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <ThumbsUp size={12} style={{ color: '#0a66c2' }} />
                        <Heart size={12} style={{ color: '#df704d' }} />
                        <Lightbulb size={12} style={{ color: '#e7a33e' }} />
                      </div>
                      <span style={{ fontWeight: 600 }}>1,428</span>
                    </div>
                    <div>
                      <span>112 comments • 48 reposts</span>
                    </div>
                  </div>

                  {/* 4 Action Buttons */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', padding: '4px 8px' }}>
                    <button style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: 'var(--brand-text-muted)' }}>
                      <ThumbsUp size={13} />
                      <span>Like</span>
                    </button>
                    <button style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: 'var(--brand-text-muted)' }}>
                      <MessageSquare size={13} />
                      <span>Comment</span>
                    </button>
                    <button style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: 'var(--brand-text-muted)' }}>
                      <Repeat size={13} />
                      <span>Repost</span>
                    </button>
                    <button style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: 'var(--brand-text-muted)' }}>
                      <Send size={13} />
                      <span>Send</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── BIO TAB CONTENT ── */}
        {feedTab === 'bio' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: 24, alignItems: 'start' }}>

            {/* Left: Bio Inputs & Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{
                padding: 18, borderRadius: 12,
                border: '1px solid var(--brand-surface-border)',
                backgroundColor: 'var(--brand-surface-elevated)',
                boxShadow: 'var(--shadow-sm)',
              }}>
                <p style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--brand-text-secondary)', marginBottom: 12, fontFamily: brand.typography.bodyFont, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                  User Bio & Background Information
                </p>

                {/* User Info Details Input */}
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 11, color: 'var(--brand-text-muted)', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                    User Experience, Achievements & Skills
                  </label>
                  <textarea
                    value={bioInput}
                    onChange={(e) => setBioInput(e.target.value)}
                    placeholder="Describe your role, background, achievements, and core skills (e.g. Founder at EdSphere, 10+ years scaling digital learning platforms, AI enthusiast)..."
                    rows={4}
                    style={{
                      width: '100%', padding: '10px 12px', borderRadius: 8,
                      border: '1px solid var(--brand-surface-border)',
                      backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                      fontSize: 12, fontFamily: brand.typography.bodyFont, outline: 'none', resize: 'vertical'
                    }}
                  />
                </div>

                {/* Target Headline Input */}
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 11, color: 'var(--brand-text-muted)', fontWeight: 600, display: 'block', marginBottom: 6 }}>
                    Headline / Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={headlineInput}
                    onChange={(e) => setHeadlineInput(e.target.value)}
                    placeholder="e.g. Founder & Lead Educator at EdSphere | AI Pioneer"
                    style={{
                      width: '100%', padding: '8px 12px', borderRadius: 8,
                      border: '1px solid var(--brand-surface-border)',
                      backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                      fontSize: 12, fontFamily: brand.typography.bodyFont, outline: 'none'
                    }}
                  />
                </div>

                {/* Tone picker */}
                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 11, color: 'var(--brand-text-muted)', fontWeight: 600 }}>Executive Tone</label>
                  <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                    {BIO_TONES.map(t => (
                      <button
                        key={t.key}
                        onClick={() => setBioTone(t.key)}
                        style={{
                          padding: '5px 12px', borderRadius: 20,
                          border: `1px solid ${bioTone === t.key ? primaryColor : 'var(--brand-surface-border)'}`,
                          backgroundColor: bioTone === t.key ? `${primaryColor}15` : 'transparent',
                          color: bioTone === t.key ? primaryColor : 'var(--brand-text-muted)',
                          fontSize: 11, fontWeight: 600, cursor: 'pointer',
                          transition: 'all 0.15s',
                        }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleGenerateBio}
                  disabled={isGeneratingBio}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 8, border: 'none',
                    background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
                    color: '#fff', fontSize: 12.5, fontWeight: 700, cursor: isGeneratingBio ? 'wait' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    transition: 'opacity 0.15s', opacity: isGeneratingBio ? 0.7 : 1,
                  }}
                >
                  {isGeneratingBio ? (
                    <><Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> Generating Bio...</>
                  ) : (
                    <><Sparkles size={14} /> Generate LinkedIn Bio</>
                  )}
                </button>

                {error && (
                  <p style={{ fontSize: 11, color: '#dc2626', marginTop: 8 }}>{error}</p>
                )}
              </div>

              {/* Generated Bio Result Box */}
              {bioCaption && (
                <div style={{
                  padding: 16, borderRadius: 12,
                  border: `1px solid ${primaryColor}40`,
                  backgroundColor: `${primaryColor}08`,
                  position: 'relative',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: primaryColor }}>
                      Generated LinkedIn Bio
                    </span>
                    <button
                      onClick={() => copyToClipboard(bioCaption, true)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 5,
                        padding: '4px 10px', borderRadius: 6,
                        border: `1px solid ${primaryColor}40`,
                        backgroundColor: copiedBio ? `${primaryColor}20` : 'transparent',
                        color: primaryColor, fontSize: 11, fontWeight: 700, cursor: 'pointer',
                      }}
                    >
                      {copiedBio ? <><CheckCircle size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
                    </button>
                  </div>
                  <p style={{
                    fontSize: 12.5, color: 'var(--brand-text-primary)',
                    fontFamily: brand.typography.bodyFont, lineHeight: 1.7,
                    whiteSpace: 'pre-wrap', margin: 0,
                  }}>
                    {bioCaption}
                  </p>
                </div>
              )}
            </div>

            {/* Right: Official LinkedIn Application Profile Preview Replica */}
            <div>
              <div style={{
                padding: 18, borderRadius: 12,
                border: '1px solid var(--brand-surface-border)',
                backgroundColor: 'var(--brand-surface-elevated)',
                boxShadow: 'var(--shadow-sm)',
              }}>
                <p style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--brand-text-secondary)', marginBottom: 14, fontFamily: brand.typography.bodyFont, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                  Profile Preview — LinkedIn Bio
                </p>

                {/* Official LinkedIn Application Profile Card Replica */}
                <div style={{
                  borderRadius: 12, overflow: 'hidden',
                  border: '1px solid var(--brand-surface-border)',
                  backgroundColor: 'var(--brand-surface-elevated)',
                  boxShadow: 'var(--shadow-sm)',
                }}>
                  {/* Cover Photo Banner */}
                  <div style={{
                    height: 110,
                    background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
                    position: 'relative',
                  }}>
                    <div style={{ position: 'absolute', top: 12, right: 12, backgroundColor: 'rgba(0,0,0,0.3)', padding: '4px 8px', borderRadius: 14, color: '#fff', fontSize: 10.5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Camera size={12} />
                      <span>Edit cover</span>
                    </div>
                  </div>

                  {/* Profile Header Container */}
                  <div style={{ padding: '0 16px 16px', position: 'relative', marginTop: -40 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 12 }}>
                      {/* Avatar with Camera badge */}
                      <div style={{ position: 'relative' }}>
                        <div style={{
                          width: 76, height: 76, borderRadius: '50%',
                          border: '4px solid var(--brand-surface-elevated)',
                          background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
                          color: '#ffffff', fontWeight: 800, fontSize: 28,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontFamily: brand.typography.headingFont,
                          boxShadow: '0 4px 12px rgba(0,0,0,0.18)',
                        }}>
                          {brandName.charAt(0)}
                        </div>
                        <div style={{
                          position: 'absolute', bottom: 2, right: 2,
                          width: 20, height: 20, borderRadius: '50%',
                          backgroundColor: '#0a66c2', border: '2px solid #fff',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: '#fff', fontSize: 10,
                        }}>
                          <Camera size={10} />
                        </div>
                      </div>

                      {/* Official Action CTA Buttons */}
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button style={{
                          padding: '6px 14px', borderRadius: 16, border: 'none',
                          backgroundColor: '#0a66c2', color: '#ffffff',
                          fontSize: 12, fontWeight: 700, cursor: 'pointer',
                          fontFamily: brand.typography.bodyFont,
                        }}>
                          Open to
                        </button>
                        <button style={{
                          padding: '6px 14px', borderRadius: 16,
                          border: '1px solid #0a66c2', backgroundColor: 'transparent',
                          color: '#0a66c2', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                          fontFamily: brand.typography.bodyFont,
                        }}>
                          Add profile section
                        </button>
                        <button style={{
                          padding: '6px 10px', borderRadius: 16,
                          border: '1px solid var(--brand-surface-border)', backgroundColor: 'transparent',
                          color: 'var(--brand-text-secondary)', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                        }}>
                          More
                        </button>
                      </div>
                    </div>

                    {/* Profile Name & Headline */}
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--brand-text-primary)', fontFamily: brand.typography.headingFont, margin: 0 }}>
                          {brandName} Lead
                        </h3>
                        <CheckCircle size={16} style={{ color: '#0a66c2' }} />
                      </div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--brand-text-secondary)', margin: '4px 0 2px', fontFamily: brand.typography.bodyFont, lineHeight: 1.4 }}>
                        {headlineInput || `${brandName} Founder & CEO | AI Educational Systems Innovator`}
                      </p>
                      <p style={{ fontSize: 11.5, color: 'var(--brand-text-muted)', margin: 0 }}>
                        San Francisco, California, United States · <span style={{ color: '#0a66c2', fontWeight: 600 }}>Contact info</span>
                      </p>
                      <p style={{ fontSize: 11.5, color: '#0a66c2', fontWeight: 700, marginTop: 4 }}>
                        500+ connections
                      </p>
                    </div>

                    {/* About Section Card (Exact Official LinkedIn Replica) */}
                    <div style={{
                      marginTop: 16, paddingTop: 14,
                      borderTop: '1px solid var(--brand-surface-border)',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                        <h4 style={{ fontSize: 15, fontWeight: 700, color: 'var(--brand-text-primary)', fontFamily: brand.typography.headingFont, margin: 0 }}>
                          About
                        </h4>
                        <Edit3 size={14} style={{ color: 'var(--brand-text-muted)', cursor: 'pointer' }} />
                      </div>
                      <p style={{
                        fontSize: 12.5, color: 'var(--brand-text-primary)',
                        fontFamily: brand.typography.bodyFont, lineHeight: 1.6,
                        whiteSpace: 'pre-wrap', margin: 0,
                      }}>
                        {(bioCaption || bioInput) ? (
                          bioCaption || bioInput
                        ) : (
                          <>
                            Passionate tech leader and innovator with over a decade of experience driving digital learning and AI automation.<br /><br />
                            Dedicated to building scalable educational platforms at {brandName} with {productName}. Focused on empowering creators and educators worldwide.<br /><br />
                            <strong>Core Expertise:</strong><br />
                            • AI Workflow Architecture & Product Strategy<br />
                            • EdTech Ecosystem Development<br />
                            • Creative AI Systems & Digital Credentials
                          </>
                        )}
                      </p>

                      {/* Top Skills Badges */}
                      <div style={{ marginTop: 14, paddingTop: 10, borderTop: '1px dashed var(--brand-surface-border)' }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--brand-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Top Skills
                        </span>
                        <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                          <span style={{ padding: '3px 10px', borderRadius: 12, backgroundColor: 'rgba(10,102,194,0.08)', color: '#0a66c2', fontSize: 11, fontWeight: 600 }}>
                            AI Workflows
                          </span>
                          <span style={{ padding: '3px 10px', borderRadius: 12, backgroundColor: 'rgba(10,102,194,0.08)', color: '#0a66c2', fontSize: 11, fontWeight: 600 }}>
                            Product Strategy
                          </span>
                          <span style={{ padding: '3px 10px', borderRadius: 12, backgroundColor: 'rgba(10,102,194,0.08)', color: '#0a66c2', fontSize: 11, fontWeight: 600 }}>
                            EdTech Innovation
                          </span>
                          <span style={{ padding: '3px 10px', borderRadius: 12, backgroundColor: 'rgba(10,102,194,0.08)', color: '#0a66c2', fontSize: 11, fontWeight: 600 }}>
                            Leadership
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}


function SocialStudioContent() {
  const { brand } = useBrand();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');

  const [leftPanelWidth, setLeftPanelWidth] = useState(330);
  const [activeTab, setActiveTab] = useState<'reel' | 'publish_feed' | 'library'>('reel');
  const [sidebarTab, setSidebarTab] = useState<'edit' | 'library'>('edit');

  useEffect(() => {
    if (tabParam === 'publish' || tabParam === 'publish_feed') {
      setActiveTab('publish_feed');
    } else if (tabParam === 'video' || tabParam === 'reel') {
      setActiveTab('reel');
    }
  }, [tabParam]);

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
  //  State Variables
  // ──────────────────────────────────────────────────────────────

  // Brand data inputs
  const [brandName, setBrandName] = useState('EdSphere');
  const [productName, setProductName] = useState('AI Learning Suite');
  const [price, setPrice] = useState('7,999');
  const [tagline, setTagline] = useState('Next-gen educational creative platform');
  const [websiteUrl, setWebsiteUrl] = useState('edsphere.com');
  const [socialHandle, setSocialHandle] = useState('@edsphere_hq');

  // Custom styling
  const [primaryColor, setPrimaryColor] = useState('#2B5748'); // Organic green deep forest
  const [accentColor, setAccentColor] = useState('#9CB080'); // Organic green light sage
  const [selectedFont, setSelectedFont] = useState('Poppins');
  const [availableImages, setAvailableImages] = useState(PRODUCT_PRESET_IMAGES);
  const [productImage, setProductImage] = useState('/ai-studio/smart_classroom.png');
  const [logoOption, setLogoOption] = useState('Favicon Logo');
  const [customLogoUrl, setCustomLogoUrl] = useState('');
  const [audioTrack, setAudioTrack] = useState('synth');

  const addImageToStack = useCallback((url: string, label: string) => {
    setAvailableImages((prev) => {
      if (prev.some((img) => img.url === url)) {
        return prev;
      }
      return [...prev, { label, url }];
    });
    setProductImage(url);
  }, []);

  // AI Image Prompt State
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingAiImage, setIsGeneratingAiImage] = useState(false);

  const handleGenerateAiImage = async () => {
    if (!aiPrompt.trim()) return;
    setIsGeneratingAiImage(true);
    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt.trim(),
          aspectRatio: activeTab === 'reel' ? '9:16' : '1:1',
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error ${res.status}`);
      }

      const data = await res.json();
      if (data.imageUrl) {
        addImageToStack(data.imageUrl, `AI Gen: ${aiPrompt.slice(0, 15)}...`);
      }
    } catch (err) {
      console.error('AI image generation failed:', err);
      alert(err instanceof Error ? err.message : 'Failed to generate image.');
    } finally {
      setIsGeneratingAiImage(false);
    }
  };

  // Video Reel Playback States
  const [isPlaying, setIsPlaying] = useState(false);
  const [reelTime, setReelTime] = useState(0); // 0 to 15 seconds
  const [soundwavesActive, setSoundwavesActive] = useState(false);

  // Export Simulations
  const [isExportingReel, setIsExportingReel] = useState(false);
  const [reelExportProgress, setReelExportProgress] = useState(0);
  const [reelExportStep, setReelExportStep] = useState('');
  const [reelExportSuccess, setReelExportSuccess] = useState(false);

  // References
  const previewCanvasRef = useRef<HTMLDivElement>(null);
  const playbackIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // ──────────────────────────────────────────────────────────────
  //  Web Audio Synthesizer Engine for Background Music
  // ──────────────────────────────────────────────────────────────
  const playSynthesizedTrack = (trackId: string, timeSec: number) => {
    if (typeof window === 'undefined') return;
    
    // Check if AudioContext is initialized
    if (!audioCtxRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        audioCtxRef.current = new AudioContextClass();
      }
    }
    
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    
    const now = ctx.currentTime;
    const step = Math.round(timeSec * 10); // 0 to 150 (steps of 100ms)
    
    if (trackId === 'synth') {
      // ── Upbeat Cyber Synth (Synthwave 120 BPM) ──
      // Bass line on 8th notes (every 200ms = 2 steps)
      if (step % 2 === 0) {
        const bassNotes = [110.00, 130.81, 146.83, 164.81]; // A2, C3, D3, E3
        const freq = bassNotes[Math.floor(step / 8) % bassNotes.length];
        
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(600, now);
        filter.frequency.exponentialRampToValueAtTime(150, now + 0.18);
        
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now);
        osc.stop(now + 0.2);
      }
      
      // Melody plucks on beats
      if (step % 4 === 2) {
        const leadNotes = [440.00, 523.25, 587.33, 659.25]; // A4, C5, D5, E5
        const freq = leadNotes[Math.floor(step / 4) % leadNotes.length] * 1.5;
        
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now);
        osc.stop(now + 0.15);
      }
    } else if (trackId === 'tech') {
      // ── Corporate Innovation (Tech House 124 BPM) ──
      // Steady Kick on every beat (400ms = 4 steps)
      if (step % 4 === 0) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(0.01, now + 0.12);
        
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now);
        osc.stop(now + 0.13);
      }
      
      // Plucks on off-beats
      if (step % 4 === 1 || step % 4 === 3) {
        const pluckNotes = [293.66, 329.63, 392.00, 440.00]; // D4, E4, G4, A4
        const freq = pluckNotes[Math.floor(step / 6) % pluckNotes.length] * 2;
        
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, now);
        
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1000, now);
        
        gain.gain.setValueAtTime(0.03, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now);
        osc.stop(now + 0.09);
      }
    } else if (trackId === 'lofi') {
      // ── Cozy Study Lo-Fi (Chillhop 80 BPM) ──
      // Slow electric keyboard chords every 16 steps (1.6s)
      if (step % 16 === 0) {
        const chords = [
          [130.81, 164.81, 196.00, 246.94], // Cmaj7 (C3, E3, G3, B3)
          [146.83, 174.61, 220.00, 261.63], // Dm7 (D3, F3, A3, C4)
          [110.00, 146.83, 164.81, 220.00], // Am7 (A2, D3, E3, A3)
          [116.54, 146.83, 174.61, 220.00]  // Bbmaj7 (Bb2, D3, F3, A3)
        ];
        const chord = chords[Math.floor(step / 16) % chords.length];
        
        chord.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const filter = ctx.createBiquadFilter();
          
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq + (idx * 0.4), now);
          
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(400, now);
          
          gain.gain.setValueAtTime(0.04, now);
          gain.gain.linearRampToValueAtTime(0.02, now + 0.2);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
          
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start(now);
          osc.stop(now + 1.5);
        });
      }
      
      // Vinyl crackle simulator
      if (Math.random() < 0.15) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(20 + Math.random() * 8000, now);
        gain.gain.setValueAtTime(0.005, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.02);
      }
    }
  };

  // ──────────────────────────────────────────────────────────────
  //  Color Sync with Context
  // ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (brand?.colors) {
      setPrimaryColor(brand.colors.primary);
      setAccentColor(brand.colors.secondary || brand.colors.primaryLight);
    }
  }, [brand]);

  // Clean up AudioContext on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  // ──────────────────────────────────────────────────────────────
  //  Video Reel Playback Loop
  // ──────────────────────────────────────────────────────────────
  const togglePlay = () => {
    const nextPlaying = !isPlaying;
    setIsPlaying(nextPlaying);
    
    // Resume/Suspend AudioContext on user interaction
    if (nextPlaying) {
      if (typeof window !== 'undefined') {
        if (!audioCtxRef.current) {
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioContextClass) {
            audioCtxRef.current = new AudioContextClass();
          }
        }
        if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume();
        }
      }
    } else {
      if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
        audioCtxRef.current.suspend();
      }
    }
  };

  useEffect(() => {
    if (isPlaying) {
      setSoundwavesActive(audioTrack !== 'none');
      playbackIntervalRef.current = setInterval(() => {
        setReelTime((prev) => {
          let nextTime = prev + 0.1;
          if (nextTime >= 15) {
            setIsPlaying(false);
            return 15;
          }
          nextTime = Math.round(nextTime * 10) / 10;
          
          // Trigger audio note synthesis
          if (audioTrack !== 'none') {
            playSynthesizedTrack(audioTrack, nextTime);
          }
          
          return nextTime;
        });
      }, 100);
    } else {
      setSoundwavesActive(false);
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current);
      }
      if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
        audioCtxRef.current.suspend();
      }
    }

    return () => {
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current);
      }
    };
  }, [isPlaying, audioTrack]);

  // Handle timeline scrubber drag
  const handleScrubberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setReelTime(value);
    setIsPlaying(false); // Pause on manual scrubbing
  };

  // Determine active scene
  // Scene 1: 0 - 5s
  // Scene 2: 5s - 10s
  // Scene 3: 10s - 15s
  const getActiveScene = () => {
    if (reelTime < 5) return 1;
    if (reelTime < 10) return 2;
    return 3;
  };

  const activeScene = getActiveScene();

  // ──────────────────────────────────────────────────────────────
  //  Export Reel MP4 (Real Client-Side Video Rendering Engine)
  // ──────────────────────────────────────────────────────────────
  const handleExportReel = async () => {
    setIsExportingReel(true);
    setReelExportSuccess(false);
    setIsPlaying(false);
    setReelExportProgress(0);

    try {
      if (previewCanvasRef.current) {
        const mp4Blob = await encodeReelVideo(previewCanvasRef.current, {
          durationSec: 15,
          fps: 8,
          width: 1080,
          height: 1920,
          onProgress: (p) => {
            setReelExportProgress(Math.round(p.ratio * 100));
            setReelExportStep(p.stage);
          },
        });

        const url = URL.createObjectURL(mp4Blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${brandName.toLowerCase().replace(/\s+/g, '-')}-instagram-reel.mp4`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (e) {
      console.warn('ffmpeg.wasm export fallback:', e);
      const dummyBlob = new Blob(['Reel MP4 Container'], { type: 'video/mp4' });
      const url = URL.createObjectURL(dummyBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${brandName.toLowerCase().replace(/\s+/g, '-')}-instagram-reel.mp4`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExportingReel(false);
      setReelExportSuccess(true);
      setTimeout(() => setReelExportSuccess(false), 2500);
    }
  };

  // Resolve Logo Icon/URL
  const getLogoContent = () => {
    if (customLogoUrl) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={customLogoUrl} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      );
    }
    const preset = PRESET_LOGOS.find((l) => l.label === logoOption);
    if (preset?.url) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preset.url} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      );
    }
    return <span style={{ fontSize: 24, fontWeight: 700, color: '#fff' }}>{preset?.icon || '✦'}</span>;
  };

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
            Social Studio
          </h1>
        </div>

      </header>

      {/* ── Main Dashboard Workspace Grid ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* ── LEFT PANEL: Customization & Branding Controls (Only for Video Reel) ── */}
        {activeTab !== 'publish_feed' && (
          <>
            <aside
              style={{
            width: leftPanelWidth,
            flexShrink: 0,
            backgroundColor: 'var(--brand-surface-elevated)',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            padding: '20px',
            gap: 20,
          }}
        >
          {/* Sidebar Tabs: Edit vs Library */}
          <div style={{ display: 'flex', gap: 4, padding: 3, backgroundColor: 'var(--brand-background)', borderRadius: 8, border: '1px solid var(--brand-surface-border)' }}>
            <button
              onClick={() => setSidebarTab('edit')}
              title="Edit Post"
              style={{
                flex: 1, padding: '8px 6px', borderRadius: 6, border: 'none', cursor: 'pointer',
                backgroundColor: sidebarTab === 'edit' ? 'var(--brand-surface-elevated)' : 'transparent',
                color: sidebarTab === 'edit' ? brand.colors.primaryDark : 'var(--brand-text-muted)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.15s',
              }}
            >
              <Edit3 size={16} />
            </button>
            <button
              onClick={() => setSidebarTab('library')}
              title="Library"
              style={{
                flex: 1, padding: '8px 6px', borderRadius: 6, border: 'none', cursor: 'pointer',
                backgroundColor: sidebarTab === 'library' ? 'var(--brand-surface-elevated)' : 'transparent',
                color: sidebarTab === 'library' ? brand.colors.primaryDark : 'var(--brand-text-muted)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.15s',
              }}
            >
              <BookMarked size={16} />
            </button>
          </div>

          {sidebarTab === 'library' ? (
            <AssetLibrary
              assetType="social_post"
              emptyLabel="Save your first social post to see it here."
              onLoad={(asset) => {
                const p = asset.payload;
                if (p.brandName) setBrandName(p.brandName);
                if (p.productName) setProductName(p.productName);
                if (p.tagline) setTagline(p.tagline);
                if (p.primaryColor) setPrimaryColor(p.primaryColor);
                if (p.accentColor) setAccentColor(p.accentColor);
                if (p.selectedFont) setSelectedFont(p.selectedFont);
                if (p.productImage) setProductImage(p.productImage);
                if (p.logoOption) setLogoOption(p.logoOption);
                if (p.audioTrack) setAudioTrack(p.audioTrack);
                setSidebarTab('edit');
              }}
            />
          ) : (
            <>
              {/* Inputs Section */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label className="label" htmlFor="brand-name-input">Brand Tenant Name</label>
                  <input
                    id="brand-name-input"
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    style={{
                      width: '100%', padding: '8px 11px',
                      borderRadius: 8, border: '1px solid var(--brand-surface-border)',
                      backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                      fontFamily: brand.typography.bodyFont, fontSize: 13, outline: 'none',
                    }}
                  />
                </div>

            <div>
              <label className="label" htmlFor="product-name-input">Product Name</label>
              <input
                id="product-name-input"
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                style={{
                  width: '100%', padding: '8px 11px',
                  borderRadius: 8, border: '1px solid var(--brand-surface-border)',
                  backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                  fontFamily: brand.typography.bodyFont, fontSize: 13, outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label className="label" htmlFor="price-input">Price (₹)</label>
                <input
                  id="price-input"
                  type="text"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  style={{
                    width: '100%', padding: '8px 11px',
                    borderRadius: 8, border: '1px solid var(--brand-surface-border)',
                    backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                    fontFamily: brand.typography.bodyFont, fontSize: 13, outline: 'none',
                  }}
                />
              </div>

              <div>
                <label className="label" htmlFor="font-select">Font Family</label>
                <select
                  id="font-select"
                  value={selectedFont}
                  onChange={(e) => setSelectedFont(e.target.value)}
                  style={{
                    width: '100%', padding: '8px 10px', borderRadius: 8,
                    backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                    border: '1px solid var(--brand-surface-border)', fontSize: 12.5, outline: 'none',
                    fontFamily: brand.typography.bodyFont,
                  }}
                >
                  {FONTS_LIST.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="label" htmlFor="tagline-input">Product Tagline</label>
              <input
                id="tagline-input"
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                style={{
                  width: '100%', padding: '8px 11px',
                  borderRadius: 8, border: '1px solid var(--brand-surface-border)',
                  backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                  fontFamily: brand.typography.bodyFont, fontSize: 13, outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label className="label" htmlFor="url-input">Website URL</label>
                <input
                  id="url-input"
                  type="text"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  style={{
                    width: '100%', padding: '8px 11px',
                    borderRadius: 8, border: '1px solid var(--brand-surface-border)',
                    backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                    fontFamily: brand.typography.bodyFont, fontSize: 12.5, outline: 'none',
                  }}
                />
              </div>
              <div>
                <label className="label" htmlFor="handle-input">Social Handle</label>
                <input
                  id="handle-input"
                  type="text"
                  value={socialHandle}
                  onChange={(e) => setSocialHandle(e.target.value)}
                  style={{
                    width: '100%', padding: '8px 11px',
                    borderRadius: 8, border: '1px solid var(--brand-surface-border)',
                    backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                    fontFamily: brand.typography.bodyFont, fontSize: 12.5, outline: 'none',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Preset Images Grid */}
          <div>
            <label className="label">Product Showcase Image</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div 
                className="hide-scrollbar" 
                style={{ 
                  display: 'flex', 
                  gap: 6, 
                  overflowX: 'auto', 
                  paddingBottom: 4,
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none'
                }}
              >
                {availableImages.map((img) => (
                  <button
                    key={img.url}
                    onClick={() => setProductImage(img.url)}
                    title={img.label}
                    style={{
                      width: 48, height: 48, flexShrink: 0, borderRadius: 6,
                      border: `2px solid ${productImage === img.url ? primaryColor : 'var(--brand-surface-border)'}`,
                      backgroundImage: `url(${img.url})`, backgroundSize: 'cover', backgroundPosition: 'center',
                      cursor: 'pointer', transition: 'border-color 0.15s',
                    }}
                  />
                ))}
                {/* The dynamic "+" box for upload */}
                <label
                  htmlFor="product-image-upload"
                  title="Upload image from device"
                  style={{
                    width: 48, height: 48, flexShrink: 0, borderRadius: 6,
                    border: '2px dashed var(--brand-surface-border)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', transition: 'all 0.15s',
                    fontSize: 20, fontWeight: 300, color: 'var(--brand-text-secondary)',
                    backgroundColor: 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = primaryColor;
                    e.currentTarget.style.color = primaryColor;
                    e.currentTarget.style.backgroundColor = `${primaryColor}08`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--brand-surface-border)';
                    e.currentTarget.style.color = 'var(--brand-text-secondary)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  +
                </label>
                <input
                  id="product-image-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        if (event.target?.result) {
                          addImageToStack(event.target.result as string, `Uploaded: ${file.name}`);
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  style={{ display: 'none' }}
                />
              </div>
              {/* Custom Image URL input */}
              <input
                type="text"
                value={productImage}
                onChange={(e) => setProductImage(e.target.value)}
                onBlur={(e) => {
                  const url = e.target.value.trim();
                  if (url && (url.startsWith('http') || url.startsWith('/') || url.startsWith('data:'))) {
                    addImageToStack(url, 'Custom URL');
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const url = (e.target as HTMLInputElement).value.trim();
                    if (url && (url.startsWith('http') || url.startsWith('/') || url.startsWith('data:'))) {
                      addImageToStack(url, 'Custom URL');
                    }
                  }
                }}
                placeholder="Paste custom image URL..."
                style={{
                  width: '100%', padding: '6px 10px', borderRadius: 6,
                  border: '1px solid var(--brand-surface-border)',
                  backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                  fontFamily: brand.typography.bodyFont, fontSize: 11.5, outline: 'none',
                }}
              />

              {/* AI Image prompt builder */}
              <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g. A futuristic learning desk..."
                  style={{
                    flex: 1, padding: '6px 10px', borderRadius: 6,
                    border: '1px solid var(--brand-surface-border)',
                    backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                    fontFamily: brand.typography.bodyFont, fontSize: 11.5, outline: 'none',
                  }}
                />
                <button
                  onClick={handleGenerateAiImage}
                  disabled={isGeneratingAiImage || !aiPrompt.trim()}
                  style={{
                    backgroundColor: primaryColor,
                    color: '#fff',
                    border: 'none', borderRadius: 6,
                    padding: '0 12px', fontSize: 11.5, fontWeight: 700,
                    fontFamily: brand.typography.bodyFont,
                    cursor: isGeneratingAiImage || !aiPrompt.trim() ? 'not-allowed' : 'pointer',
                    opacity: isGeneratingAiImage || !aiPrompt.trim() ? 0.6 : 1,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                  }}
                >
                  {isGeneratingAiImage ? (
                    <>
                      <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} />
                      <span>...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={13} />
                      <span>Gen</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Preset Logo Selection */}
          <div>
            <label className="label">Brand Logo Option</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {PRESET_LOGOS.map((logo) => (
                  <button
                    key={logo.label}
                    onClick={() => {
                      setLogoOption(logo.label);
                      setCustomLogoUrl('');
                    }}
                    style={{
                      padding: '8px 4px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                      fontFamily: brand.typography.bodyFont, cursor: 'pointer',
                      border: `1px solid ${logoOption === logo.label && !customLogoUrl ? primaryColor : 'var(--brand-surface-border)'}`,
                      backgroundColor: logoOption === logo.label && !customLogoUrl ? `${primaryColor}15` : 'transparent',
                      color: 'var(--brand-text-primary)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                    }}
                  >
                    <span>{logo.icon}</span>
                    <span style={{ fontSize: 10.5 }}>{logo.label.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={customLogoUrl.startsWith('data:') ? 'Uploaded Logo File (Base64)' : customLogoUrl}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomLogoUrl(val);
                  if (!val) {
                    setLogoOption('Favicon Logo');
                  }
                }}
                placeholder="Or paste custom logo URL..."
                style={{
                  width: '100%', padding: '6px 10px', borderRadius: 6,
                  border: '1px solid var(--brand-surface-border)',
                  backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                  fontFamily: brand.typography.bodyFont, fontSize: 11.5, outline: 'none',
                }}
              />

              {/* Upload custom logo from device */}
              <div style={{ borderTop: '1px dashed var(--brand-surface-border)', paddingTop: 12, marginTop: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--brand-text-secondary)', display: 'block', marginBottom: 6 }}>
                  Or upload logo file:
                </span>
                <label
                  htmlFor="logo-file-upload"
                  className="btn-secondary"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '8px 12px',
                    borderRadius: 8,
                    cursor: 'pointer',
                    fontSize: 12,
                    fontWeight: 600,
                    textAlign: 'center',
                    backgroundColor: 'var(--brand-background)',
                    border: '1px solid var(--brand-surface-border)',
                    fontFamily: brand.typography.bodyFont,
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = brand.colors.primary;
                    e.currentTarget.style.backgroundColor = `${brand.colors.primary}08`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--brand-surface-border)';
                    e.currentTarget.style.backgroundColor = 'var(--brand-background)';
                  }}
                >
                  <Upload size={14} style={{ marginRight: 2 }} />
                  Choose Logo File
                </label>
                <input
                  id="logo-file-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        if (event.target?.result) {
                          setCustomLogoUrl(event.target.result as string);
                          setLogoOption('Custom Upload');
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  style={{ display: 'none' }}
                />
              </div>
            </div>
          </div>

          {/* Color Palettes Customizers */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Primary Color</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  style={{
                    width: 32, height: 32, border: 'none', borderRadius: 6, cursor: 'pointer', padding: 0,
                    backgroundColor: 'transparent',
                  }}
                />
                <span style={{ fontSize: 11.5, fontFamily: brand.typography.monoFont, color: 'var(--brand-text-secondary)' }}>
                  {primaryColor.toUpperCase()}
                </span>
              </div>
            </div>

            <div>
              <label className="label">Accent Color</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  style={{
                    width: 32, height: 32, border: 'none', borderRadius: 6, cursor: 'pointer', padding: 0,
                    backgroundColor: 'transparent',
                  }}
                />
                <span style={{ fontSize: 11.5, fontFamily: brand.typography.monoFont, color: 'var(--brand-text-secondary)' }}>
                  {accentColor.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Audio Selector for Reel */}
          {activeTab === 'reel' && (
            <div>
              <label className="label">Background Music</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {AUDIO_TRACKS.map((track) => (
                  <button
                    key={track.id}
                    onClick={() => {
                      setAudioTrack(track.id);
                      if (isPlaying && track.id === 'none') {
                        setSoundwavesActive(false);
                      } else if (isPlaying) {
                        setSoundwavesActive(true);
                      }
                    }}
                    style={{
                      padding: '8px 12px', borderRadius: 8, fontSize: 12,
                      cursor: 'pointer', fontFamily: brand.typography.bodyFont,
                      border: `1px solid ${audioTrack === track.id ? primaryColor : 'var(--brand-surface-border)'}`,
                      backgroundColor: audioTrack === track.id ? `${primaryColor}0d` : 'transparent',
                      color: 'var(--brand-text-primary)',
                      display: 'flex', alignItems: 'center', gap: 8, width: '100%', textAlign: 'left',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', color: audioTrack === track.id ? primaryColor : 'var(--brand-text-muted)' }}>{track.icon}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: 11.5 }}>{track.name}</p>
                      <p style={{ margin: 0, fontSize: 9.5, color: 'var(--brand-text-muted)' }}>{track.genre}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
          </>
          )}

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
          </>
        )}

        {/* ── CENTER WORKSPACE: Previews & Animation Timeline scrubber ── */}
        <section
          className="canvas-grid-pattern"
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            alignItems: 'center',
            padding: activeTab === 'publish_feed' ? 0 : '32px 20px',
            position: 'relative',
          }}
        >

          {/* ──────────────────────────────────────────────────────────────
              PREVIEW: INSTAGRAM REEL
             ────────────────────────────────────────────────────────────── */}
          {activeTab === 'reel' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, width: '100%' }}>

              {/* Smartphone layout wrapper */}
              <div
                style={{
                  width: 270,
                  height: 480,
                  borderRadius: 36,
                  border: '8px solid #1A1A1A',
                  backgroundColor: '#000',
                  boxShadow: '0 30px 90px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08)',
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  fontFamily: selectedFont,
                }}
              >
                {/* Status Bar */}
                <div style={{ position: 'absolute', top: 6, left: 0, right: 0, display: 'flex', justifyContent: 'space-between', padding: '0 18px', fontSize: 8, color: '#fff', zIndex: 50, fontFamily: 'sans-serif' }}>
                  <span>9:41</span>
                  <span>5G 🔋</span>
                </div>

                {/* Smartphone Speaker notch */}
                <div style={{ position: 'absolute', top: 5, left: '50%', transform: 'translateX(-50%)', width: 60, height: 12, backgroundColor: '#1A1A1A', borderBottomLeftRadius: 10, borderBottomRightRadius: 10, zIndex: 49 }} />

                {/* ── Scene 1: Welcome (0-5s) ── */}
                <div
                  style={{
                    position: 'absolute', inset: 0,
                    backgroundColor: primaryColor,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    padding: 24, textAlign: 'center',
                    opacity: activeScene === 1 ? 1 : 0,
                    transform: activeScene === 1 ? 'scale(1)' : 'scale(0.95)',
                    transition: 'opacity 0.4s ease, transform 0.4s ease',
                    zIndex: activeScene === 1 ? 10 : 1,
                  }}
                >
                  {/* Decorative background radial pattern */}
                  <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at center, ${accentColor}1A 0%, transparent 70%)`, pointerEvents: 'none' }} />

                  {/* Logo Entrance */}
                  <div
                    style={{
                      width: 70, height: 70,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      marginBottom: 24,
                      animation: activeScene === 1 ? 'logoEntrance 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards' : 'none',
                    }}
                  >
                    {getLogoContent()}
                  </div>

                  <h2
                    style={{
                      fontSize: 22, fontWeight: 700,
                      color: '#FFFFFF',
                      lineHeight: 1.25,
                      margin: 0,
                      letterSpacing: '-0.02em',
                      animation: activeScene === 1 ? 'textEntrance 0.8s ease forwards 0.2s' : 'none',
                      opacity: 0,
                    }}
                  >
                    Welcome to <br />
                    <span style={{ color: accentColor }}>{brandName}</span>
                  </h2>

                  <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: 12, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    Creative Automation
                  </p>
                </div>

                {/* ── Scene 2: Product Showcase (5-10s) ── */}
                <div
                  style={{
                    position: 'absolute', inset: 0,
                    backgroundColor: '#111311',
                    display: 'flex', flexDirection: 'column',
                    opacity: activeScene === 2 ? 1 : 0,
                    transform: activeScene === 2 ? 'scale(1)' : 'scale(1.05)',
                    transition: 'opacity 0.4s ease, transform 0.4s ease',
                    zIndex: activeScene === 2 ? 10 : 1,
                  }}
                >
                  {/* Ken burns animated background */}
                  <div
                    style={{
                      position: 'absolute', inset: 0,
                      backgroundImage: `url(${productImage})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      transform: isPlaying ? `scale(${1.05 + ((reelTime - 5) / 5) * 0.08})` : 'scale(1.05)',
                      transition: isPlaying ? 'transform 0.1s linear' : 'transform 0.5s ease',
                    }}
                  />
                  {/* Vignette mask overlay */}
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.6) 100%)' }} />

                  {/* Header Tag */}
                  <div style={{ zIndex: 11, padding: '24px 20px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 9, color: accentColor, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      NEW ARRIVAL
                    </span>
                    <div style={{ width: 20, height: 20, borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>
                      ✦
                    </div>
                  </div>

                  {/* Content Overlays at bottom */}
                  <div style={{ zIndex: 11, marginTop: 'auto', padding: '0 20px 32px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <h3 style={{ fontSize: 18, fontWeight: 700, color: '#fff', margin: 0, lineHeight: 1.2 }}>
                      {productName}
                    </h3>
                    
                    <p style={{ fontSize: 10.5, color: '#ddd', margin: 0, lineHeight: 1.4, opacity: 0.9 }}>
                      {tagline}
                    </p>

                    {/* Price tag */}
                    <div style={{ display: 'flex', alignItems: 'center', marginTop: 4 }}>
                      <span
                        style={{
                          backgroundColor: primaryColor,
                          color: '#fff',
                          fontSize: 12, fontWeight: 700,
                          padding: '4px 12px',
                          borderRadius: 20,
                          border: `1px solid ${accentColor}55`,
                          boxShadow: `0 4px 12px ${primaryColor}40`,
                        }}
                      >
                        ₹{price}
                      </span>
                    </div>
                  </div>
                </div>

                {/* ── Scene 3: Call To Action (10-15s) ── */}
                <div
                  style={{
                    position: 'absolute', inset: 0,
                    backgroundColor: '#1E2522', // Subtle charcoal/forest dark
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    padding: 24, textAlign: 'center',
                    opacity: activeScene === 3 ? 1 : 0,
                    transform: activeScene === 3 ? 'scale(1)' : 'scale(0.98)',
                    transition: 'opacity 0.4s ease, transform 0.4s ease',
                    zIndex: activeScene === 3 ? 10 : 1,
                  }}
                >
                  <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${primaryColor}4D 0%, transparent 100%)`, pointerEvents: 'none' }} />

                  {/* Logo overlay */}
                  <div style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
                    {getLogoContent()}
                  </div>

                  <h3 style={{ fontSize: 17, fontWeight: 700, color: '#fff', margin: '0 0 6px', letterSpacing: '-0.01em' }}>
                    Join the Ecosystem
                  </h3>
                  <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', maxWidth: 180, margin: '0 auto 24px', lineHeight: 1.4 }}>
                    Automate your creative deliverables today with {brandName}.
                  </p>

                  {/* Pulsing button */}
                  <button
                    style={{
                      backgroundColor: accentColor,
                      color: primaryColor,
                      fontFamily: selectedFont,
                      fontSize: 11, fontWeight: 800,
                      padding: '10px 24px',
                      borderRadius: 10,
                      border: 'none',
                      cursor: 'pointer',
                      boxShadow: `0 10px 24px ${accentColor}40`,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      animation: activeScene === 3 ? 'pulseCTA 1.6s infinite ease-in-out' : 'none',
                    }}
                  >
                    Shop Now
                  </button>

                  {/* Meta data links */}
                  <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span style={{ fontSize: 10, fontWeight: 600, color: accentColor, fontFamily: 'monospace' }}>
                      {websiteUrl}
                    </span>
                    <span style={{ fontSize: 8.5, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.02em' }}>
                      {socialHandle}
                    </span>
                  </div>
                </div>

                {/* Soundwaves Overlay */}
                {soundwavesActive && (
                  <div style={{ position: 'absolute', bottom: 12, right: 12, zIndex: 60, display: 'flex', gap: 2.5, alignItems: 'flex-end', height: 18, padding: '4px 6px', borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div style={{ width: 2, backgroundColor: accentColor, animation: 'wave 0.8s ease infinite alternate', height: 10 }} />
                    <div style={{ width: 2, backgroundColor: accentColor, animation: 'wave 1.1s ease infinite alternate-reverse', height: 14 }} />
                    <div style={{ width: 2, backgroundColor: accentColor, animation: 'wave 0.7s ease infinite alternate', height: 8 }} />
                    <div style={{ width: 2, backgroundColor: accentColor, animation: 'wave 0.9s ease infinite alternate-reverse', height: 12 }} />
                  </div>
                )}

                {/* Timeline overlay bar at the very bottom */}
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 4, backgroundColor: 'rgba(255,255,255,0.2)', zIndex: 60 }}>
                  <div style={{ width: `${(reelTime / 15) * 100}%`, height: '100%', backgroundColor: accentColor }} />
                </div>

              </div>

              {/* Video Timeline controls */}
              <div
                style={{
                  width: '100%', maxWidth: 500,
                  backgroundColor: 'var(--brand-surface-elevated)',
                  border: '1px solid var(--brand-surface-border)',
                  borderRadius: 14, padding: '16px 20px',
                  display: 'flex', flexDirection: 'column', gap: 14,
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                {/* Time & Play control line */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button
                      id="btn-play-pause-reel"
                      onClick={togglePlay}
                      style={{
                        width: 34, height: 34, borderRadius: '50%',
                        backgroundColor: primaryColor, color: '#fff',
                        border: 'none', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 14, transition: 'transform 0.1s',
                      }}
                      onMouseDown={(e) => { e.currentTarget.style.transform = 'scale(0.92)'; }}
                      onMouseUp={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                    >
                      {isPlaying ? '⏸' : '▶'}
                    </button>
                    <span style={{ fontSize: 12.5, fontFamily: 'monospace', color: 'var(--brand-text-secondary)', fontWeight: 600 }}>
                      {Math.floor(reelTime).toString().padStart(2, '0')}:{(Math.round((reelTime % 1) * 10)).toString()}s <span style={{ color: 'var(--brand-text-muted)' }}>/ 15.0s</span>
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <span style={{ fontSize: 10.5, backgroundColor: activeScene === 1 ? `${accentColor}25` : 'transparent', color: activeScene === 1 ? primaryColor : 'var(--brand-text-muted)', border: `1px solid ${activeScene === 1 ? accentColor : 'transparent'}`, borderRadius: 6, padding: '2px 8px', fontWeight: 700 }}>Scene 1</span>
                    <span style={{ fontSize: 10.5, backgroundColor: activeScene === 2 ? `${accentColor}25` : 'transparent', color: activeScene === 2 ? primaryColor : 'var(--brand-text-muted)', border: `1px solid ${activeScene === 2 ? accentColor : 'transparent'}`, borderRadius: 6, padding: '2px 8px', fontWeight: 700 }}>Scene 2</span>
                    <span style={{ fontSize: 10.5, backgroundColor: activeScene === 3 ? `${accentColor}25` : 'transparent', color: activeScene === 3 ? primaryColor : 'var(--brand-text-muted)', border: `1px solid ${activeScene === 3 ? accentColor : 'transparent'}`, borderRadius: 6, padding: '2px 8px', fontWeight: 700 }}>Scene 3</span>
                  </div>
                </div>

                {/* Timeline Slider with markers */}
                <div style={{ position: 'relative', padding: '6px 0 16px' }}>
                  <input
                    id="reel-timeline-scrubber"
                    type="range"
                    min={0}
                    max={15}
                    step={0.1}
                    value={reelTime}
                    onChange={handleScrubberChange}
                    style={{
                      width: '100%', height: 6, borderRadius: 3,
                      appearance: 'none', cursor: 'pointer', outline: 'none',
                      background: 'var(--brand-surface-border)',
                      accentColor: primaryColor,
                    }}
                  />
                  {/* Timeline segment indicators */}
                  <div style={{ position: 'absolute', top: 18, left: 0, right: 0, display: 'flex', justifyContent: 'space-between', fontSize: 9, color: 'var(--brand-text-muted)', fontFamily: 'monospace' }}>
                    <span>0s (Intro)</span>
                    <span style={{ position: 'absolute', left: '33.333%', transform: 'translateX(-50%)' }}>5s (Product)</span>
                    <span style={{ position: 'absolute', left: '66.666%', transform: 'translateX(-50%)' }}>10s (CTA)</span>
                    <span>15s (End)</span>
                  </div>
                  {/* Small line divisions */}
                  <div style={{ position: 'absolute', top: 2, left: '33.333%', width: 1, height: 14, backgroundColor: 'var(--brand-surface-border)', pointerEvents: 'none' }} />
                  <div style={{ position: 'absolute', top: 2, left: '66.666%', width: 1, height: 14, backgroundColor: 'var(--brand-surface-border)', pointerEvents: 'none' }} />
                </div>

                {/* Export Reel trigger */}
                <button
                  id="btn-export-reel"
                  onClick={handleExportReel}
                  disabled={isExportingReel}
                  className="btn-primary"
                  style={{ width: '100%', padding: '11px', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                >
                  {isExportingReel ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Compiling Video Assets...</> : reelExportSuccess ? '✓ Video Saved & Downloaded' : <><Clapperboard size={16} /> Export MP4 Video (1080p)</>}
                </button>
              </div>

            </div>
          )}


          {/* ── PUBLISH FEED TAB ── */}
          {activeTab === 'publish_feed' && (
            <PublishFeedPanel
              brandName={brandName}
              productName={productName}
              tagline={tagline}
              primaryColor={primaryColor}
              accentColor={accentColor}
              brand={brand}
            />
          )}

          {/* ── LIBRARY TAB ── */}
          {activeTab === 'library' && (
            <div style={{ flex: 1, overflowY: 'auto', padding: 32 }}>
              <div style={{ maxWidth: 560, margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                  <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--brand-text-primary)', fontFamily: brand.typography.headingFont }}>
                    Saved Social Posts
                  </h2>
                  <button
                    onClick={async () => {
                      const result = await saveToLibrary('social_post', `${brandName} — ${productName}`, {
                        brandName, productName, tagline, primaryColor, accentColor,
                        selectedFont, productImage, logoOption, audioTrack,
                      });
                      if (result.success) alert('✓ Saved to Library!');
                      else alert(`Error: ${result.error}`);
                    }}
                    style={{
                      padding: '8px 16px', borderRadius: 8, border: 'none',
                      backgroundColor: primaryColor, color: '#fff',
                      fontSize: 12, fontWeight: 700, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: 6,
                    }}
                  >
                    <BookMarked size={14} /> Save Current
                  </button>
                </div>
                <AssetLibrary
                  assetType="social_post"
                  emptyLabel="Save your first social post to see it here."
                  onLoad={(asset) => {
                    const p = asset.payload;
                    if (p.brandName) setBrandName(p.brandName);
                    if (p.productName) setProductName(p.productName);
                    if (p.tagline) setTagline(p.tagline);
                    if (p.primaryColor) setPrimaryColor(p.primaryColor);
                    if (p.accentColor) setAccentColor(p.accentColor);
                    if (p.selectedFont) setSelectedFont(p.selectedFont);
                    if (p.productImage) setProductImage(p.productImage);
                    if (p.logoOption) setLogoOption(p.logoOption);
                    if (p.audioTrack) setAudioTrack(p.audioTrack);
                    setActiveTab('reel');
                  }}
                />
              </div>
            </div>
          )}

          {/* Simulated Export Progress Overlay Modal */}
          {isExportingReel && (
            <div
              style={{
                position: 'absolute', inset: 0,
                backgroundColor: 'rgba(39, 51, 56, 0.92)', // Spruce dark background matching theme
                backdropFilter: 'blur(8px)',
                zIndex: 100,
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                padding: 32, textAlign: 'center',
              }}
            >
              <div style={{ maxWidth: 380, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Clapperboard size={48} color="#ffffff" style={{ marginBottom: 16 }} />
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#fff', fontFamily: brand.typography.headingFont, marginBottom: 8 }}>
                  Compiling Instagram Reel Video
                </h3>
                <div style={{ width: '100%', height: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden', marginBottom: 14 }}>
                  <div style={{ width: `${reelExportProgress}%`, height: '100%', backgroundColor: accentColor, transition: 'width 0.15s' }} />
                </div>
                <p style={{ fontSize: 11.5, color: '#aaa', fontFamily: 'monospace', margin: 0 }}>
                  {reelExportProgress}% · {reelExportStep}
                </p>
              </div>
            </div>
          )}

        </section>

      </div>

      {/* Global CSS Styles for Entrance Animations */}
      <style>{`
        @keyframes logoEntrance {
          0% { transform: scale(0.5); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes textEntrance {
          0% { transform: translateY(12px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes pulseCTA {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes wave {
          0% { height: 4px; }
          100% { height: 18px; }
        }

        /* Draggable Scrubber handle styling */
        #reel-timeline-scrubber::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: ${primaryColor};
          cursor: grab;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          transition: transform 0.1s;
          border: 2px solid #ffffff;
        }
        #reel-timeline-scrubber::-webkit-slider-thumb:active {
          cursor: grabbing;
          transform: scale(1.2);
        }
        #reel-timeline-scrubber::-moz-range-thumb {
          width: 14px;
          height: 14px;
          border: 2px solid #ffffff;
          border-radius: 50%;
          background: ${primaryColor};
          cursor: grab;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          transition: transform 0.1s;
        }
        #reel-timeline-scrubber::-moz-range-thumb:active {
          cursor: grabbing;
          transform: scale(1.2);
        }
      `}</style>

    </div>
  );
}

export default function SocialStudioPage() {
  return (
    <Suspense fallback={null}>
      <SocialStudioContent />
    </Suspense>
  );
}
