'use client';

import { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { useAppStore, Label } from '@/lib/store';

interface LabelSelectorProps {
  cardId: string;
  currentLabels: Label[];
  onClose: () => void;
}

const PRESET_COLORS = [
  { name: 'Green', value: '#61bd4f' },
  { name: 'Yellow', value: '#f2d600' },
  { name: 'Orange', value: '#ff9f1a' },
  { name: 'Red', value: '#eb5a46' },
  { name: 'Purple', value: '#c377e0' },
  { name: 'Blue', value: '#0079bf' },
  { name: 'Sky', value: '#00c2e0' },
  { name: 'Lime', value: '#51e898' },
  { name: 'Pink', value: '#ff78cb' },
  { name: 'Black', value: '#344563' },
];

export default function LabelSelector({ cardId, currentLabels, onClose }: LabelSelectorProps) {
  const { toggleLabel, currentBoard } = useAppStore();
  const [newLabelName, setNewLabelName] = useState('');
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0].value);
  const [boardLabels, setBoardLabels] = useState<Label[]>([]);

  useEffect(() => {
    if (currentBoard) {
      fetch(`/api/labels?boardId=${currentBoard.id}`)
        .then(res => res.json())
        .then(data => setBoardLabels(data));
    }
  }, [currentBoard]);

  const handleToggleLabel = async (labelId: string) => {
    await toggleLabel(cardId, labelId);
  };

  const createNewLabel = async () => {
    if (!newLabelName.trim() || !currentBoard) return;

    const res = await fetch('/api/labels', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newLabelName.trim(),
        color: selectedColor,
        boardId: currentBoard.id,
        cardId: cardId
      }),
    });
    
    if (res.ok) {
      const label = await res.json();
      setBoardLabels([...boardLabels, label]);
      setNewLabelName('');
      // The toggle is handled by the API if cardId is provided
    }
  };

  return (
    <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
      <div className="p-3">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-700">Labels</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current Labels */}
        <div className="mb-3">
          <p className="text-xs text-gray-500 mb-2">Available labels</p>
          <div className="space-y-1">
            {boardLabels.map((label) => {
              const isChecked = currentLabels.some(l => l.id === label.id);
              return (
                <label
                  key={label.id}
                  className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleToggleLabel(label.id)}
                    className="rounded"
                  />
                  <span
                    className="flex-1 px-2 py-1 text-xs text-white rounded"
                    style={{ backgroundColor: label.color }}
                  >
                    {label.name}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Create New Label */}
        <div className="border-t pt-3">
          <p className="text-xs text-gray-500 mb-2">Create new label</p>
          <input
            type="text"
            value={newLabelName}
            onChange={(e) => setNewLabelName(e.target.value)}
            placeholder="Label name..."
            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
          />
          
          {/* Color Picker */}
          <div className="grid grid-cols-5 gap-1 mb-2">
            {PRESET_COLORS.map((color) => (
              <button
                key={color.value}
                onClick={() => setSelectedColor(color.value)}
                className={`w-8 h-8 rounded border-2 ${
                  selectedColor === color.value ? 'border-gray-900' : 'border-transparent'
                }`}
                style={{ backgroundColor: color.value }}
                title={color.name}
              />
            ))}
          </div>

          <button
            onClick={createNewLabel}
            disabled={!newLabelName.trim()}
            className="w-full px-2 py-1 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded disabled:opacity-50"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
}
