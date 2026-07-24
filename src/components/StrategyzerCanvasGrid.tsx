import React, { useState } from 'react';
import {
  BusinessModelCanvas,
  CanvasBlockId,
  CanvasItem,
  ItemStatus,
} from '../types';
import { CanvasBlockCard } from './CanvasBlockCard';
import { BLOCK_TITLE_MAP } from '../utils/csvParser';
import {
  Search,
  Filter,
  Layers,
  Sparkles,
  Info,
  CheckCircle2,
  Building2,
} from 'lucide-react';

interface StrategyzerCanvasGridProps {
  canvas: BusinessModelCanvas;
  onAddItem: (blockId: CanvasBlockId) => void;
  onEditItem: (item: CanvasItem, blockId: CanvasBlockId) => void;
  onDeleteItem: (itemId: string, blockId: CanvasBlockId) => void;
  onToggleStatus: (itemId: string, blockId: CanvasBlockId) => void;
  onSwitchTabToAI: () => void;
  onSwitchTabToFinancials: () => void;
}

export const StrategyzerCanvasGrid: React.FC<StrategyzerCanvasGridProps> = ({
  canvas,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onToggleStatus,
  onSwitchTabToAI,
  onSwitchTabToFinancials,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<ItemStatus | 'all'>('all');

  // Compute canvas statistics
  let totalItems = 0;
  let validatedCount = 0;
  let inProgressCount = 0;
  let draftCount = 0;

  Object.values(canvas.blocks).forEach((blockItems) => {
    const items = blockItems as CanvasItem[];
    totalItems += items.length;
    items.forEach((item) => {
      if (item.status === 'validated') validatedCount++;
      else if (item.status === 'in_progress') inProgressCount++;
      else draftCount++;
    });
  });

  const getFilteredItemsForBlock = (blockId: CanvasBlockId): CanvasItem[] => {
    const rawItems = canvas.blocks[blockId] || [];
    if (selectedStatusFilter === 'all') return rawItems;
    return rawItems.filter((item) => item.status === selectedStatusFilter);
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Top Banner & Strategy Summary */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                Strategyzer Standard Canvas
              </span>
              <span className="text-[11px] text-slate-400 font-mono">CC BY-SA 3.0</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
              {canvas.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-3xl leading-relaxed">
              {canvas.description}
            </p>
          </div>

          {/* Quick Metrics Bar in Clean Minimalism card style */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="bg-slate-50/80 px-3.5 py-2.5 rounded-lg border border-slate-200 text-center min-w-[100px]">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Entries</p>
              <p className="text-xl font-semibold tracking-tight text-slate-900">{totalItems}</p>
            </div>
            <div className="bg-slate-50/80 px-3.5 py-2.5 rounded-lg border border-slate-200 text-center min-w-[100px]">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Validated</p>
              <p className="text-xl font-semibold tracking-tight text-emerald-600">{validatedCount}</p>
            </div>
            <div className="bg-slate-50/80 px-3.5 py-2.5 rounded-lg border border-slate-200 text-center min-w-[110px]">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Target Rev</p>
              <p className="text-xl font-semibold tracking-tight text-slate-900 font-mono">
                ${(canvas.financialSettings.initialWeeklyRevenue).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Strategic Insights Callout */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-slate-500 shrink-0" />
            <span>
              Target Audience: <strong className="text-slate-900 font-medium">Managing agents & construction companies</strong>
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={onSwitchTabToFinancials}
              className="inline-flex items-center space-x-1 text-slate-900 hover:text-slate-700 font-semibold underline decoration-slate-300 underline-offset-4 text-xs"
            >
              <span>View Financial Model ($10k/wk + 20% Growth) →</span>
            </button>
            <button
              onClick={onSwitchTabToAI}
              className="inline-flex items-center space-x-1 text-slate-900 hover:text-slate-700 font-semibold underline decoration-slate-300 underline-offset-4 text-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-slate-500" />
              <span>AI Strategic Analysis →</span>
            </button>
          </div>
        </div>
      </div>

      {/* Control Bar: Search & Status Filter */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search keywords, tags, or owners in canvas..."
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-xs sm:text-sm bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-slate-900/5 focus:bg-white transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
            >
              ×
            </button>
          )}
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center space-x-1 text-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mr-1.5 flex items-center gap-1">
            <Filter className="w-3 h-3 text-slate-400" /> Filter:
          </span>
          {(['all', 'validated', 'in_progress', 'draft'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setSelectedStatusFilter(status)}
              className={`px-3 py-1.5 rounded-md capitalize text-xs transition-colors ${
                selectedStatusFilter === status
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              {status === 'all' ? 'All' : status.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Standard Strategyzer 9-Box Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5 min-h-[640px]">
        {/* Column 1: Key Partners */}
        <div className="md:col-span-1 md:row-span-2">
          <CanvasBlockCard
            blockId="key_partners"
            title={BLOCK_TITLE_MAP.key_partners.title}
            question={BLOCK_TITLE_MAP.key_partners.question}
            items={getFilteredItemsForBlock('key_partners')}
            searchQuery={searchQuery}
            onAddItem={onAddItem}
            onEditItem={onEditItem}
            onDeleteItem={onDeleteItem}
            onToggleStatus={onToggleStatus}
            accentColor="border-amber-200"
          />
        </div>

        {/* Column 2: Key Activities (Top) & Key Resources (Bottom) */}
        <div className="md:col-span-1 flex flex-col gap-3.5">
          <div className="flex-1">
            <CanvasBlockCard
              blockId="key_activities"
              title={BLOCK_TITLE_MAP.key_activities.title}
              question={BLOCK_TITLE_MAP.key_activities.question}
              items={getFilteredItemsForBlock('key_activities')}
              searchQuery={searchQuery}
              onAddItem={onAddItem}
              onEditItem={onEditItem}
              onDeleteItem={onDeleteItem}
              onToggleStatus={onToggleStatus}
              accentColor="border-indigo-200"
            />
          </div>
          <div className="flex-1">
            <CanvasBlockCard
              blockId="key_resources"
              title={BLOCK_TITLE_MAP.key_resources.title}
              question={BLOCK_TITLE_MAP.key_resources.question}
              items={getFilteredItemsForBlock('key_resources')}
              searchQuery={searchQuery}
              onAddItem={onAddItem}
              onEditItem={onEditItem}
              onDeleteItem={onDeleteItem}
              onToggleStatus={onToggleStatus}
              accentColor="border-sky-200"
            />
          </div>
        </div>

        {/* Column 3: Value Propositions */}
        <div className="md:col-span-1 md:row-span-2">
          <CanvasBlockCard
            blockId="value_propositions"
            title={BLOCK_TITLE_MAP.value_propositions.title}
            question={BLOCK_TITLE_MAP.value_propositions.question}
            items={getFilteredItemsForBlock('value_propositions')}
            searchQuery={searchQuery}
            onAddItem={onAddItem}
            onEditItem={onEditItem}
            onDeleteItem={onDeleteItem}
            onToggleStatus={onToggleStatus}
            accentColor="border-emerald-300 ring-1 ring-emerald-500/10"
          />
        </div>

        {/* Column 4: Customer Relationships (Top) & Channels (Bottom) */}
        <div className="md:col-span-1 flex flex-col gap-3.5">
          <div className="flex-1">
            <CanvasBlockCard
              blockId="customer_relationships"
              title={BLOCK_TITLE_MAP.customer_relationships.title}
              question={BLOCK_TITLE_MAP.customer_relationships.question}
              items={getFilteredItemsForBlock('customer_relationships')}
              searchQuery={searchQuery}
              onAddItem={onAddItem}
              onEditItem={onEditItem}
              onDeleteItem={onDeleteItem}
              onToggleStatus={onToggleStatus}
              accentColor="border-rose-200"
            />
          </div>
          <div className="flex-1">
            <CanvasBlockCard
              blockId="channels"
              title={BLOCK_TITLE_MAP.channels.title}
              question={BLOCK_TITLE_MAP.channels.question}
              items={getFilteredItemsForBlock('channels')}
              searchQuery={searchQuery}
              onAddItem={onAddItem}
              onEditItem={onEditItem}
              onDeleteItem={onDeleteItem}
              onToggleStatus={onToggleStatus}
              accentColor="border-amber-200"
            />
          </div>
        </div>

        {/* Column 5: Customer Segments */}
        <div className="md:col-span-1 md:row-span-2">
          <CanvasBlockCard
            blockId="customer_segments"
            title={BLOCK_TITLE_MAP.customer_segments.title}
            question={BLOCK_TITLE_MAP.customer_segments.question}
            items={getFilteredItemsForBlock('customer_segments')}
            searchQuery={searchQuery}
            onAddItem={onAddItem}
            onEditItem={onEditItem}
            onDeleteItem={onDeleteItem}
            onToggleStatus={onToggleStatus}
            accentColor="border-indigo-200"
          />
        </div>

        {/* Bottom Row: Cost Structure (Left 2.5) & Revenue Streams (Right 2.5) */}
        <div className="md:col-span-2.5 md:col-start-1">
          <CanvasBlockCard
            blockId="cost_structure"
            title={BLOCK_TITLE_MAP.cost_structure.title}
            question={BLOCK_TITLE_MAP.cost_structure.question}
            items={getFilteredItemsForBlock('cost_structure')}
            searchQuery={searchQuery}
            onAddItem={onAddItem}
            onEditItem={onEditItem}
            onDeleteItem={onDeleteItem}
            onToggleStatus={onToggleStatus}
            accentColor="border-rose-200"
          />
        </div>

        <div className="md:col-span-2.5">
          <CanvasBlockCard
            blockId="revenue_streams"
            title={BLOCK_TITLE_MAP.revenue_streams.title}
            question={BLOCK_TITLE_MAP.revenue_streams.question}
            items={getFilteredItemsForBlock('revenue_streams')}
            searchQuery={searchQuery}
            onAddItem={onAddItem}
            onEditItem={onEditItem}
            onDeleteItem={onDeleteItem}
            onToggleStatus={onToggleStatus}
            accentColor="border-emerald-300"
          />
        </div>
      </div>

      {/* Footer attribution */}
      <div className="text-center pt-4 text-xs text-slate-400">
        <span>Source: Strategyzer AG | License: CC BY-SA 3.0</span>
        <span className="mx-2">•</span>
        <a
          href="https://www.strategyzer.com/canvas/business-model-canvas"
          target="_blank"
          rel="noreferrer"
          className="hover:underline text-indigo-600"
        >
          Strategyzer Business Model Canvas
        </a>
      </div>
    </div>
  );
};
