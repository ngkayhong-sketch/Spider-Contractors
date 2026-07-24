import React, { useState, useEffect } from 'react';
import {
  CanvasBlockId,
  CanvasItem,
  ItemColor,
  ItemStatus,
} from '../types';
import { BLOCK_TITLE_MAP } from '../utils/csvParser';
import { X, Tag, User, AlignLeft, CheckCircle2 } from 'lucide-react';

interface ItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Partial<CanvasItem>, blockId: CanvasBlockId) => void;
  initialItem?: CanvasItem | null;
  targetBlockId: CanvasBlockId;
}

const COLOR_OPTIONS: Array<{ id: ItemColor; label: string; bgClass: string }> = [
  { id: 'amber', label: 'Warm Yellow', bgClass: 'bg-amber-100 border-amber-300 text-amber-900' },
  { id: 'emerald', label: 'Mint Green', bgClass: 'bg-emerald-100 border-emerald-300 text-emerald-900' },
  { id: 'sky', label: 'Sky Blue', bgClass: 'bg-sky-100 border-sky-300 text-sky-900' },
  { id: 'indigo', label: 'Indigo', bgClass: 'bg-indigo-100 border-indigo-300 text-indigo-900' },
  { id: 'rose', label: 'Rose Pink', bgClass: 'bg-rose-100 border-rose-300 text-rose-900' },
  { id: 'amber_light', label: 'Cream', bgClass: 'bg-amber-50 border-amber-200 text-amber-900' },
];

export const ItemModal: React.FC<ItemModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialItem,
  targetBlockId,
}) => {
  const [selectedBlock, setSelectedBlock] = useState<CanvasBlockId>(targetBlockId);
  const [text, setText] = useState('');
  const [status, setStatus] = useState<ItemStatus>('validated');
  const [tag, setTag] = useState('Core');
  const [color, setColor] = useState<ItemColor>('amber');
  const [owner, setOwner] = useState('');

  useEffect(() => {
    if (initialItem) {
      setText(initialItem.text || '');
      setStatus(initialItem.status || 'validated');
      setTag(initialItem.tag || 'Core');
      setColor(initialItem.color || 'amber');
      setOwner(initialItem.owner || '');
    } else {
      setText('');
      setStatus('validated');
      setTag('Core');
      setColor('amber');
      setOwner('');
    }
    setSelectedBlock(targetBlockId);
  }, [initialItem, targetBlockId, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    onSave(
      {
        id: initialItem?.id,
        text: text.trim(),
        status,
        tag: tag.trim() || undefined,
        color,
        owner: owner.trim() || undefined,
      },
      selectedBlock
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 bg-white border-b border-slate-200 text-slate-900 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-sm tracking-tight text-slate-900">
              {initialItem ? 'Edit Canvas Item' : 'Add New Canvas Item'}
            </h3>
            <p className="text-xs text-slate-500">
              Section: {BLOCK_TITLE_MAP[selectedBlock]?.title}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          
          {/* Target Block Picker */}
          <div className="space-y-1">
            <label className="block font-bold text-slate-800">Target Block Section:</label>
            <select
              value={selectedBlock}
              onChange={(e) => setSelectedBlock(e.target.value as CanvasBlockId)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-amber-500/50"
            >
              {Object.entries(BLOCK_TITLE_MAP).map(([id, meta]) => (
                <option key={id} value={id}>
                  {meta.title}
                </option>
              ))}
            </select>
          </div>

          {/* Item Text Content */}
          <div className="space-y-1">
            <label className="block font-bold text-slate-800">
              Content / Statement <span className="text-rose-500">*</span>:
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g. Turning written hardcopy timesheets into billable digital invoice"
              rows={3}
              required
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-amber-500/50 focus:bg-white"
            />
          </div>

          {/* Status & Tag Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block font-bold text-slate-800">Validation Status:</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ItemStatus)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800"
              >
                <option value="validated">Validated</option>
                <option value="in_progress">In Progress</option>
                <option value="draft">Draft Hypothesis</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block font-bold text-slate-800">Tag / Category:</label>
              <input
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="Core / Automation / Ops"
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800"
              />
            </div>
          </div>

          {/* Owner & Card Color */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block font-bold text-slate-800">Owner (Optional):</label>
              <input
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="Product Lead / Sales"
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800"
              />
            </div>

            <div className="space-y-1">
              <label className="block font-bold text-slate-800">Card Note Theme:</label>
              <div className="flex items-center space-x-1 pt-1">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColor(c.id)}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${c.bgClass} ${
                      color === c.id ? 'scale-110 border-slate-900 ring-2 ring-slate-900/30' : 'border-transparent'
                    }`}
                    title={c.label}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-3 border-t border-slate-200 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-medium border border-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-medium shadow-2xs transition-colors"
            >
              {initialItem ? 'Save Changes' : 'Add to Canvas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
