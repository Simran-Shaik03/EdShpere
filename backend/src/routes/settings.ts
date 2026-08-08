import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import type { AuthRequest } from '../middleware/auth.js';
import User from '../models/User.js';
import { encrypt, decrypt, maskKey } from '../services/crypto.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// ─────────────────────────────────────────────────────────────
//  GET /api/settings/profile
//  Returns user profile (no sensitive fields)
// ─────────────────────────────────────────────────────────────
router.get('/profile', async (req: AuthRequest, res) => {
  try {
    const user = await User.findById(req.user!.id).select('-passwordHash -apiKeys');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      avatar: user.avatar || null,
      bio: user.bio || '',
      preferences: user.preferences || {},
      apiUsage: user.apiUsage || {},
      createdAt: user.createdAt,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
//  PUT /api/settings/profile
//  Update username, bio, avatar, preferences
// ─────────────────────────────────────────────────────────────
router.put('/profile', async (req: AuthRequest, res) => {
  const { username, bio, avatar, preferences } = req.body;

  try {
    const user = await User.findById(req.user!.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (username && username.trim()) user.username = username.trim();
    if (bio !== undefined) user.bio = bio.slice(0, 280);
    if (avatar !== undefined) user.avatar = avatar;
    if (preferences) {
      user.preferences = { ...(user.preferences as any || {}), ...preferences };
    }

    await user.save();
    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
//  GET /api/settings/api-keys
//  Returns masked API key status (never reveals actual keys)
// ─────────────────────────────────────────────────────────────
router.get('/api-keys', async (req: AuthRequest, res) => {
  try {
    const user = await User.findById(req.user!.id).select('apiKeys');
    if (!user) return res.status(404).json({ error: 'User not found' });

    const keys = user.apiKeys || {};
    const providers = ['gemini', 'groq', 'openRouter', 'pollinations', 'unsplash', 'adobe'] as const;

    const maskedKeys: Record<string, { configured: boolean; masked: string | null }> = {};
    for (const provider of providers) {
      const encryptedKey = (keys as any)[provider];
      if (encryptedKey) {
        try {
          const decrypted = decrypt(encryptedKey);
          maskedKeys[provider] = {
            configured: true,
            masked: decrypted ? maskKey(decrypted) : null,
          };
        } catch {
          maskedKeys[provider] = { configured: false, masked: null };
        }
      } else {
        maskedKeys[provider] = { configured: false, masked: null };
      }
    }

    res.json({ apiKeys: maskedKeys });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
//  PUT /api/settings/api-keys
//  Save / update user API keys (encrypted before storing)
//  Body: { provider: 'gemini' | 'groq' | ..., key: 'sk-...' }
// ─────────────────────────────────────────────────────────────
router.put('/api-keys', async (req: AuthRequest, res) => {
  const { provider, key } = req.body;

  const validProviders = ['gemini', 'groq', 'openRouter', 'pollinations', 'unsplash', 'adobe'];
  if (!provider || !validProviders.includes(provider)) {
    return res.status(400).json({ error: 'Invalid provider name' });
  }

  try {
    const user = await User.findById(req.user!.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (!user.apiKeys) user.apiKeys = {};

    if (!key || key.trim() === '') {
      // Remove the key
      (user.apiKeys as any)[provider] = undefined;
    } else {
      // Encrypt and store
      (user.apiKeys as any)[provider] = encrypt(key.trim());
    }

    user.markModified('apiKeys');
    await user.save();

    res.json({ message: `${provider} API key ${key ? 'saved' : 'removed'} successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
//  GET /api/settings/api-usage
//  Returns usage counters per provider
// ─────────────────────────────────────────────────────────────
router.get('/api-usage', async (req: AuthRequest, res) => {
  try {
    const user = await User.findById(req.user!.id).select('apiUsage');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({ apiUsage: user.apiUsage || {} });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
//  POST /api/settings/increment-usage
//  Called internally when AI features are used
//  Body: { provider: 'gemini' | 'groq' | 'openRouter' | 'pollinations' }
// ─────────────────────────────────────────────────────────────
router.post('/increment-usage', async (req: AuthRequest, res) => {
  const { provider } = req.body;

  const validProviders = ['gemini', 'groq', 'openRouter', 'pollinations'];
  if (!provider || !validProviders.includes(provider)) {
    return res.status(400).json({ error: 'Invalid provider' });
  }

  const fieldMap: Record<string, string> = {
    gemini: 'apiUsage.geminiCalls',
    groq: 'apiUsage.groqCalls',
    openRouter: 'apiUsage.openRouterCalls',
    pollinations: 'apiUsage.pollinationsCalls',
  };

  const field = fieldMap[provider as string];
  if (!field) {
    return res.status(400).json({ error: 'Invalid provider' });
  }

  try {
    await User.findByIdAndUpdate(req.user!.id, {
      $inc: {
        [field]: 1,
        'apiUsage.totalCalls': 1,
      }
    });
    res.json({ message: 'Usage incremented' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────
//  GET /api/settings/resolve-key/:provider
//  Returns the actual (decrypted) user API key for server-side use.
//  This is used INTERNALLY by other backend routes to resolve user keys.
// ─────────────────────────────────────────────────────────────
router.get('/resolve-key/:provider', async (req: AuthRequest, res) => {
  const provider = req.params.provider as string;
  const validProviders = ['gemini', 'groq', 'openRouter', 'pollinations', 'unsplash', 'adobe'];
  if (!provider || !validProviders.includes(provider)) {
    return res.status(400).json({ error: 'Invalid provider' });
  }

  try {
    const user = await User.findById(req.user!.id).select('apiKeys');
    if (!user || !user.apiKeys) {
      return res.json({ key: null }); // No user key, fall back to app env key
    }

    const encryptedKey = (user.apiKeys as any)[provider];
    if (!encryptedKey) return res.json({ key: null });

    const decrypted = decrypt(encryptedKey);
    res.json({ key: decrypted }); // Only sent over HTTPS in production
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
