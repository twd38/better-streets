'use client';

import { ChevronDown, Bug } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useReimaginationContext } from '@/contexts/ReimaginationContext';

export function DebugDrawer() {
  const { state, dispatch } = useReimaginationContext();

  const { debugInfo, debugDrawerOpen } = state;
  const hasDebugInfo = debugInfo.maskDataUrl || debugInfo.prompt;

  const handleClose = () => {
    dispatch({ type: 'TOGGLE_DEBUG_DRAWER' });
  };

  return (
    <>
      {/* Drawer Panel */}
      <div
        className={`fixed bottom-0 left-0 right-0 bg-[#1a1a1a] transition-all duration-300 ease-in-out z-50 ${
          debugDrawerOpen ? 'h-80 border-t border-[#404040]' : 'h-0'
        } overflow-hidden`}
      >
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-[#404040] bg-[#2c2c2c]">
            <div className="flex items-center gap-2">
              <Bug className="h-4 w-4 text-yellow-500" />
              <span className="text-sm font-medium text-white">API Debug Info</span>
              {debugInfo.timestamp && (
                <span className="text-xs text-gray-500">
                  Last request: {debugInfo.timestamp.toLocaleTimeString()}
                </span>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="text-gray-400 hover:text-white h-6 px-2"
            >
              <ChevronDown className="h-4 w-4" />
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-hidden">
            {!hasDebugInfo ? (
              <div className="flex items-center justify-center h-full text-gray-500 text-sm">
                No API requests made yet. Generate an image to see debug info.
              </div>
            ) : (
              <div className="h-full flex">
                {/* Image with Mask Overlay */}
                <div className="w-80 flex-shrink-0 border-r border-[#404040] p-4">
                  <h3 className="text-xs font-medium text-gray-400 uppercase mb-2">
                    Image Sent to Gemini
                  </h3>
                  {debugInfo.maskDataUrl ? (
                    <div className="bg-black rounded-lg overflow-hidden border border-[#404040]">
                      <img
                        src={debugInfo.maskDataUrl}
                        alt="Image with mask overlay sent to API"
                        className="w-full h-auto"
                      />
                    </div>
                  ) : (
                    <div className="text-gray-500 text-sm">No image available</div>
                  )}
                </div>

                {/* Prompt */}
                <div className="flex-1 p-4 overflow-hidden flex flex-col">
                  <h3 className="text-xs font-medium text-gray-400 uppercase mb-2">
                    Prompt Sent to Gemini
                  </h3>
                  <ScrollArea className="flex-1 h-0">
                    {debugInfo.prompt ? (
                      <pre className="text-sm text-gray-300 whitespace-pre-wrap font-mono bg-[#0d0d0d] p-3 rounded-lg border border-[#404040]">
                        {debugInfo.prompt}
                      </pre>
                    ) : (
                      <div className="text-gray-500 text-sm">No prompt available</div>
                    )}
                  </ScrollArea>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
