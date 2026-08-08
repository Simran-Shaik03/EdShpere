import mongoose, { Schema, Document } from 'mongoose';

export interface IApiKeys {
  gemini?: string;        // AES-256 encrypted
  groq?: string;
  openRouter?: string;
  pollinations?: string;
  unsplash?: string;
  adobe?: string;
}

export interface IApiUsage {
  geminiCalls: number;
  groqCalls: number;
  openRouterCalls: number;
  pollinationsCalls: number;
  totalCalls: number;
  lastReset: Date;
}

export interface IPreferences {
  defaultBrand: string;
  theme: 'dark' | 'light' | 'auto';
}

export interface IUser extends Document {
  email: string;
  username: string;
  passwordHash?: string;
  googleId?: string;
  avatar?: string;
  bio?: string;
  apiKeys?: IApiKeys;
  apiUsage?: IApiUsage;
  preferences?: IPreferences;
  createdAt: Date;
}

const ApiKeysSchema = new Schema({
  gemini: { type: String },
  groq: { type: String },
  openRouter: { type: String },
  pollinations: { type: String },
  unsplash: { type: String },
  adobe: { type: String },
}, { _id: false });

const ApiUsageSchema = new Schema({
  geminiCalls: { type: Number, default: 0 },
  groqCalls: { type: Number, default: 0 },
  openRouterCalls: { type: Number, default: 0 },
  pollinationsCalls: { type: Number, default: 0 },
  totalCalls: { type: Number, default: 0 },
  lastReset: { type: Date, default: Date.now },
}, { _id: false });

const PreferencesSchema = new Schema({
  defaultBrand: { type: String, default: 'edmentor' },
  theme: { type: String, enum: ['dark', 'light', 'auto'], default: 'dark' },
}, { _id: false });

const UserSchema: Schema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  username: { type: String, required: true },
  passwordHash: { type: String },
  googleId: { type: String },
  avatar: { type: String },
  bio: { type: String, maxlength: 280 },
  apiKeys: { type: ApiKeysSchema, default: () => ({}) },
  apiUsage: { type: ApiUsageSchema, default: () => ({}) },
  preferences: { type: PreferencesSchema, default: () => ({}) },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IUser>('User', UserSchema);
