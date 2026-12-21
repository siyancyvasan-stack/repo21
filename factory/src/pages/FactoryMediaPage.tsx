import React, { useEffect, useState } from 'react';
import { Copy, Image as ImageIcon, Loader2, Search, Trash2, Upload } from 'lucide-react';
import { FactoryLayout } from '../components/layout/FactoryLayout';
import { useToast } from '../context/ToastContext';
import { deleteMediaFile, loadMediaFiles, MediaFileItem, uploadMediaFile } from '../services/mediaApi';

const formatBytes = (bytes: number) => {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const FactoryMediaPage: React.FC = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<MediaFileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const list = await loadMediaFiles({ search });
      setItems(list);
    } catch (err) {
      showToast('Media Unavailable', err instanceof Error ? err.message : 'Unable to load your media files.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchMedia();
    }, 200);
    return () => clearTimeout(timer);
  }, [search]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await uploadMediaFile(file);
      }
      showToast('Uploaded', `${files.length} file(s) uploaded to My Media.`, 'success');
      await fetchMedia();
    } catch (err) {
      showToast('Upload Failed', err instanceof Error ? err.message : 'Could not upload file.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (item: MediaFileItem) => {
    setDeletingId(item.id);
    try {
      await deleteMediaFile(item.id);
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      showToast('Deleted', `${item.originalName} removed from your media.`, 'success');
    } catch (err) {
      showToast('Delete Failed', err instanceof Error ? err.message : 'Could not delete file.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <FactoryLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
              <ImageIcon className="h-6 w-6 text-indigo-600" />
              <span>My Media Library</span>
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage your uploaded product and factory images
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg hover:bg-indigo-500">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            <span>{uploading ? 'Uploading…' : 'Upload Media'}</span>
            <input
              type="file"
              multiple
              className="sr-only"
              accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
              disabled={uploading}
              onChange={(e) => {
                void handleUpload(e.target.files);
                e.target.value = '';
              }}
            />
          </label>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your uploaded media files…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
            <ImageIcon className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-bold text-slate-700">No uploaded media files yet</p>
            <p className="mt-1 text-xs text-slate-500">Upload images to reuse them across products.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => (
              <div key={item.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="aspect-video w-full overflow-hidden bg-slate-100">
                  {item.mimeType?.startsWith('image/') ? (
                    <img
                      src={item.publicUrl}
                      alt={item.originalName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs font-bold text-slate-500">
                      {item.mimeType || 'FILE'}
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                  <div>
                    <p className="truncate text-xs font-extrabold text-slate-900" title={item.originalName}>
                      {item.originalName}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-slate-500">
                      {formatBytes(item.sizeBytes)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard.writeText(item.publicUrl);
                        showToast('Copied', 'Media URL copied to clipboard.', 'success');
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-700"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy URL
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === item.id}
                      onClick={() => void handleDelete(item)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-500 hover:text-rose-600 disabled:opacity-50"
                    >
                      {deletingId === item.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </FactoryLayout>
  );
};
