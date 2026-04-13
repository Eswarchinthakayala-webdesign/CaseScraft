import React from 'react';

interface LabeledTextFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  required?: boolean;
}

export function LabeledTextField({ label, value, onChange, required }: LabeledTextFieldProps) {
  return (
    <div className="flex flex-col space-y-1 w-full mb-3">
      <label className="text-sm font-semibold text-white/80 ml-1">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <input
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-cyan-400 focus:bg-white/10 transition-all"
        placeholder={`Enter ${label.toLowerCase()}`}
      />
    </div>
  );
}

interface LabeledTextEditorProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  height?: number;
}

export function LabeledTextEditor({ label, value, onChange, height = 90 }: LabeledTextEditorProps) {
  return (
    <div className="flex flex-col space-y-1 w-full mb-3">
      <label className="text-sm font-semibold text-white/80 ml-1">{label}</label>
      <textarea
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        style={{ minHeight: height }}
        className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-cyan-400 focus:bg-white/10 transition-all resize-y"
        placeholder={`Enter ${label.toLowerCase()}`}
      />
    </div>
  );
}

interface YesNoRowProps {
  title: string;
  value: string; // 'yes' | 'no' | ''
  onChange: (val: string) => void;
}

export function YesNoRow({ title, value, onChange }: YesNoRowProps) {
  return (
    <div className="flex items-center justify-between w-full py-2 border-b border-white/10 mb-2">
      <span className="text-sm font-medium text-white/90">{title}</span>
      <div className="flex space-x-2">
        <button
          type="button"
          onClick={() => onChange('yes')}
          className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
            value === 'yes' ? 'bg-cyan-500 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'
          }`}
        >
          Yes
        </button>
        <button
          type="button"
          onClick={() => onChange('no')}
          className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
            value === 'no' ? 'bg-red-500 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'
          }`}
        >
          No
        </button>
      </div>
    </div>
  );
}
