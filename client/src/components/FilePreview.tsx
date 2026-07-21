import { useState, useEffect } from 'react';
import { getSignedFileUrl, downloadStorageFile } from '../api';
import { getFilePreviewType, canPreviewFile } from '../lib/filePreview';

interface FilePreviewProps {
  filePath: string;
  fileName: string | null;
}

export default function FilePreview({ filePath, fileName }: FilePreviewProps) {
  const previewType = getFilePreviewType(fileName);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [docxHtml, setDocxHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewError, setPreviewError] = useState('');

  useEffect(() => {
    if (!canPreviewFile(fileName)) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setPreviewError('');
      setSignedUrl(null);
      setDocxHtml(null);

      try {
        if (previewType === 'pdf' || previewType === 'image') {
          const url = await getSignedFileUrl(filePath);
          if (!cancelled) setSignedUrl(url);
        } else if (previewType === 'docx') {
          const blob = await downloadStorageFile(filePath);
          const arrayBuffer = await blob.arrayBuffer();
          const mammoth = await import('mammoth');
          const result = await mammoth.default.convertToHtml({ arrayBuffer });
          if (!cancelled) setDocxHtml(result.value);
        }
      } catch (err) {
        if (!cancelled) {
          setPreviewError(err instanceof Error ? err.message : 'Preview failed');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [filePath, fileName, previewType]);

  if (!canPreviewFile(fileName)) {
    if (fileName?.toLowerCase().endsWith('.doc')) {
      return (
        <p className="text-sm text-navy-500 mt-4">
          Preview is not available for legacy .doc files. Use download to open in Word.
        </p>
      );
    }
    return null;
  }

  return (
    <div className="mt-6 pt-6 border-t border-navy-100">
      <h2 className="font-serif text-lg font-semibold text-navy-800 mb-4">Attachment preview</h2>

      {loading && (
        <div className="flex items-center justify-center py-16 bg-navy-50 rounded-lg border border-navy-100">
          <p className="text-sm text-navy-500">Loading preview…</p>
        </div>
      )}

      {previewError && (
        <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{previewError}</p>
      )}

      {!loading && !previewError && previewType === 'pdf' && signedUrl && (
        <object
          data={`${signedUrl}#toolbar=1&navpanes=0`}
          type="application/pdf"
          title={fileName || 'PDF preview'}
          className="w-full h-[min(70vh,600px)] rounded-lg border border-navy-200 bg-navy-50"
        >
          <p className="p-4 text-sm text-navy-600">
            PDF preview is not supported in this browser.{' '}
            <a href={signedUrl} target="_blank" rel="noopener noreferrer" className="underline">
              Open PDF
            </a>
          </p>
        </object>
      )}

      {!loading && !previewError && previewType === 'image' && signedUrl && (
        <div className="rounded-lg border border-navy-200 bg-navy-50 p-4 flex justify-center">
          <img
            src={signedUrl}
            alt={fileName || 'Image preview'}
            className="max-w-full max-h-[70vh] object-contain rounded"
          />
        </div>
      )}

      {!loading && !previewError && previewType === 'docx' && docxHtml && (
        <div
          className="prose prose-navy max-w-none rounded-lg border border-navy-200 bg-white p-6 sm:p-8 max-h-[70vh] overflow-y-auto"
          dangerouslySetInnerHTML={{ __html: docxHtml }}
        />
      )}
    </div>
  );
}
