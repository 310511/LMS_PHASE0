export type FilePreviewType = 'pdf' | 'docx' | 'image' | 'unsupported';

export function getFilePreviewType(fileName: string | null | undefined): FilePreviewType {
  if (!fileName) return 'unsupported';
  const ext = fileName.toLowerCase().split('.').pop() ?? '';
  if (ext === 'pdf') return 'pdf';
  if (ext === 'docx') return 'docx';
  if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return 'image';
  return 'unsupported';
}

export function canPreviewFile(fileName: string | null | undefined): boolean {
  const type = getFilePreviewType(fileName);
  return type === 'pdf' || type === 'docx' || type === 'image';
}
