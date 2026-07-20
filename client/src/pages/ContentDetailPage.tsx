import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useFaculty } from '../context/FacultyContext';
import {
  fetchContentById,
  deleteContent,
  formatDate,
  assetUrl,
} from '../api';
import type { Content } from '../types';

export default function ContentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { faculty } = useFaculty();
  const [content, setContent] = useState<Content | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const data = await fetchContentById(parseInt(id, 10));
        setContent(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load content');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const isOwner = faculty && content && faculty.id === content.faculty_id;

  const handleDelete = async () => {
    if (!content || !faculty) return;
    setDeleting(true);
    try {
      await deleteContent(content.id, faculty.id);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete');
      setShowDeleteConfirm(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-navy-100 rounded w-2/3" />
        <div className="h-4 bg-navy-50 rounded w-1/3" />
        <div className="h-32 bg-navy-50 rounded" />
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error || 'Content not found'}</p>
        <Link to="/" className="text-navy-600 hover:text-navy-800 text-sm underline">
          Back to feed
        </Link>
      </div>
    );
  }

  return (
    <article>
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-navy-500 hover:text-navy-700 mb-6"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to feed
      </Link>

      <div className="bg-white rounded-xl border border-navy-200 shadow-sm p-6 sm:p-8">
        <header className="mb-6 pb-6 border-b border-navy-100">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-navy-900 leading-tight">
            {content.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-3 text-sm text-navy-500">
            <span className="font-medium text-navy-700">{content.faculty_name}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={content.created_at}>{formatDate(content.created_at)}</time>
            {content.updated_at !== content.created_at && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-navy-400">Edited {formatDate(content.updated_at)}</span>
              </>
            )}
          </div>
        </header>

        {content.body && (
          <div className="prose prose-navy max-w-none mb-8">
            <p className="text-navy-700 leading-relaxed whitespace-pre-wrap">{content.body}</p>
          </div>
        )}

        {(content.link_url || content.file_path) && (
          <div className="flex flex-wrap gap-3 pt-4 border-t border-navy-100">
            {content.link_url && (
              <a
                href={content.link_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-navy-50 text-navy-700 rounded-lg text-sm font-medium hover:bg-navy-100 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
                </svg>
                Open external link
              </a>
            )}
            {content.file_path && (
              <a
                href={assetUrl(content.file_path)}
                download={content.file_name || undefined}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gold-500/10 text-navy-800 rounded-lg text-sm font-medium hover:bg-gold-500/20 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                Download {content.file_name || 'attachment'}
              </a>
            )}
          </div>
        )}

        {isOwner && (
          <div className="flex items-center gap-3 mt-8 pt-6 border-t border-navy-100">
            <Link
              to={`/edit/${content.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-navy-200 text-navy-700 rounded-lg text-sm font-medium hover:bg-navy-50 transition-colors"
            >
              Edit
            </Link>
            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors"
              >
                Delete
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-sm text-navy-500">Delete this content?</span>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50"
                >
                  {deleting ? 'Deleting…' : 'Confirm'}
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-3 py-1.5 text-navy-500 text-sm hover:text-navy-700"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
