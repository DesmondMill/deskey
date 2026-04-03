'use client';

import { useState } from 'react';
import { X, Trash2, Save } from 'lucide-react';
import { useAppStore, Workspace } from '@/lib/store';
import { useToast } from './ToastProvider';

interface WorkspaceSettingsProps {
  workspace: Workspace;
  onClose: () => void;
}

export default function WorkspaceSettings({ workspace, onClose }: WorkspaceSettingsProps) {
  const { updateWorkspace, deleteWorkspace } = useAppStore();
  const { addToast } = useToast();
  const [name, setName] = useState(workspace.name);
  const [description, setDescription] = useState(workspace.description || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return;
    setIsSaving(true);
    try {
      await updateWorkspace(workspace.id, { name: name.trim(), description: description.trim() });
      addToast('Workspace updated', 'success');
      onClose();
    } catch (error) {
      addToast('Failed to update workspace', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete "${workspace.name}"? All boards in this workspace will be deleted.`)) {
      try {
        await deleteWorkspace(workspace.id);
        addToast('Workspace deleted', 'success');
        onClose();
      } catch (error) {
        addToast('Failed to delete workspace', 'error');
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60]">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <h2 className="text-lg font-bold text-gray-900">Workspace Settings</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Workspace Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="My Awesome Team"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Description (optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all min-h-[100px]"
              placeholder="What does this team do?"
            />
          </div>

          <div className="pt-4 border-t border-gray-100 flex flex-col gap-3">
            <button
              onClick={handleSave}
              disabled={isSaving || !name.trim()}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-md shadow-blue-100"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
            
            <button
              onClick={handleDelete}
              className="w-full py-2.5 bg-white hover:bg-red-50 text-red-600 border border-red-100 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Delete Workspace
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
