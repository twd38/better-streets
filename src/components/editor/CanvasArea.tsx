'use client';

import { useCallback } from 'react';
import { Upload } from 'lucide-react';
import { useReimaginationContext } from '@/contexts/ReimaginationContext';

interface CanvasAreaProps {
  children: React.ReactNode;
}

export function CanvasArea({ children }: CanvasAreaProps) {
  const { state, dispatch } = useReimaginationContext();

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          dispatch({
            type: 'SET_ORIGINAL_IMAGE',
            payload: {
              file,
              url,
              dimensions: { width: img.naturalWidth, height: img.naturalHeight },
            },
          });
        };
        img.src = url;
      }
    },
    [dispatch]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  }, []);

  const handleUploadClick = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png,image/webp';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          dispatch({
            type: 'SET_ORIGINAL_IMAGE',
            payload: {
              file,
              url,
              dimensions: { width: img.naturalWidth, height: img.naturalHeight },
            },
          });
        };
        img.src = url;
      }
    };
    input.click();
  }, [dispatch]);

  if (!state.originalImage.url) {
    return (
      <div
        className="h-full flex items-center justify-center"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <button
          onClick={handleUploadClick}
          className="flex flex-col items-center gap-4 p-12 rounded-xl border-2 border-dashed border-[#404040] hover:border-[#505050] transition-colors cursor-pointer"
        >
          <div className="w-16 h-16 rounded-full bg-[#333333] flex items-center justify-center">
            <Upload className="w-8 h-8 text-gray-400" />
          </div>
          <div className="text-center">
            <p className="text-white font-medium">Drop an image here</p>
            <p className="text-sm text-gray-500 mt-1">or click to browse</p>
          </div>
          <p className="text-xs text-gray-600">JPEG, PNG, or WebP up to 10MB</p>
        </button>
      </div>
    );
  }

  return (
    <div
      className="h-full w-full flex items-center justify-center"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      {children}
    </div>
  );
}
