'use client';

import { useEffect, useState } from 'react';
import { useReimaginationContext } from '@/contexts/ReimaginationContext';

const PROCESSING_MESSAGES = [
  'Analyzing your street design...',
  'Generating urban improvements...',
  'Adding sustainable infrastructure...',
  'Creating pedestrian-friendly spaces...',
  'Finalizing the reimagination...',
];

export function ProcessingModal() {
  const { state } = useReimaginationContext();
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    if (!state.isProcessing) {
      setMessageIndex(0);
      return;
    }

    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % PROCESSING_MESSAGES.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [state.isProcessing]);

  if (!state.isProcessing) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 text-center shadow-2xl">
        {/* Spinner */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-green-500 rounded-full animate-spin" />
        </div>

        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Creating Your Vision
        </h3>

        <p className="text-gray-600 animate-pulse">
          {state.processingMessage || PROCESSING_MESSAGES[messageIndex]}
        </p>

        <p className="text-sm text-gray-400 mt-4">
          This may take up to 30 seconds
        </p>
      </div>
    </div>
  );
}
