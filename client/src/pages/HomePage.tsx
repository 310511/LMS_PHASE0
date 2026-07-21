import { useState, useEffect, useCallback } from 'react';
import SearchFilter from '../components/SearchFilter';
import ContentFeed from '../components/ContentFeed';
import { fetchContent } from '../api';
import { useAuth } from '../context/AuthContext';
import { isAuthError } from '../lib/authErrors';
import type { Content } from '../types';

export default function HomePage() {
  const { isAdmin, session, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [keyword, setKeyword] = useState('');
  const [facultyName, setFacultyName] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [debouncedFaculty, setDebouncedFaculty] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedKeyword(keyword), 300);
    return () => clearTimeout(timer);
  }, [keyword]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedFaculty(facultyName), 300);
    return () => clearTimeout(timer);
  }, [facultyName]);

  const loadContent = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchContent({
        q: debouncedKeyword || undefined,
        faculty: isAdmin ? debouncedFaculty || undefined : undefined,
      });
      setItems(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load content';
      if (isAuthError(message)) {
        setLoadError(
          'Session error — please sign in again. If this keeps happening, check that your device date and time are set correctly.'
        );
      } else {
        setLoadError(message);
      }
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedKeyword, debouncedFaculty, isAdmin, session]);

  useEffect(() => {
    if (authLoading) return;
    if (!session) {
      setLoading(false);
      return;
    }
    loadContent();
  }, [loadContent, authLoading, session]);

  const hasFilters = Boolean(debouncedKeyword || (isAdmin && debouncedFaculty));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-navy-900">Content Feed</h1>
        <p className="text-navy-500 text-sm mt-1">
          {isAdmin
            ? 'Browse all faculty content (admin view).'
            : 'Your uploaded notes, announcements, and resources.'}
        </p>
      </div>

      {loadError && (
        <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{loadError}</p>
      )}

      <SearchFilter
        keyword={keyword}
        facultyName={facultyName}
        onKeywordChange={setKeyword}
        onFacultyChange={setFacultyName}
        showFacultyFilter={isAdmin}
      />

      <ContentFeed items={items} loading={loading || authLoading} hasFilters={hasFilters} />
    </div>
  );
}
