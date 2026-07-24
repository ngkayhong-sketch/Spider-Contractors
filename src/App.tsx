import React, { useState } from 'react';
import {
  BusinessModelCanvas,
  CanvasBlockId,
  CanvasItem,
  FinancialSettings,
} from './types';
import { INITIAL_CANVAS_DATA } from './data/defaultCanvas';
import { exportCanvasToCSV } from './utils/csvParser';
import { Header } from './components/Header';
import { StrategyzerCanvasGrid } from './components/StrategyzerCanvasGrid';
import { FinancialProjectionView } from './components/FinancialProjectionView';
import { AIAdvisorView } from './components/AIAdvisorView';
import { CSVHubModal } from './components/CSVHubModal';
import { ItemModal } from './components/ItemModal';

export default function App() {
  const [canvas, setCanvas] = useState<BusinessModelCanvas>(INITIAL_CANVAS_DATA);
  const [activeTab, setActiveTab] = useState<'canvas' | 'financials' | 'ai' | 'csv'>('canvas');

  // Modals state
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isCSVHubOpen, setIsCSVHubOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CanvasItem | null>(null);
  const [targetBlockId, setTargetBlockId] = useState<CanvasBlockId>('value_propositions');

  // Compute total items across canvas
  const totalItemsCount = Object.values(canvas.blocks).reduce<number>(
    (acc, items) => acc + (items as CanvasItem[]).length,
    0
  );

  // Add or edit item handler
  const handleSaveItem = (itemData: Partial<CanvasItem>, blockId: CanvasBlockId) => {
    setCanvas((prev) => {
      const currentBlockItems = [...(prev.blocks[blockId] || [])];

      if (itemData.id) {
        // Edit existing item
        const updatedItems = currentBlockItems.map((item) =>
          item.id === itemData.id ? ({ ...item, ...itemData } as CanvasItem) : item
        );
        return {
          ...prev,
          blocks: {
            ...prev.blocks,
            [blockId]: updatedItems,
          },
        };
      } else {
        // Create new item
        const newItem: CanvasItem = {
          id: `item-${blockId}-${Date.now()}`,
          text: itemData.text || '',
          status: itemData.status || 'validated',
          tag: itemData.tag || 'Core',
          color: itemData.color || 'amber',
          owner: itemData.owner,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          blocks: {
            ...prev.blocks,
            [blockId]: [...currentBlockItems, newItem],
          },
        };
      }
    });
  };

  // Delete item handler
  const handleDeleteItem = (itemId: string, blockId: CanvasBlockId) => {
    setCanvas((prev) => ({
      ...prev,
      blocks: {
        ...prev.blocks,
        [blockId]: prev.blocks[blockId].filter((item) => item.id !== itemId),
      },
    }));
  };

  // Toggle item validation status
  const handleToggleStatus = (itemId: string, blockId: CanvasBlockId) => {
    setCanvas((prev) => {
      const updatedBlock = prev.blocks[blockId].map((item) => {
        if (item.id === itemId) {
          const nextStatus =
            item.status === 'validated'
              ? 'in_progress'
              : item.status === 'in_progress'
              ? 'draft'
              : 'validated';
          return { ...item, status: nextStatus };
        }
        return item;
      });
      return {
        ...prev,
        blocks: {
          ...prev.blocks,
          [blockId]: updatedBlock,
        },
      };
    });
  };

  // Open item modal for add
  const handleOpenAddItem = (blockId?: CanvasBlockId) => {
    setEditingItem(null);
    setTargetBlockId(blockId || 'value_propositions');
    setIsItemModalOpen(true);
  };

  // Open item modal for edit
  const handleOpenEditItem = (item: CanvasItem, blockId: CanvasBlockId) => {
    setEditingItem(item);
    setTargetBlockId(blockId);
    setIsItemModalOpen(true);
  };

  // Financial settings update
  const handleUpdateFinancials = (updatedSettings: FinancialSettings) => {
    setCanvas((prev) => ({
      ...prev,
      financialSettings: updatedSettings,
    }));
  };

  // Export CSV file download
  const handleExportCSV = () => {
    const csvContent = exportCanvasToCSV(canvas);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${canvas.title.toLowerCase().replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Reset demo
  const handleResetDemo = () => {
    if (confirm('Reset Business Model Canvas back to the original CSV dataset?')) {
      setCanvas(INITIAL_CANVAS_DATA);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans antialiased">
      {/* Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'csv') {
            setIsCSVHubOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
        onOpenAddItem={() => handleOpenAddItem()}
        onOpenCSVHub={() => setIsCSVHubOpen(true)}
        onExportCSV={handleExportCSV}
        onResetDemo={handleResetDemo}
        totalItemsCount={totalItemsCount}
        projectTitle={canvas.title}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'canvas' && (
          <StrategyzerCanvasGrid
            canvas={canvas}
            onAddItem={handleOpenAddItem}
            onEditItem={handleOpenEditItem}
            onDeleteItem={handleDeleteItem}
            onToggleStatus={handleToggleStatus}
            onSwitchTabToAI={() => setActiveTab('ai')}
            onSwitchTabToFinancials={() => setActiveTab('financials')}
          />
        )}

        {activeTab === 'financials' && (
          <FinancialProjectionView
            financialSettings={canvas.financialSettings}
            onUpdateSettings={handleUpdateFinancials}
          />
        )}

        {activeTab === 'ai' && <AIAdvisorView canvas={canvas} />}
      </main>

      {/* Item Modal */}
      <ItemModal
        isOpen={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        onSave={handleSaveItem}
        initialItem={editingItem}
        targetBlockId={targetBlockId}
      />

      {/* CSV Import/Export Hub Modal */}
      <CSVHubModal
        isOpen={isCSVHubOpen}
        onClose={() => setIsCSVHubOpen(false)}
        currentCanvas={canvas}
        onLoadCanvas={(newCanvas) => {
          setCanvas(newCanvas);
          setActiveTab('canvas');
        }}
      />
    </div>
  );
}
