import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import UploadForm from '../components/UploadForm';
import { useAuth } from '../context/AuthContext';
import {
  createContent,
  updateContent,
  uploadFile,
  fetchContentById,
  canManageContent,
} from '../api';
import type { Content } from '../types';

export default function UploadPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { profile, session } = useAuth();
  const [existing, setExisting] = useState<Content | null>(null);
  const [loading, setLoading] = useState(isEditing);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditing || !id) return;

    const load = async () => {
      try {
        const data = await fetchContentById(parseInt(id, 10));
        if (profile && !canManageContent(profile, data)) {
          setError('You can only edit your own content');
          return;
        }
        setExisting(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load content');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEditing, profile]);

  const handleSubmit = async (formData: {
    title: string;
    body: string;
    linkUrl: string;
    file?: File | null;
    removeFile?: boolean;
  }) => {
    if (!profile || !session) return;

    let filePath: string | undefined;
    let fileName: string | undefined;

    if (formData.file) {
      const uploadResult = await uploadFile(formData.file, session.user.id);
      filePath = uploadResult.filePath;
      fileName = uploadResult.fileName;
    }

    if (isEditing && existing) {
      const updated = await updateContent(existing.id, {
        title: formData.title,
        body: formData.body,
        linkUrl: formData.linkUrl || undefined,
        filePath,
        fileName,
        removeFile: formData.removeFile,
        existingFilePath: existing.file_path,
      });
      navigate(`/content/${updated.id}`);
    } else {
      const created = await createContent(session.user.id, {
        title: formData.title,
        body: formData.body,
        linkUrl: formData.linkUrl || undefined,
        filePath,
        fileName,
      });
      navigate(`/content/${created.id}`);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4 max-w-2xl">
        <div className="h-8 bg-navy-100 rounded w-1/3" />
        <div className="h-64 bg-navy-50 rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error}</p>
        <button onClick={() => navigate('/')} className="text-navy-600 text-sm underline">
          Back to feed
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="font-serif text-2xl font-semibold text-navy-900">
          {isEditing ? 'Edit content' : 'Upload content'}
        </h1>
        <p className="text-navy-500 text-sm mt-1">
          {isEditing
            ? 'Update your shared notes, announcement, or resource.'
            : 'Share notes, announcements, or resources with fellow faculty.'}
        </p>
      </div>

      <div className="bg-white rounded-xl border border-navy-200 shadow-sm p-6 sm:p-8">
        <UploadForm
          initialData={existing || undefined}
          onSubmit={handleSubmit}
          onCancel={() => navigate(isEditing && existing ? `/content/${existing.id}` : '/')}
          submitLabel={isEditing ? 'Save changes' : 'Publish content'}
        />
      </div>
    </div>
  );
}
