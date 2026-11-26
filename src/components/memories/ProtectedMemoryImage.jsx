import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { fetchAuthenticatedBlobUrl } from '../../services/memoryService.js';

export default function ProtectedMemoryImage({
  src,
  alt,
  fallbackTitle = 'Memory photograph',
  className = '',
  wrapperClassName = '',
}) {
  const isProtectedApiUrl = typeof src === 'string' && src.startsWith('/api/');
  const [blobUrl, setBlobUrl] = useState('');
  const [loading, setLoading] = useState(isProtectedApiUrl);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!src) {
      setBlobUrl('');
      setLoading(false);
      setFailed(true);
      return undefined;
    }

    if (!isProtectedApiUrl) {
      setBlobUrl(src);
      setLoading(false);
      setFailed(false);
      return undefined;
    }

    const controller = new AbortController();
    let createdObjectUrl = '';
    setLoading(true);
    setFailed(false);

    fetchAuthenticatedBlobUrl(src, controller.signal)
      .then((objectUrl) => {
        createdObjectUrl = objectUrl;
        setBlobUrl(objectUrl);
        setLoading(false);
      })
      .catch((err) => {
        if (err?.name === 'AbortError' || controller.signal.aborted) {
          return;
        }
        setFailed(true);
        setLoading(false);
      });

    return () => {
      controller.abort();
      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl);
      }
    };
  }, [src, isProtectedApiUrl]);

  if (loading) {
    return (
      <div
        role="status"
        aria-label={`Loading ${fallbackTitle}`}
        className={`flex items-center justify-center bg-[#F1EFE9] animate-pulse ${wrapperClassName}`}
      >
        <span className="sr-only">Loading photograph...</span>
      </div>
    );
  }

  if (failed || !blobUrl) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackTitle}
        className={`flex flex-col items-center justify-center bg-[#F1EFE9] text-[#475569] p-6 text-center ${wrapperClassName}`}
      >
        <ImageOff className="w-8 h-8 text-[#0F766E] mb-2" aria-hidden="true" />
        <span className="text-sm font-medium text-[#18222D]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={blobUrl}
      alt={alt || fallbackTitle}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
