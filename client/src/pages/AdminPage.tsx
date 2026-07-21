import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchAllProfiles,
  fetchContent,
  deleteContent,
  updateProfileRole,
  formatDate,
} from '../api';
import type { Content, Profile } from '../types';

export default function AdminPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [content, setContent] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [p, c] = await Promise.all([fetchAllProfiles(), fetchContent()]);
      setProfiles(p);
      setContent(c);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRoleChange = async (userId: string, role: Profile['role']) => {
    try {
      await updateProfileRole(userId, role);
      setProfiles((prev) => prev.map((p) => (p.id === userId ? { ...p, role } : p)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update role');
    }
  };

  const handleDeleteContent = async (item: Content) => {
    if (!confirm(`Delete "${item.title}"?`)) return;
    try {
      await deleteContent(item.id, item.file_path);
      setContent((prev) => prev.filter((c) => c.id !== item.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete content');
    }
  };

  if (loading) {
    return <div className="text-navy-500 text-sm py-8">Loading admin panel…</div>;
  }

  return (
    <div className="space-y-10">
      <div>
        <Link to="/" className="text-sm text-navy-500 hover:text-navy-700">
          ← Back to feed
        </Link>
        <h1 className="font-serif text-2xl font-semibold text-navy-900 mt-4">Admin</h1>
        <p className="text-navy-500 text-sm mt-1">Manage users and content</p>
      </div>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>
      )}

      <section>
        <h2 className="font-serif text-lg font-semibold text-navy-800 mb-4">Profiles</h2>
        <div className="bg-white rounded-xl border border-navy-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-navy-50 text-navy-600 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {profiles.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 text-navy-900">{p.name}</td>
                  <td className="px-4 py-3 text-navy-600">{p.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={p.role}
                      onChange={(e) => handleRoleChange(p.id, e.target.value as Profile['role'])}
                      className="border border-navy-200 rounded px-2 py-1 text-sm"
                    >
                      <option value="faculty">faculty</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-navy-500">{formatDate(p.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="font-serif text-lg font-semibold text-navy-800 mb-4">All content</h2>
        <div className="space-y-3">
          {content.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-navy-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <Link to={`/content/${item.id}`} className="font-medium text-navy-900 hover:underline">
                  {item.title}
                </Link>
                <p className="text-xs text-navy-500 mt-1">
                  {item.faculty_name} · {formatDate(item.created_at)}
                </p>
              </div>
              <button
                onClick={() => handleDeleteContent(item)}
                className="text-red-600 text-sm font-medium hover:bg-red-50 px-3 py-1.5 rounded-lg shrink-0"
              >
                Delete
              </button>
            </div>
          ))}
          {content.length === 0 && (
            <p className="text-navy-500 text-sm">No content yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
