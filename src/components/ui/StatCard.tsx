import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  colorClass: string; // e.g., 'text-cyan-400 bg-cyan-500/20 shadow-cyan-500/30'
}

export function StatCard({ title, value, icon: Icon, colorClass }: StatCardProps) {
  return (
    <div className="flex flex-col space-y-3 p-4 bg-white/10 border border-white/10 rounded-3xl col-span-1 shadow-lg backdrop-blur-sm">
      <div className="flex w-full">
        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg ${colorClass}`}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
      
      <div className="flex flex-col mt-2">
        <span className="text-3xl font-bold tracking-tight text-white">{value}</span>
        <span className="text-sm font-semibold text-white/70">{title}</span>
      </div>
    </div>
  );
}
