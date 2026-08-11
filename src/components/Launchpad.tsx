import React, { useRef } from 'react';
import { Target, PieChart, TrendingUp, Table, FolderOpen, Save, ArrowRight } from 'lucide-react';

interface LaunchpadProps {
  onSelectTool: (toolId: string) => void;
  onSaveJSON: () => void;
  onLoadJSON: (file: File) => void;
}

export const Launchpad: React.FC<LaunchpadProps> = ({
  onSelectTool,
  onSaveJSON,
  onLoadJSON
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tools = [
    {
      id: 'retirement',
      title: 'SIP Calculator',
      subtitle: 'Calculate target savings & step-up monthly SIPs',
      icon: Target,
      accentColor: 'text-blue-500 bg-blue-600/10 border-blue-500/20'
    },
    {
      id: 'portfolio',
      title: 'Investment Manager',
      subtitle: 'Asset allocation & Google Sheet plan manager',
      icon: PieChart,
      accentColor: 'text-indigo-500 bg-indigo-600/10 border-indigo-500/20'
    }
  ];



  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onLoadJSON(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 lg:p-6 space-y-5 animate-fade-in">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".json"
        className="hidden"
      />

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tools.map(t => {
          const Icon = t.icon;
          return (
            <div
              key={t.id}
              onClick={() => onSelectTool(t.id)}
              className="ui-card rounded-2xl p-5 cursor-pointer group hover:-translate-y-0.5 transition-all duration-150 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div className={`p-3 rounded-xl border ${t.accentColor}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-blue-500 transition-colors">
                    {t.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{t.subtitle}</p>
                </div>
              </div>

              <div className="p-2 rounded-lg bg-[var(--surface-subtle)] text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-all">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Save & Open Box */}
      <div className="ui-card rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-center sm:text-left">
          <h4 className="text-xs font-bold text-[var(--text-primary)]">Save or Load Plan Files</h4>
          <p className="text-[11px] text-[var(--text-secondary)]">Store your plan as a local .json file or open a saved file.</p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[var(--surface-subtle)] hover:bg-[var(--surface-card)] text-[var(--text-primary)] text-xs font-semibold border border-[var(--border-main)] transition-colors"
          >
            <FolderOpen className="w-3.5 h-3.5 text-blue-500" />
            <span>Open Saved File</span>
          </button>

          <button
            onClick={onSaveJSON}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm transition-all"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Plan File</span>
          </button>
        </div>
      </div>
    </div>
  );
};


