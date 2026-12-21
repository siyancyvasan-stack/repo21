import React, { useEffect, useState } from 'react';
import { Check, Image as ImageIcon, Loader2, Search, Upload } from 'lucide-react';
import { Modal } from './Modal';
import { loadMediaFiles, MediaFileItem, mediaItemToFile, uploadMediaFile } from '../../services/mediaApi';

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (file: File, item: MediaFileItem) => void;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  isOpen,
  onClose,
  onSelect,
}) => {
  const [items, setItems] = useState<MediaFileItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const fetchItems = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await loadMediaFiles({ search });
      setItems(list.filter((m) => m.mimeType?.startsWith('image/')));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your media files.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    void fetchItems();
  }, [isOpen, search]);

  const handleUploadNew = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const uploaded = await uploadMediaFile(file);
      setItems((prev) => [uploaded, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleChoose = async (item: MediaFileItem) => {
    setSelectingId(item.id);
    setError('');
    try {
      const file = await mediaItemToFile(item);
      onSelect(file, item);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to select media file.');
    } finally {
      setSelectingId(null);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Choose from My Media" maxWidth="xl" zIndexClass="z-[10050]">
      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your uploaded media…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-indigo-500"
            />
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500">
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            <span>{uploading ? 'Uploading…' : 'Upload'}</span>
            <input
              type="file"
              className="sr-only"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) void handleUploadNew(f);
              }}
            />
          </label>
        </div>

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
            {error}
          </p>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center">
            <ImageIcon className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-xs font-semibold text-slate-500">No uploaded media images found.</p>
          </div>
        ) : (
          <div className="grid max-h-[380px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={selectingId === item.id}
                onClick={() => void handleChoose(item)}
                className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-left transition hover:border-indigo-500 hover:shadow-md"
              >
                <div className="aspect-square w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.publicUrl}
                    alt={item.originalName}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                </div>
                <div className="p-2">
                  <p className="truncate text-[11px] font-bold text-slate-800">{item.originalName}</p>
                </div>
                <div className="absolute right-2 top-2 rounded-full bg-indigo-600 p-1 text-white opacity-0 shadow transition group-hover:opacity-100">
                  {selectingId === item.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};
