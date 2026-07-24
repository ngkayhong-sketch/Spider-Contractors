import React from 'react';
import {
  Grid3X3,
  TrendingUp,
  Sparkles,
  FileSpreadsheet,
  Download,
  Upload,
  RotateCcw,
  Plus,
  Printer,
  Building2,
} from 'lucide-react';

interface HeaderProps {
  activeTab: 'canvas' | 'financials' | 'ai' | 'csv';
  setActiveTab: (tab: 'canvas' | 'financials' | 'ai' | 'csv') => void;
  onOpenAddItem: () => void;
  onOpenCSVHub: () => void;
  onExportCSV: () => void;
  onResetDemo: () => void;
  totalItemsCount: number;
  projectTitle: string;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenAddItem,
  onOpenCSVHub,
  onExportCSV,
  onResetDemo,
  totalItemsCount,
  projectTitle,
}) => {
  return (
    <header id="main-header" className="bg-white border-b border-slate-200 text-slate-900 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3.5 gap-3">
          
          {/* Logo & Active Project Title */}
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-slate-900 text-white rounded-lg flex items-center justify-center shrink-0 shadow-xs">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-semibold tracking-tight text-slate-900">{projectTitle}</h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Active ({totalItemsCount} items)
                </span>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1.5 font-normal">
                <span className="uppercase tracking-wider text-[10px] font-semibold text-slate-400">Strategyzer 9-Box Format</span>
                <span>•</span>
                <span className="text-slate-700 font-medium">Timesheet-to-Invoice Automation</span>
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium overflow-x-auto">
            <button
              id="tab-canvas"
              onClick={() => setActiveTab('canvas')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'canvas'
                  ? 'bg-slate-900 text-white font-medium shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Grid3X3 className="w-4 h-4" />
              <span>Canvas Grid</span>
            </button>

            <button
              id="tab-financials"
              onClick={() => setActiveTab('financials')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'financials'
                  ? 'bg-slate-900 text-white font-medium shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>Financial Forecast</span>
            </button>

            <button
              id="tab-ai"
              onClick={() => setActiveTab('ai')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'ai'
                  ? 'bg-slate-900 text-white font-medium shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Advisor</span>
            </button>

            <button
              id="tab-csv"
              onClick={() => setActiveTab('csv')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${
                activeTab === 'csv'
                  ? 'bg-slate-900 text-white font-medium shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>CSV Hub</span>
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2">
            <button
              id="btn-add-item-header"
              onClick={onOpenAddItem}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-medium shadow-2xs transition-colors"
              title="Add new canvas entry"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Add Entry</span>
            </button>

            <button
              id="btn-export-csv"
              onClick={onExportCSV}
              className="inline-flex items-center space-x-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-medium border border-slate-200 shadow-2xs transition-colors"
              title="Export current canvas to CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            <button
              id="btn-import-csv"
              onClick={onOpenCSVHub}
              className="inline-flex items-center space-x-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-medium border border-slate-200 shadow-2xs transition-colors"
              title="Upload or paste custom CSV"
            >
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Import CSV</span>
            </button>

            <button
              id="btn-reset-demo"
              onClick={onResetDemo}
              className="inline-flex items-center p-2 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 rounded-lg text-xs border border-slate-200 shadow-2xs transition-colors"
              title="Reset canvas to original CSV dataset"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              id="btn-print-view"
              onClick={() => window.print()}
              className="inline-flex items-center p-2 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 rounded-lg text-xs border border-slate-200 shadow-2xs transition-colors"
              title="Print canvas layout"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
