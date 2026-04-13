import React from 'react';

export function StatusPill({ text, status }: { text: string; status: 'completed' | 'pending' | 'inDraft' | 'inProgress' }) {
  const getTint = () => {
    switch (status) {
      case 'completed': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'pending': return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
      case 'inDraft': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'inProgress': return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  return (
    <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getTint()}`}>
      {text}
    </span>
  );
}
