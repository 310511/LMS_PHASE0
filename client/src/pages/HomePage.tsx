import { useState, useEffect, useCallback } from 'react';
import SearchFilter from '../components/SearchFilter';
import ContentFeed from '../components/ContentFeed';
import { fetchContent } from '../api';
import type { Content } from '../types';

export default function HomePage() {
  const [items, setItems] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);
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
    setLoading(true);
    try {
      const data = await fetchContent({
        q: debouncedKeyword || undefined,
        faculty: debouncedFaculty || undefined,
      });
      setItems(data);
    } catch (err) {
      console.error('Failed to load content:', err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedKeyword, debouncedFaculty]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const hasFilters = Boolean(debouncedKeyword || debouncedFaculty);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-navy-900">Content Feed</h1>
        <p className="text-navy-500 text-sm mt-1">
          Browse notes, announcements, and resources shared by faculty.
        </p>
      </div>

      <SearchFilter
        keyword={keyword}
        facultyName={facultyName}
        onKeywordChange={setKeyword}
        onFacultyChange={setFacultyName}
      />

      <ContentFeed items={items} loading={loading} hasFilters={hasFilters} />
    </div>
  );
}
