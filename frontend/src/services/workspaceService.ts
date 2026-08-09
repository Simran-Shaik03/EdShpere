const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';
const API_URL = `${BACKEND_URL.replace(/\/$/, '')}/api`;
const TOKEN_KEY = 'edsphere:auth:token';

export interface WorkspaceAssetPayload {
  assetType: 'poster' | 'resume' | 'image' | 'certificate' | 'badge' | 'social_post' | 'reel' | 'slide';
  name: string;
  payload: any;
  thumbnailUrl?: string;
  id?: string; // If updating
}

export const workspaceService = {
  getHeaders() {
    const token = typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  },

  async getAssets() {
    const res = await fetch(`${API_URL}/workspaces`, {
      method: 'GET',
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch workspaces');
    return res.json();
  },

  async saveAsset(data: WorkspaceAssetPayload) {
    const res = await fetch(`${API_URL}/workspaces/save`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to save workspace asset');
    return res.json();
  },

  async deleteAsset(id: string) {
    const res = await fetch(`${API_URL}/workspaces/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete workspace asset');
    return res.json();
  }
};
