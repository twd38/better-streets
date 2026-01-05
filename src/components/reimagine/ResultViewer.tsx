'use client';

import { useReimaginationContext } from '@/contexts/ReimaginationContext';
import { ComparisonSlider } from './ComparisonSlider';

export function ResultViewer() {
  const { state, dispatch } = useReimaginationContext();

  if (!state.resultImage.url || !state.originalImage.url) {
    return null;
  }

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = state.resultImage.url!;
    link.download = `reimagined-street-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleStartOver = () => {
    dispatch({ type: 'RESET' });
  };

  const handleTryAgain = () => {
    dispatch({ type: 'SELECT_FEATURE', payload: null });
    dispatch({ type: 'CLEAR_REGIONS' });
    // Go back to paint stage but keep the image
    dispatch({
      type: 'SET_ORIGINAL_IMAGE',
      payload: {
        file: state.originalImage.file!,
        url: state.originalImage.url!,
        dimensions: state.originalImage.dimensions!,
      },
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Your Reimagined Street
        </h2>
        <p className="text-gray-600">
          Drag the slider to compare before and after
        </p>
      </div>

      <ComparisonSlider
        beforeImage={state.originalImage.url}
        afterImage={state.resultImage.url}
      />

      <div className="flex flex-wrap justify-center gap-4">
        <button
          type="button"
          onClick={handleDownload}
          className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Download Result
        </button>

        <button
          type="button"
          onClick={handleTryAgain}
          className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Try Different Features
        </button>

        <button
          type="button"
          onClick={handleStartOver}
          className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          New Image
        </button>
      </div>
    </div>
  );
}
