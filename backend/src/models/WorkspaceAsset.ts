import mongoose, { Schema, Document } from 'mongoose';

export interface IWorkspaceAsset extends Document {
  userId: mongoose.Types.ObjectId;
  assetType: 'poster' | 'resume' | 'image' | 'certificate';
  name: string;
  payload: any; // Storing the JSON of the asset design
  thumbnailUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const WorkspaceAssetSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  assetType: { type: String, required: true },
  name: { type: String, default: 'Untitled Asset' },
  payload: { type: Schema.Types.Mixed, required: true },
  thumbnailUrl: { type: String },
}, { timestamps: true });

export default mongoose.model<IWorkspaceAsset>('WorkspaceAsset', WorkspaceAssetSchema);
