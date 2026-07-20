import { Link } from 'react-router-dom';
import type { Content } from '../types';
import { formatDate, truncateText } from '../api';

interface ContentCardProps {
  content: Content;
}

export default function ContentCard({ content }: ContentCardProps) {
  const hasAttachment = content.file_path || content.link_url;

  return (
    <article className="bg-white rounded-xl border border-navy-200 shadow-sm hover:shadow-md hover:border-navy-300 transition-all">
      <Link to={`/content/${content.id}`} className="block p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h2 className="font-serif text-lg font-semibold text-navy-900 leading-snug">
            {content.title}
          </h2>
          {hasAttachment && (
            <span className="shrink-0 inline-flex items-center gap-1 text-xs text-navy-500 bg-navy-50 px-2 py-1 rounded-md">
              {content.file_path ? (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.394-10.394a3 3 0 114.243 4.243L9.878 16.085a1.5 1.5 0 01-2.122-2.122l7.426-7.426" />
                  </svg>
                  File
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
                  </svg>
                  Link
                </>
              )}
            </span>
          )}
        </div>

        {content.body && (
          <p className="text-navy-600 text-sm leading-relaxed mb-4">
            {truncateText(content.body, 180)}
          </p>
        )}

        <div className="flex items-center gap-2 text-xs text-navy-400">
          <span className="font-medium text-navy-600">{content.faculty_name}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={content.created_at}>{formatDate(content.created_at)}</time>
        </div>
      </Link>
    </article>
  );
}
