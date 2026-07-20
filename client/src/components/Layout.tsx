import { Outlet, Link, useLocation } from 'react-router-dom';
import { useFaculty } from '../context/FacultyContext';

export default function Layout() {
  const { faculty, clearFaculty } = useFaculty();
  const location = useLocation();

  const isActive = (path: string) =>
    path === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-navy-900 text-white shadow-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <Link to="/" className="group">
            <h1 className="font-serif text-xl sm:text-2xl font-semibold tracking-tight group-hover:text-navy-100 transition-colors">
              Faculty Content Portal
            </h1>
            <p className="text-navy-300 text-xs sm:text-sm mt-0.5">
              Internal faculty resource sharing
            </p>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/"
              className={`text-sm px-3 py-1.5 rounded-md transition-colors ${
                isActive('/') && !location.pathname.includes('upload') && !location.pathname.includes('edit')
                  ? 'bg-navy-700 text-white'
                  : 'text-navy-200 hover:text-white hover:bg-navy-800'
              }`}
            >
              Feed
            </Link>
            <Link
              to="/upload"
              className={`text-sm px-3 py-1.5 rounded-md transition-colors ${
                isActive('/upload') || isActive('/edit')
                  ? 'bg-gold-500 text-navy-900 font-medium'
                  : 'bg-navy-700 text-white hover:bg-navy-600'
              }`}
            >
              Upload
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-navy-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-sm text-navy-500">
          <span>
            Signed in as <strong className="text-navy-700">{faculty?.name}</strong>
            <span className="hidden sm:inline text-navy-400"> ({faculty?.email})</span>
          </span>
          <button
            onClick={clearFaculty}
            className="text-navy-500 hover:text-navy-700 underline underline-offset-2 text-xs"
          >
            Switch faculty member
          </button>
        </div>
      </footer>
    </div>
  );
}
