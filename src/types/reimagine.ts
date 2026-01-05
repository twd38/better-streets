export interface FeatureType {
  id: string;
  name: string;
  color: string;
  promptSuffix: string;
  icon?: string;
  // If true, compositing strictly follows the mask boundaries
  // If false, allows Gemini's output to extend beyond (for shadows, context, etc.)
  strictMasking: boolean;
}

export interface PaintedRegion {
  featureId: string;
  bounds: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
  timestamp: number;
}

export interface ImageData {
  file: File | null;
  url: string | null;
  dimensions: { width: number; height: number } | null;
}

export interface ResultData {
  url: string | null;
  generatedAt: Date | null;
}

export interface Iteration {
  id: string;
  resultUrl: string;
  timestamp: Date;
  features: string[];
  prompt: string;
  dimensions: { width: number; height: number };
}

export type ToolType = 'brush' | 'eraser';

export type ViewMode = 'current' | 'original';

export type WorkflowStage = 'upload' | 'paint' | 'processing' | 'result';

export interface DebugInfo {
  maskDataUrl: string | null;
  prompt: string | null;
  timestamp: Date | null;
}

export interface ReimaginationState {
  stage: WorkflowStage;
  originalImage: ImageData;
  initialImage: ImageData; // The first uploaded image (never changes)
  selectedFeature: FeatureType | null;
  brushSize: number;
  paintedRegions: PaintedRegion[];
  history: unknown[][];
  historyIndex: number;
  isProcessing: boolean;
  processingMessage: string;
  resultImage: ResultData;
  error: string | null;
  // New editor state
  currentTool: ToolType;
  zoomLevel: number;
  iterations: Iteration[];
  viewMode: ViewMode;
  // Masking strictness: 0 = loose (full AI output), 100 = strict (tight boundaries)
  maskingStrictness: number;
  // Debug drawer
  debugDrawerOpen: boolean;
  // Debug info
  debugInfo: DebugInfo;
  // Freestyle prompt
  freestylePrompt: string;
}

export type ReimaginationAction =
  | { type: 'SET_ORIGINAL_IMAGE'; payload: { file: File; url: string; dimensions: { width: number; height: number } } }
  | { type: 'SELECT_FEATURE'; payload: FeatureType | null }
  | { type: 'SET_BRUSH_SIZE'; payload: number }
  | { type: 'ADD_PAINTED_REGION'; payload: PaintedRegion }
  | { type: 'CLEAR_REGIONS' }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'START_PROCESSING'; payload?: string }
  | { type: 'SET_PROCESSING_MESSAGE'; payload: string }
  | { type: 'SET_RESULT'; payload: { url: string; dimensions: { width: number; height: number } } }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'CLEAR_ERROR' }
  | { type: 'RESET' }
  // New editor actions
  | { type: 'SET_TOOL'; payload: ToolType }
  | { type: 'SET_ZOOM'; payload: number }
  | { type: 'ADD_ITERATION'; payload: Iteration }
  | { type: 'SELECT_ITERATION'; payload: string }
  | { type: 'SET_VIEW_MODE'; payload: ViewMode }
  | { type: 'SET_MASKING_STRICTNESS'; payload: number }
  | { type: 'TOGGLE_DEBUG_DRAWER' }
  | { type: 'SET_DEBUG_INFO'; payload: DebugInfo }
  | { type: 'SET_FREESTYLE_PROMPT'; payload: string };

export interface SpatialDescription {
  featureId: string;
  featureName: string;
  location: string;
  promptSuffix: string;
}
