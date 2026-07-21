import { useState, FormEvent, ChangeEvent } from 'react';
import type { Content } from '../types';

interface UploadFormProps {
  initialData?: Content;
  onSubmit: (data: {
    title: string;
    body: string;
    linkUrl: string;
    file?: File | null;
    removeFile?: boolean;
  }) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

const ALLOWED_TYPES = '.pdf,.doc,.docx,.png,.jpg,.jpeg,.gif,.webp';
const MAX_FILE_SIZE_MB = 50;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export default function UploadForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = 'Publish content',
}: UploadFormProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [body, setBody] = useState(initialData?.body || '');
  const [linkUrl, setLinkUrl] = useState(initialData?.link_url || '');
  const [file, setFile] = useState<File | null>(null);
  const [removeFile, setRemoveFile] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    if (selected && selected.size > MAX_FILE_SIZE_BYTES) {
      setError(`File must be ${MAX_FILE_SIZE_MB} MB or smaller`);
      setFile(null);
      e.target.value = '';
      return;
    }
    setError('');
    setFile(selected);
    setRemoveFile(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await onSubmit({ title, body, linkUrl, file, removeFile });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const showExistingFile = initialData?.file_path && !removeFile && !file;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-navy-700 mb-1">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          id="title"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Week 3 Lecture Notes"
          className="w-full px-3 py-2 border border-navy-200 rounded-lg text-navy-900 placeholder:text-navy-300 focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent"
        />
      </div>

      <div>
        <label htmlFor="body" className="block text-sm font-medium text-navy-700 mb-1">
          Notes / body
        </label>
        <textarea
          id="body"
          rows={8}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your notes, announcement, or description here…"
          className="w-full px-3 py-2 border border-navy-200 rounded-lg text-navy-900 placeholder:text-navy-300 focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent resize-y min-h-[120px]"
        />
      </div>

      <div>
        <label htmlFor="linkUrl" className="block text-sm font-medium text-navy-700 mb-1">
          External link <span className="text-navy-400 font-normal">(optional)</span>
        </label>
        <input
          id="linkUrl"
          type="url"
          value={linkUrl}
          onChange={(e) => setLinkUrl(e.target.value)}
          placeholder="https://…"
          className="w-full px-3 py-2 border border-navy-200 rounded-lg text-navy-900 placeholder:text-navy-300 focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent"
        />
      </div>

      <div>
        <label htmlFor="file" className="block text-sm font-medium text-navy-700 mb-1">
          File attachment <span className="text-navy-400 font-normal">(optional)</span>
        </label>
        {showExistingFile && (
          <div className="flex items-center gap-3 mb-2 p-3 bg-navy-50 rounded-lg text-sm">
            <span className="text-navy-600 truncate flex-1">
              Current file: {initialData.file_name}
            </span>
            <button
              type="button"
              onClick={() => setRemoveFile(true)}
              className="text-red-600 hover:text-red-700 text-xs font-medium shrink-0"
            >
              Remove
            </button>
          </div>
        )}
        <input
          id="file"
          type="file"
          accept={ALLOWED_TYPES}
          onChange={handleFileChange}
          className="w-full text-sm text-navy-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-navy-100 file:text-navy-700 hover:file:bg-navy-200 file:cursor-pointer"
        />
        <p className="text-xs text-navy-400 mt-1">PDF, Word, or image files up to {MAX_FILE_SIZE_MB} MB</p>
      </div>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>
      )}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="bg-navy-900 text-white py-2.5 px-6 rounded-lg font-medium hover:bg-navy-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-navy-500 hover:text-navy-700 py-2.5 px-4 text-sm"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
