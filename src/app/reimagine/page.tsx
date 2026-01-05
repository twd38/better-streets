'use client';

import dynamic from 'next/dynamic';
import { ReimaginationProvider } from '@/contexts/ReimaginationContext';
import { EditorLayout } from '@/components/layout/EditorLayout';
import { Toolbar } from '@/components/editor/Toolbar';
import { FeatureToolbar } from '@/components/editor/FeatureToolbar';
import { HistoryPanel } from '@/components/editor/HistoryPanel';
import { CanvasArea } from '@/components/editor/CanvasArea';
import { StatusBar } from '@/components/editor/StatusBar';
import { DebugDrawer } from '@/components/editor/DebugDrawer';
import { FreestylePromptInput } from '@/components/editor/FreestylePromptInput';

// Dynamic import for canvas component (requires DOM)
const ReimaginationCanvas = dynamic(
  () => import('@/components/reimagine/ReimaginationCanvas').then((mod) => mod.ReimaginationCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-gray-600 border-t-white rounded-full animate-spin" />
      </div>
    ),
  }
);

function EditorContent() {
  return (
    <>
      <EditorLayout
        toolbar={<Toolbar />}
        leftSidebar={<FeatureToolbar />}
        rightSidebar={<HistoryPanel />}
        statusBar={<StatusBar />}
        debugDrawer={<DebugDrawer />}
      >
        <CanvasArea>
          <ReimaginationCanvas />
        </CanvasArea>
      </EditorLayout>
      <FreestylePromptInput />
    </>
  );
}

export default function ReimaginePage() {
  return (
    <ReimaginationProvider>
      <EditorContent />
    </ReimaginationProvider>
  );
}
