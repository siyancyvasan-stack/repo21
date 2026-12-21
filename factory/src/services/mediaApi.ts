import { apiRequest, getAccessToken, resolveApiAssetUrl } from './apiClient';

export interface MediaFileItem {
  id: string;
  originalName: string;
  storageKey: string;
  publicUrl: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  uploadedById?: string;
  uploadedByName?: string;
  uploadedByRole?: string;
}

export const loadMediaFiles = async (params?: { search?: string }): Promise<MediaFileItem[]> => {
  const q = new URLSearchParams();
  if (params?.search?.trim()) q.set('search', params.search.trim());
  const query = q.toString() ? `?${q.toString()}` : '';
  const res = await apiRequest<{ items?: MediaFileItem[] }>(`/api/v1/files${query}`);
  return (res.items ?? []).map((item) => ({
    ...item,
    publicUrl: resolveApiAssetUrl(item.publicUrl || `/media/${item.storageKey}`),
  }));
};

export const uploadMediaFile = async (file: File): Promise<MediaFileItem> => {
  const form = new FormData();
  form.append('file', file);
  const item = await apiRequest<MediaFileItem>('/api/v1/files', {
    method: 'POST',
    body: form,
  });
  return {
    ...item,
    publicUrl: resolveApiAssetUrl(item.publicUrl || `/media/${item.storageKey}`),
  };
};

export const deleteMediaFile = async (id: string): Promise<void> => {
  await apiRequest<void>(`/api/v1/files/${id}`, { method: 'DELETE' });
};

export const mediaItemToFile = async (item: MediaFileItem): Promise<File> => {
  const token = getAccessToken();
  const res = await fetch(item.publicUrl, {
    credentials: 'include',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!res.ok) {
    throw new Error('Unable to load selected media file');
  }
  const blob = await res.blob();
  return new File([blob], item.originalName || 'media.jpg', {
    type: item.mimeType || blob.type || 'image/jpeg',
  });
};
