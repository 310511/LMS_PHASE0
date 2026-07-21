interface SearchFilterProps {
  keyword: string;
  facultyName: string;
  onKeywordChange: (value: string) => void;
  onFacultyChange: (value: string) => void;
  showFacultyFilter?: boolean;
}

export default function SearchFilter({
  keyword,
  facultyName,
  onKeywordChange,
  onFacultyChange,
  showFacultyFilter = false,
}: SearchFilterProps) {
  return (
    <div className="bg-white rounded-xl border border-navy-200 p-4 shadow-sm">
      <div className={`grid grid-cols-1 ${showFacultyFilter ? 'sm:grid-cols-2' : ''} gap-4`}>
        <div>
          <label htmlFor="keyword" className="block text-xs font-medium text-navy-500 uppercase tracking-wide mb-1.5">
            Search by keyword
          </label>
          <input
            id="keyword"
            type="search"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            placeholder="Search titles and content…"
            className="w-full px-3 py-2 border border-navy-200 rounded-lg text-sm text-navy-900 placeholder:text-navy-300 focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent"
          />
        </div>
        {showFacultyFilter && (
          <div>
            <label htmlFor="faculty" className="block text-xs font-medium text-navy-500 uppercase tracking-wide mb-1.5">
              Filter by faculty
            </label>
            <input
              id="faculty"
              type="search"
              value={facultyName}
              onChange={(e) => onFacultyChange(e.target.value)}
              placeholder="Faculty member name…"
              className="w-full px-3 py-2 border border-navy-200 rounded-lg text-sm text-navy-900 placeholder:text-navy-300 focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent"
            />
          </div>
        )}
      </div>
    </div>
  );
}
