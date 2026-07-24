import React, { useState } from 'react';
import {
  CanvasBlockId,
  CanvasItem,
  ItemStatus,
} from '../types';
import {
  Plus,
  HelpCircle,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  FileEdit,
  Tag,
  Users,
  Briefcase,
  Wrench,
  HeartHandshake,
  MessageSquare,
  Radio,
  UserCheck,
  DollarSign,
  CreditCard,
} from 'lucide-react';

interface CanvasBlockCardProps {
  blockId: CanvasBlockId;
  title: string;
  question: string;
  items: CanvasItem[];
  searchQuery: string;
  onAddItem: (blockId: CanvasBlockId) => void;
  onEditItem: (item: CanvasItem, blockId: CanvasBlockId) => void;
  onDeleteItem: (itemId: string, blockId: CanvasBlockId) => void;
  onToggleStatus: (itemId: string, blockId: CanvasBlockId) => void;
  accentColor: string;
}

const BLOCK_ICONS: Record<CanvasBlockId, React.ReactNode> = {
  key_partners: <Users className="w-4 h-4 text-amber-600" />,
  key_activities: <Briefcase className="w-4 h-4 text-indigo-600" />,
  key_resources: <Wrench className="w-4 h-4 text-sky-600" />,
  value_propositions: <HeartHandshake className="w-4 h-4 text-emerald-600" />,
  customer_relationships: <MessageSquare className="w-4 h-4 text-rose-600" />,
  channels: <Radio className="w-4 h-4 text-amber-600" />,
  customer_segments: <UserCheck className="w-4 h-4 text-indigo-600" />,
  cost_structure: <CreditCard className="w-4 h-4 text-rose-600" />,
  revenue_streams: <DollarSign className="w-4 h-4 text-emerald-600" />,
};

export const CanvasBlockCard: React.FC<CanvasBlockCardProps> = ({
  blockId,
  title,
  question,
  items,
  searchQuery,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onToggleStatus,
  accentColor,
}) => {
  const [showQuestion, setShowQuestion] = useState(false);

  // Filter items if search query active
  const filteredItems = items.filter((item) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      item.text.toLowerCase().includes(query) ||
      (item.tag && item.tag.toLowerCase().includes(query)) ||
      (item.owner && item.owner.toLowerCase().includes(query))
    );
  });

  const getStatusBadge = (status: ItemStatus) => {
    switch (status) {
      case 'validated':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-green-50 text-green-700 border border-green-200">
            <CheckCircle2 className="w-2.5 h-2.5" /> Validated
          </span>
        );
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-2.5 h-2.5" /> In Progress
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
            <FileEdit className="w-2.5 h-2.5" /> Draft
          </span>
        );
    }
  };

  const getItemBgStyle = (color?: string) => {
    switch (color) {
      case 'emerald':
        return 'bg-emerald-50/60 border-emerald-200 hover:border-emerald-300 text-slate-900 shadow-2xs';
      case 'sky':
        return 'bg-sky-50/60 border-sky-200 hover:border-sky-300 text-slate-900 shadow-2xs';
      case 'indigo':
        return 'bg-indigo-50/60 border-indigo-200 hover:border-indigo-300 text-slate-900 shadow-2xs';
      case 'rose':
        return 'bg-rose-50/60 border-rose-200 hover:border-rose-300 text-slate-900 shadow-2xs';
      case 'amber_light':
        return 'bg-amber-50/60 border-amber-200 hover:border-amber-300 text-slate-900 shadow-2xs';
      default:
        return 'bg-white border-slate-200 hover:border-slate-300 text-slate-900 shadow-2xs';
    }
  };

  return (
    <div
      id={`block-${blockId}`}
      className={`flex flex-col bg-white border border-slate-200 rounded-xl shadow-2xs hover:shadow-sm transition-all duration-200 h-full overflow-hidden group`}
    >
      {/* Block Header */}
      <div className="p-3 bg-slate-50/60 border-b border-slate-200 flex items-center justify-between gap-2 select-none">
        <div className="flex items-center space-x-2 min-w-0">
          <div className="p-1.5 bg-white rounded-md shadow-2xs border border-slate-200 shrink-0">
            {BLOCK_ICONS[blockId]}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="font-semibold text-xs sm:text-sm text-slate-900 tracking-tight truncate">
                {title}
              </h3>
              <span className="px-1.5 py-0.2 text-[10px] font-bold rounded bg-slate-100 border border-slate-200 text-slate-600">
                {filteredItems.length}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-1 shrink-0">
          <button
            onClick={() => setShowQuestion(!showQuestion)}
            className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-200/50 transition-colors"
            title="Show section guide prompt"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>
          <button
            id={`btn-add-item-${blockId}`}
            onClick={() => onAddItem(blockId)}
            className="inline-flex items-center space-x-0.5 px-2 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-[11px] font-medium shadow-2xs transition-colors"
          >
            <Plus className="w-3 h-3" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Question Prompt Overlay/Banner */}
      {showQuestion && (
        <div className="px-3 py-2 bg-slate-800 text-slate-200 text-[11px] border-b border-slate-700 leading-relaxed italic flex items-start justify-between">
          <span>"{question}"</span>
          <button
            onClick={() => setShowQuestion(false)}
            className="text-slate-400 hover:text-white ml-2"
          >
            ×
          </button>
        </div>
      )}

      {/* Items List */}
      <div className="p-2.5 flex-1 space-y-2 overflow-y-auto max-h-[320px] scrollbar-thin">
        {filteredItems.length === 0 ? (
          <div className="h-full min-h-[90px] flex flex-col items-center justify-center p-3 text-center border-2 border-dashed border-slate-200 rounded-lg bg-slate-50/50">
            <p className="text-xs text-slate-400 font-medium">No cards in this block</p>
            <button
              onClick={() => onAddItem(blockId)}
              className="mt-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
            >
              + Add first entry
            </button>
          </div>
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.id}
              id={`canvas-item-${item.id}`}
              className={`p-2.5 rounded-lg border text-xs leading-snug transition-all relative group/card ${getItemBgStyle(
                item.color
              )}`}
            >
              {/* Item Top Row */}
              <div className="flex items-start justify-between gap-1 mb-1.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => onToggleStatus(item.id, blockId)}
                    title="Click to toggle validation status"
                    className="cursor-pointer hover:scale-105 transition-transform"
                  >
                    {getStatusBadge(item.status)}
                  </button>

                  {item.tag && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-900/10 text-slate-700">
                      <Tag className="w-2.5 h-2.5" />
                      {item.tag}
                    </span>
                  )}
                </div>

                {/* Edit / Delete Hover Action Buttons */}
                <div className="opacity-80 group-hover/card:opacity-100 flex items-center space-x-1 shrink-0 bg-white/80 backdrop-blur-xs px-1 rounded border border-slate-200 shadow-2xs">
                  <button
                    onClick={() => onEditItem(item, blockId)}
                    className="p-1 text-slate-600 hover:text-indigo-600 rounded hover:bg-slate-100 transition-colors"
                    title="Edit entry"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => onDeleteItem(item.id, blockId)}
                    className="p-1 text-slate-600 hover:text-rose-600 rounded hover:bg-slate-100 transition-colors"
                    title="Delete entry"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Item Text Content */}
              <p className="font-medium text-slate-900 whitespace-pre-wrap break-words">
                {item.text}
              </p>

              {/* Item Footer info if present */}
              {item.owner && (
                <div className="mt-2 pt-1 border-t border-slate-900/10 text-[10px] text-slate-600 flex items-center justify-between">
                  <span>Owner: <strong className="text-slate-800">{item.owner}</strong></span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
