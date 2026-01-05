'use client';

import { createContext, useContext, useReducer, type ReactNode } from 'react';
import type { ReimaginationState, ReimaginationAction } from '@/types/reimagine';
import { DEFAULT_BRUSH_SIZE } from '@/constants/features';

const initialState: ReimaginationState = {
  stage: 'upload',
  originalImage: {
    file: null,
    url: null,
    dimensions: null,
  },
  initialImage: {
    file: null,
    url: null,
    dimensions: null,
  },
  selectedFeature: null,
  brushSize: DEFAULT_BRUSH_SIZE,
  paintedRegions: [],
  history: [],
  historyIndex: -1,
  isProcessing: false,
  processingMessage: '',
  resultImage: {
    url: null,
    generatedAt: null,
  },
  error: null,
  // New editor state
  currentTool: 'brush',
  zoomLevel: 1,
  iterations: [],
  viewMode: 'current',
  // Masking strictness: default 50 (balanced)
  maskingStrictness: 50,
  // Debug drawer
  debugDrawerOpen: false,
  // Debug info
  debugInfo: {
    maskDataUrl: null,
    prompt: null,
    timestamp: null,
  },
  // Freestyle prompt
  freestylePrompt: '',
};

function reimaginationReducer(
  state: ReimaginationState,
  action: ReimaginationAction
): ReimaginationState {
  switch (action.type) {
    case 'SET_ORIGINAL_IMAGE': {
      const isFirstUpload = !state.initialImage.url;
      return {
        ...state,
        stage: 'paint',
        originalImage: {
          file: action.payload.file,
          url: action.payload.url,
          dimensions: action.payload.dimensions,
        },
        // Only set initialImage on first upload
        initialImage: isFirstUpload
          ? {
              file: action.payload.file,
              url: action.payload.url,
              dimensions: action.payload.dimensions,
            }
          : state.initialImage,
        error: null,
        viewMode: 'current',
      };
    }

    case 'SELECT_FEATURE':
      // Set default masking strictness based on feature type
      const defaultStrictness = action.payload?.strictMasking ? 100 : 0;
      return {
        ...state,
        selectedFeature: action.payload,
        maskingStrictness: defaultStrictness,
      };

    case 'SET_BRUSH_SIZE':
      return {
        ...state,
        brushSize: action.payload,
      };

    case 'ADD_PAINTED_REGION':
      return {
        ...state,
        paintedRegions: [...state.paintedRegions, action.payload],
      };

    case 'CLEAR_REGIONS':
      return {
        ...state,
        paintedRegions: [],
      };

    case 'UNDO':
      if (state.paintedRegions.length === 0) return state;
      return {
        ...state,
        paintedRegions: state.paintedRegions.slice(0, -1),
      };

    case 'REDO':
      // Redo functionality would need additional history tracking
      return state;

    case 'START_PROCESSING':
      return {
        ...state,
        stage: 'processing',
        isProcessing: true,
        processingMessage: action.payload || 'Analyzing your street design...',
        error: null,
      };

    case 'SET_PROCESSING_MESSAGE':
      return {
        ...state,
        processingMessage: action.payload,
      };

    case 'SET_RESULT':
      // Replace the original image with the generated result so user can continue iterating
      return {
        ...state,
        stage: 'paint',
        isProcessing: false,
        originalImage: {
          ...state.originalImage,
          url: action.payload.url,
          dimensions: action.payload.dimensions,
        },
        resultImage: {
          url: action.payload.url,
          generatedAt: new Date(),
        },
        paintedRegions: [], // Clear regions for next iteration
      };

    case 'SET_ERROR':
      return {
        ...state,
        isProcessing: false,
        error: action.payload,
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };

    case 'RESET':
      return {
        ...initialState,
      };

    case 'SET_TOOL':
      return {
        ...state,
        currentTool: action.payload,
      };

    case 'SET_ZOOM':
      return {
        ...state,
        zoomLevel: action.payload,
      };

    case 'ADD_ITERATION':
      return {
        ...state,
        iterations: [action.payload, ...state.iterations],
      };

    case 'SELECT_ITERATION': {
      const iteration = state.iterations.find((i) => i.id === action.payload);
      if (!iteration) return state;
      return {
        ...state,
        originalImage: {
          ...state.originalImage,
          url: iteration.resultUrl,
          dimensions: iteration.dimensions,
        },
        resultImage: {
          url: iteration.resultUrl,
          generatedAt: iteration.timestamp,
        },
        paintedRegions: [], // Clear regions when switching iterations
        viewMode: 'current',
      };
    }

    case 'SET_VIEW_MODE':
      return {
        ...state,
        viewMode: action.payload,
      };

    case 'SET_MASKING_STRICTNESS':
      return {
        ...state,
        maskingStrictness: action.payload,
      };

    case 'TOGGLE_DEBUG_DRAWER':
      return {
        ...state,
        debugDrawerOpen: !state.debugDrawerOpen,
      };

    case 'SET_DEBUG_INFO':
      return {
        ...state,
        debugInfo: action.payload,
      };

    case 'SET_FREESTYLE_PROMPT':
      return {
        ...state,
        freestylePrompt: action.payload,
      };

    default:
      return state;
  }
}

interface ReimaginationContextValue {
  state: ReimaginationState;
  dispatch: React.Dispatch<ReimaginationAction>;
}

const ReimaginationContext = createContext<ReimaginationContextValue | null>(null);

export function ReimaginationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reimaginationReducer, initialState);

  return (
    <ReimaginationContext.Provider value={{ state, dispatch }}>
      {children}
    </ReimaginationContext.Provider>
  );
}

export function useReimaginationContext() {
  const context = useContext(ReimaginationContext);
  if (!context) {
    throw new Error('useReimaginationContext must be used within a ReimaginationProvider');
  }
  return context;
}
