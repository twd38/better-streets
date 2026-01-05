'use client';

import { ReactNode } from 'react';

interface EditorLayoutProps {
  toolbar: ReactNode;
  leftSidebar: ReactNode;
  rightSidebar: ReactNode;
  statusBar: ReactNode;
  debugDrawer?: ReactNode;
  children: ReactNode;
}

export function EditorLayout({
  toolbar,
  leftSidebar,
  rightSidebar,
  statusBar,
  debugDrawer,
  children,
}: EditorLayoutProps) {
  return (
    <div className="h-screen w-screen flex flex-col bg-[#1e1e1e] overflow-hidden dark">
      {/* Top Toolbar */}
      <header className="h-12 flex-shrink-0 bg-[#333333] border-b border-[#404040]">
        {toolbar}
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar */}
        <aside className="w-16 flex-shrink-0 bg-[#2c2c2c] border-r border-[#404040]">
          {leftSidebar}
        </aside>

        {/* Canvas Area */}
        <main className="flex-1 overflow-hidden">
          {children}
        </main>

        {/* Right Sidebar */}
        <aside className="w-72 flex-shrink-0 bg-[#2c2c2c] border-l border-[#404040]">
          {rightSidebar}
        </aside>

        {/* Debug Drawer */}
        {debugDrawer}
      </div>

      {/* Bottom Status Bar */}
      <footer className="h-10 flex-shrink-0 bg-[#333333] border-t border-[#404040]">
        {statusBar}
      </footer>
    </div>
  );
}
