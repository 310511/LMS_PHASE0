import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import FacultyPrompt from './components/FacultyPrompt';
import HomePage from './pages/HomePage';
import ContentDetailPage from './pages/ContentDetailPage';
import UploadPage from './pages/UploadPage';
import { useFaculty } from './context/FacultyContext';

export default function App() {
  const { faculty, isLoading } = useFaculty();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-navy-500 text-sm">Loading…</div>
      </div>
    );
  }

  if (!faculty) {
    return <FacultyPrompt />;
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="content/:id" element={<ContentDetailPage />} />
        <Route path="upload" element={<UploadPage />} />
        <Route path="edit/:id" element={<UploadPage />} />
      </Route>
    </Routes>
  );
}
