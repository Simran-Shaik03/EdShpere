import mongoose, { Schema, Document } from 'mongoose';

export type AssetType = 'poster' | 'resume' | 'image' | 'certificate' | 'badge' | 'social_post' | 'reel' | 'slide';

export interface IWorkspaceAsset extends Document {
  userId: mongoose.Types.ObjectId;
  assetType: AssetType;
  name: string;
  payload: any; // Storing the JSON of the asset design
  thumbnailUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const WorkspaceAssetSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  assetType: {
    type: String,
    required: true,
    enum: ['poster', 'resume', 'image', 'certificate', 'badge', 'social_post', 'reel', 'slide'],
  },
  name: { type: String, default: 'Untitled Asset' },
  payload: { type: Schema.Types.Mixed, required: true },
  thumbnailUrl: { type: String },
}, { timestamps: true });

// Index for fast per-user, per-type queries
WorkspaceAssetSchema.index({ userId: 1, assetType: 1 });

export default mongoose.model<IWorkspaceAsset>('WorkspaceAsset', WorkspaceAssetSchema);
