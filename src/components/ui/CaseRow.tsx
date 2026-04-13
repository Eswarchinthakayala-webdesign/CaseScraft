import React from 'react';
import { CheckCircle2, Clock, Pencil, Zap, ChevronRight } from 'lucide-react';
import { StatusPill } from './StatusPill';

export interface CaseItem {
  id: string;
  patientId: string;
  title: string;
  date: string;
  status: 'completed' | 'pending' | 'inDraft' | 'inProgress';
  entryMode: string;
}

export function CaseRow({ item, onClick }: { item: CaseItem; onClick?: () => void }) {
  const getIcon = () => {
    switch (item.status) {
      case 'completed': return <CheckCircle2 size={20} className="text-white" />;
      case 'pending': return <Clock size={20} className="text-white" />;
      case 'inDraft': return <Pencil size={20} className="text-white" />;
      case 'inProgress': return <Zap size={20} className="text-white" />;
      default: return <Clock size={20} className="text-white" />;
    }
  };

  const getGradient = () => {
    switch (item.status) {
      case 'completed': return 'from-green-500 to-green-500/60 shadow-green-500/30';
      case 'pending': return 'from-orange-500 to-orange-500/60 shadow-orange-500/30';
      case 'inDraft': return 'from-blue-500 to-blue-500/60 shadow-blue-500/30';
      case 'inProgress': return 'from-purple-500 to-purple-500/60 shadow-purple-500/30';
      default: return 'from-gray-500 to-gray-500/60 shadow-gray-500/30';
    }
  };
  
  const getStatusText = () => {
    switch (item.status) {
      case 'completed': return 'Completed';
      case 'pending': return 'Pending';
      case 'inDraft': return 'In Draft';
      case 'inProgress': return 'In Progress';
      default: return 'Pending';
    }
  };

  return (
    <div 
      onClick={onClick}
      className="flex items-center p-4 space-x-4 bg-white/10 border border-white/10 rounded-3xl cursor-pointer hover:bg-white/15 transition-colors"
    >
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br shadow-lg flex-shrink-0 ${getGradient()}`}>
        {getIcon()}
      </div>

      <div className="flex flex-col flex-1 overflow-hidden">
        <span className="font-semibold text-white truncate">{item.title}</span>
        <span className="text-sm font-medium text-white/75 truncate">{item.patientId}</span>
        <span className="text-xs text-white/50 truncate">{item.id} • {item.date}</span>
      </div>

      <div className="flex flex-col items-end space-y-2 flex-shrink-0">
        <StatusPill text={getStatusText()} status={item.status} />
        <ChevronRight size={14} className="text-white/40 font-bold" />
      </div>
    </div>
  );
}
