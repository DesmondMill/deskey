'use client';

import { useState } from 'react';
import { X, Palette } from 'lucide-react';
import { useAppStore } from '@/lib/store';

const BOARD_BACKGROUNDS = [
  { name: 'Blue', value: 'bg-blue-500', gradient: 'bg-gradient-to-br from-blue-400 to-blue-600' },
  { name: 'Green', value: 'bg-green-500', gradient: 'bg-gradient-to-br from-green-400 to-green-600' },
  { name: 'Purple', value: 'bg-purple-500', gradient: 'bg-gradient-to-br from-purple-400 to-purple-600' },
  { name: 'Orange', value: 'bg-orange-500', gradient: 'bg-gradient-to-br from-orange-400 to-orange-600' },
  { name: 'Pink', value: 'bg-pink-500', gradient: 'bg-gradient-to-br from-pink-400 to-pink-600' },
  { name: 'Gray', value: 'bg-gray-500', gradient: 'bg-gradient-to-br from-gray-400 to-gray-600' },
  { name: 'Teal', value: 'bg-teal-500', gradient: 'bg-gradient-to-br from-teal-400 to-teal-600' },
  { name: 'Indigo', value: 'bg-indigo-500', gradient: 'bg-gradient-to-br from-indigo-400 to-indigo-600' },
  { name: 'Red', value: 'bg-red-500', gradient: 'bg-gradient-to-br from-red-400 to-red-600' },
  { name: 'Yellow', value: 'bg-yellow-500', gradient: 'bg-gradient-to-br from-yellow-400 to-yellow-600' },
];

interface BackgroundPickerProps {
  boardId: string;
  currentBackground: string;
  onClose: () => void;
}

export default function BackgroundPicker({ boardId, currentBackground, onClose }: BackgroundPickerProps) {
  const { updateBoard } = useAppStore();
  const [selectedBackground, setSelectedBackground] = useState(currentBackground);

  const applyBackground = (background: string) => {
    updateBoard(boardId, { background });
    setSelectedBackground(background);
  };

  return (
    <div className="absolute top-full right-0 mt-1 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center">
            <Palette className="w-4 h-4 mr-2" />
            Change Background
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-2 mb-4">
          {BOARD_BACKGROUNDS.map((bg) => (
            <button
              key={bg.value}
              onClick={() => applyBackground(bg.gradient)}
              className={`h-12 rounded-lg ${bg.gradient} hover:scale-105 transition-transform ${
                selectedBackground === bg.gradient ? 'ring-2 ring-blue-600 ring-offset-2' : ''
              }`}
              title={bg.name}
            />
          ))}
        </div>

        <div className="border-t pt-4">
          <button
            onClick={() => applyBackground('')}
            className={`w-full px-3 py-2 text-sm font-medium rounded-lg border ${
              selectedBackground === ''
                ? 'bg-gray-100 border-gray-300'
                : 'bg-white border-gray-300 hover:bg-gray-50'
            }`}
          >
            Remove Background
          </button>
        </div>

        <div className="mt-4 text-xs text-gray-500">
          <p>Choose a background to personalize your board</p>
        </div>
      </div>
    </div>
  );
}
