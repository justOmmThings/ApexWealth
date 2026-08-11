import React, { useRef } from 'react';
import { Target, PieChart, TrendingUp, Table, Sun, Moon, Download, LayoutGrid, Save, FolderOpen, HelpCircle } from 'lucide-react';
import { ApexLogo } from './ApexLogo';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  onExportExcel: () => void;
  onSaveJSON: () => void;
  onLoadJSON: (file: File) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  darkMode,
  setDarkMode,
  onExportExcel,
  onSaveJSON,
  onLoadJSON
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tabs = [
    { id: 'retirement', label: 'SIP Calculator', icon: Target },
    { id: 'portfolio', label: 'Investment Manager', icon: PieChart }
  ];



  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onLoadJSON(file);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-[var(--bg-main)]/90 backdrop-blur-md border-b border-[var(--border-main)] px-4 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4 transition-colors">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".json"
        className="hidden"
      />

      {/* Typographic Logo */}
      <ApexLogo onClick={() => setActiveTab('launcher')} />


      {/* Main Nav Router */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setActiveTab('launcher')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
            activeTab === 'launcher'
              ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
              : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border-[var(--border-main)] hover:text-[var(--text-primary)]'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>All Tools</span>
        </button>

        {activeTab !== 'launcher' && (
          <nav className="flex items-center gap-1 bg-[var(--surface-subtle)] p-1 rounded-xl border border-[var(--border-main)]">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-card)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {/* Top Right Action Buttons including Help/Demo */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setActiveTab('demo')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
            activeTab === 'demo'
              ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
              : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border-[var(--border-main)] hover:text-[var(--text-primary)]'
          }`}
          title="Open App Help & Demo Guide"
        >
          <HelpCircle className="w-4 h-4 text-blue-500" />
          <span className="hidden sm:inline">Help</span>
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-2 rounded-lg bg-[var(--surface-card)] hover:bg-[var(--surface-subtle)] border border-[var(--border-main)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          title="Open Saved File"
        >
          <FolderOpen className="w-4 h-4 text-blue-500" />
        </button>

        <button
          onClick={onSaveJSON}
          className="p-2 rounded-lg bg-[var(--surface-card)] hover:bg-[var(--surface-subtle)] border border-[var(--border-main)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          title="Save File"
        >
          <Save className="w-4 h-4 text-emerald-500" />
        </button>

        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-lg bg-[var(--surface-card)] hover:bg-[var(--surface-subtle)] border border-[var(--border-main)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          title="Toggle Dark/Light Mode"
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-blue-600" />}
        </button>

        <button
          onClick={onExportExcel}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-all active:scale-[0.98]"
          title="Download Excel Sheet"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Excel</span>
        </button>
      </div>
    </header>
  );
};




