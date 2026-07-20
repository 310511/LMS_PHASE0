import type { Content } from '../types';
import ContentCard from './ContentCard';
import EmptyState from './EmptyState';

interface ContentFeedProps {
  items: Content[];
  loading: boolean;
  hasFilters: boolean;
}

export default function ContentFeed({ items, loading, hasFilters }: ContentFeedProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-xl border border-navy-200 p-6 animate-pulse">
            <div className="h-5 bg-navy-100 rounded w-2/3 mb-3" />
            <div className="h-4 bg-navy-50 rounded w-full mb-2" />
            <div className="h-4 bg-navy-50 rounded w-4/5 mb-4" />
            <div className="h-3 bg-navy-50 rounded w-1/3" />
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0 && !hasFilters) {
    return <EmptyState />;
  }

  if (items.length === 0 && hasFilters) {
    return (
      <div className="text-center py-12 text-navy-500 text-sm">
        No content matches your search. Try different keywords or filters.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <ContentCard key={item.id} content={item} />
      ))}
    </div>
  );
}
