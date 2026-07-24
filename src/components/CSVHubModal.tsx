import React, { useState } from 'react';
import { BusinessModelCanvas } from '../types';
import { parseCSVToCanvas, exportCanvasToCSV } from '../utils/csvParser';
import { RAW_INITIAL_CSV } from '../data/rawCSV';
import {
  Upload,
  Download,
  FileSpreadsheet,
  FileText,
  Copy,
  Check,
  RotateCcw,
  X,
  FileUp,
  Sparkles,
} from 'lucide-react';

interface CSVHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCanvas: BusinessModelCanvas;
  onLoadCanvas: (canvas: BusinessModelCanvas) => void;
}

const PRESET_CSVS: Array<{ name: string; description: string; csv: string }> = [
  {
    name: 'Timesheet Automation (Prompt CSV)',
    description: 'The exact Business Model Canvas provided in the prompt for hardcopy timesheet digitizer.',
    csv: RAW_INITIAL_CSV,
  },
  {
    name: 'B2B SaaS Platform Canvas',
    description: 'Standard Strategyzer format for enterprise software subscriptions.',
    csv: `""
"Key propositions"
"How will you make your customers' life happier?"
"Automated workflow management with zero code"
"Unified dashboard & real-time team analytics"

""
"Key partners"
"What are your key partners to get competitive advantage?"
"Cloud Infrastructure Providers (AWS/GCP)"
"Integration Marketplace Partners"

""
"Key activities"
"What are the key steps to move ahead to your customers?"
"Continuous feature delivery & API stability"
"Customer success & automated onboarding"

""
"Customer segments"
"Who are your customers? Describe your target audience in a couple of words."
"Mid-market IT managers & Operations leaders"

""
"Customer relationships"
"How often will you interact with your customers?"
"Self-serve onboarding + Monthly review"

""
"Key resources"
"What resources do you need to make your idea work?"
"Engineering team & AI algorithm models"

""
"Channels"
"How are you going to reach your customers?"
"SEO Content, Inbound Marketing, LinkedIn Ads"

""
"Revenue Streams"
"How much are you planning to earn in a certain period? Compare your costs and revenues."
"Monthly Recurring Subscription ($99 - $499/mo)"

""
"Cost Structure"
"How much are you planning to spend on the product development and marketing for a certain period?"
"Hosting 15%, R&D 55%, Sales & Marketing 30%"`,
  },
];

export const CSVHubModal: React.FC<CSVHubModalProps> = ({
  isOpen,
  onClose,
  currentCanvas,
  onLoadCanvas,
}) => {
  const [pastedCSV, setPastedCSV] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentExportString = exportCanvasToCSV(currentCanvas);

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        try {
          const parsed = parseCSVToCanvas(content, file.name.replace('.csv', ''));
          onLoadCanvas(parsed);
          onClose();
        } catch (err) {
          alert('Failed to parse CSV file. Please ensure valid format.');
        }
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleLoadPasted = () => {
    if (!pastedCSV.trim()) return;
    try {
      const parsed = parseCSVToCanvas(pastedCSV, 'Imported Custom Canvas');
      onLoadCanvas(parsed);
      setPastedCSV('');
      onClose();
    } catch (err) {
      alert('Failed to parse CSV text.');
    }
  };

  const handleDownloadCSV = () => {
    const blob = new Blob([currentExportString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${currentCanvas.title.toLowerCase().replace(/\s+/g, '_')}_bmc.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyExport = () => {
    navigator.clipboard.writeText(currentExportString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-white border-b border-slate-200 text-slate-900 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-slate-900 rounded-lg text-white font-bold flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold tracking-tight">CSV Import & Export Studio</h2>
              <p className="text-xs text-slate-500">Strategyzer Standard Business Model Canvas CSV Format</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-6">
          
          {/* File Drag and Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-6 text-center transition-colors ${
              dragActive ? 'border-amber-500 bg-amber-50/50' : 'border-slate-300 bg-slate-50'
            }`}
          >
            <FileUp className="w-8 h-8 text-amber-600 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-800">Upload any Business Model Canvas CSV</h3>
            <p className="text-xs text-slate-500 mt-1">Drag and drop your .csv file here, or click to browse</p>
            <label className="mt-3 inline-flex items-center px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs transition-colors">
              <Upload className="w-3.5 h-3.5 mr-1.5" />
              <span>Select CSV File</span>
              <input
                type="file"
                accept=".csv"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileUpload(e.target.files[0]);
                  }
                }}
                className="hidden"
              />
            </label>
          </div>

          {/* Paste Raw CSV Area */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-800">
              Or Paste Raw CSV Content:
            </label>
            <textarea
              value={pastedCSV}
              onChange={(e) => setPastedCSV(e.target.value)}
              placeholder={`""\n"Key propositions"\n"How will you make your customers' life happier?"\n"Your value proposition text here..."`}
              rows={4}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:ring-2 focus:ring-amber-500/50 focus:bg-white"
            />
            <div className="flex justify-end">
              <button
                onClick={handleLoadPasted}
                disabled={!pastedCSV.trim()}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold shadow-xs transition-colors disabled:opacity-50"
              >
                Parse & Load Canvas
              </button>
            </div>
          </div>

          {/* Presets Gallery */}
          <div className="space-y-2 pt-2 border-t border-slate-200">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Pre-loaded Demo Datasets:</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PRESET_CSVS.map((preset, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-between space-y-2 hover:border-amber-400 transition-colors"
                >
                  <div>
                    <span className="font-bold text-xs text-slate-900 block">{preset.name}</span>
                    <p className="text-[11px] text-slate-500 mt-0.5">{preset.description}</p>
                  </div>
                  <button
                    onClick={() => {
                      const parsed = parseCSVToCanvas(preset.csv, preset.name);
                      onLoadCanvas(parsed);
                      onClose();
                    }}
                    className="self-start text-xs font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1 mt-1"
                  >
                    <span>Load Dataset →</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Export Current Canvas CSV Box */}
          <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-xs">Current Canvas Raw CSV Output</h4>
                <p className="text-[11px] text-slate-400">Ready for Strategyzer or Excel import</p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={handleCopyExport}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
                <button
                  onClick={handleDownloadCSV}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold shadow transition-colors flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .CSV</span>
                </button>
              </div>
            </div>

            <pre className="p-3 bg-slate-950 rounded-xl text-[11px] font-mono text-emerald-400 max-h-36 overflow-y-auto whitespace-pre-wrap border border-slate-800 scrollbar-thin">
              {currentExportString}
            </pre>
          </div>

        </div>
      </div>
    </div>
  );
};
