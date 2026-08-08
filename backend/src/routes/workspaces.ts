import express from 'express';
import jwt from 'jsonwebtoken';
import WorkspaceAsset from '../models/WorkspaceAsset.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-local-dev';

// Middleware to protect routes
const authMiddleware = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Get all assets for a user, optionally filtered by assetType
router.get('/', authMiddleware, async (req: any, res: any) => {
  try {
    const query: any = { userId: req.user.id };
    if (req.query.type) {
      query.assetType = req.query.type;
    }
    const assets = await WorkspaceAsset.find(query).sort({ updatedAt: -1 });
    res.json(assets);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch workspaces' });
  }
});

// Save or Update an asset
router.post('/save', authMiddleware, async (req: any, res: any) => {
  const { id, assetType, name, payload, thumbnailUrl } = req.body;

  try {
    if (id) {
      // Update existing
      const asset = await WorkspaceAsset.findOneAndUpdate(
        { _id: id, userId: req.user.id },
        { name, payload, thumbnailUrl, updatedAt: new Date() },
        { new: true }
      );
      if (!asset) return res.status(404).json({ error: 'Asset not found' });
      return res.json(asset);
    } else {
      // Create new
      const asset = new WorkspaceAsset({
        userId: req.user.id,
        assetType,
        name: name || 'Untitled Asset',
        payload,
        thumbnailUrl
      });
      await asset.save();
      return res.json(asset);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to save workspace' });
  }
});

// Delete an asset
router.delete('/:id', authMiddleware, async (req: any, res: any) => {
  try {
    const asset = await WorkspaceAsset.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!asset) return res.status(404).json({ error: 'Asset not found' });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete workspace asset' });
  }
});

export default router;
