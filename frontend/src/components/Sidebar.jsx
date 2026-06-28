import React from 'react';

export const Sidebar = () => {
  return (
    <aside className="w-72 bg-[#0A0C10] border-r border-slate-800/60 p-6 flex flex-col h-screen sticky top-0">
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="h-9 w-9 bg-gradient-to-tr from-emerald-400 to-teal-500 rounded-xl shadow-lg shadow-emerald-500/20" />
        <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          FINANCE.AI
        </span>
      </div>

      <nav className="space-y-1.5 flex-1">
        <div className="flex items-center px-4 py-3.5 rounded-xl font-medium text-sm bg-gradient-to-r from-teal-500/10 to-emerald-500/5 text-emerald-400 border-l-4 border-emerald-400 pl-3">
          Dashboard
        </div>
      </nav>
      
      <div className="text-xs text-slate-600 px-4">Engine Node: Localhost</div>
    </aside>
  );
};