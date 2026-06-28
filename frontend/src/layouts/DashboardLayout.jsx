import React from 'react';
import { Sidebar } from '../components/Sidebar';

export const DashboardLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-[#0D0E12]">
      <Sidebar />
      <main className="flex-1 p-10 max-w-7xl mx-auto overflow-x-hidden">
        {children}
      </main>
    </div>
  );
};