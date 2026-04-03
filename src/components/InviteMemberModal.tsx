'use client';

import { useState } from 'react';
import { X, UserPlus, Mail, Shield, Trash2 } from 'lucide-react';
import { useAppStore, BoardMember } from '@/lib/store';
import { useToast } from './ToastProvider';

interface InviteMemberModalProps {
  boardId: string;
  members: any[];
  onClose: () => void;
}

export default function InviteMemberModal({ boardId, members, onClose }: InviteMemberModalProps) {
  const { addToast } = useToast();
  const [email, setEmail] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [currentMembers, setCurrentMembers] = useState(members);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsInviting(true);
    try {
      const res = await fetch(`/api/boards/${boardId}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to invite member');
      
      setCurrentMembers([...currentMembers, data]);
      setEmail('');
      addToast('Member invited successfully', 'success');
    } catch (error: any) {
      addToast(error.message, 'error');
    } finally {
      setIsInviting(false);
    }
  };

  const handleRemove = async (userId: string) => {
    if (window.confirm('Are you sure you want to remove this member?')) {
      try {
        const res = await fetch(`/api/boards/${boardId}/members`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId }),
        });

        if (!res.ok) throw new Error('Failed to remove member');
        
        setCurrentMembers(currentMembers.filter(m => m.user.id !== userId));
        addToast('Member removed', 'success');
      } catch (error) {
        addToast('Failed to remove member', 'error');
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60]">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-blue-600">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-blue-200" />
            Share Board
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <form onSubmit={handleInvite} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Invite by Email</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    autoFocus
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                    placeholder="Enter email address"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isInviting || !email.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors text-sm disabled:opacity-50"
                >
                  {isInviting ? 'Inviting...' : 'Invite'}
                </button>
              </div>
            </div>
          </form>
          
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-900 border-b border-gray-50 pb-2">Board Members</h3>
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
              {currentMembers.map((member) => (
                <div key={member.id} className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-xs border border-blue-200">
                      {member.user.name?.charAt(0).toUpperCase() || member.user.email.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{member.user.name || member.user.email.split('@')[0]}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Shield className="w-3 h-3" />
                        {member.role.toLowerCase()}
                      </p>
                    </div>
                  </div>
                  {member.role !== 'OWNER' && (
                    <button 
                      onClick={() => handleRemove(member.user.id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
