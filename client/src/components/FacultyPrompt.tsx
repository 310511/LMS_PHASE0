import { useState, FormEvent } from 'react';
import { useFaculty } from '../context/FacultyContext';

export default function FacultyPrompt() {
  const { register } = useFaculty();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await register(name.trim(), email.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-navy-50">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl font-semibold text-navy-900">
            Faculty Content Portal
          </h1>
          <p className="text-navy-500 mt-2 text-sm leading-relaxed">
            Share notes, announcements, and resources with fellow faculty members.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-navy-200 p-6 sm:p-8">
          <h2 className="font-serif text-lg font-semibold text-navy-800 mb-1">
            Welcome
          </h2>
          <p className="text-navy-500 text-sm mb-6">
            Please enter your name and email to continue. This is stored locally on your device.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-navy-700 mb-1">
                Full name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. Jane Smith"
                className="w-full px-3 py-2 border border-navy-200 rounded-lg text-navy-900 placeholder:text-navy-300 focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-navy-700 mb-1">
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane.smith@university.edu"
                className="w-full px-3 py-2 border border-navy-200 rounded-lg text-navy-900 placeholder:text-navy-300 focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent"
              />
            </div>

            {error && (
              <p className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-navy-900 text-white py-2.5 px-4 rounded-lg font-medium hover:bg-navy-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Continuing…' : 'Continue to Portal'}
            </button>
          </form>
        </div>

        <p className="text-center text-navy-400 text-xs mt-6">
          For internal faculty use only · Prototype demo
        </p>
      </div>
    </div>
  );
}
