'use client';

import { X } from 'lucide-react';
import { useAppStore, Member } from '@/lib/store';

interface MemberSelectorProps {
  cardId: string;
  currentMembers: Member[];
  onClose: () => void;
}

export default function MemberSelector({ cardId, currentMembers, onClose }: MemberSelectorProps) {
  const { toggleMember, currentBoard } = useAppStore();

  const boardMembers: Member[] = (
    (currentBoard as unknown as {
      members?: Array<{
        user: { id: string; name: string | null; email: string; avatar: string | null };
      }>;
    } | null)?.members ?? []
  ).map((m) => ({
    id: m.user.id,
    name: m.user.name || m.user.email.split('@')[0],
    avatar: m.user.avatar || undefined,
  }));

  const handleToggleMember = async (userId: string) => {
    await toggleMember(cardId, userId);
  };

  return (
    <div className="absolute top-full left-0 mt-1 w-64 bg-popover rounded-lg shadow-lg border border-border z-20">
      <div className="p-3">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-foreground">Members</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current Members */}
        <div className="mb-3">
          <p className="text-xs text-muted-foreground mb-2">Board members</p>
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {boardMembers.map((member) => {
              const isChecked = currentMembers.some(m => m.id === member.id);
              return (
                <label
                  key={member.id}
                  className="flex items-center space-x-2 cursor-pointer hover:bg-accent p-1 rounded"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleToggleMember(member.id)}
                    className="rounded"
                  />
                  <div className="flex items-center space-x-2 flex-1">
                    <div className="w-6 h-6 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                      {member.avatar ? (
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-[10px] font-medium">
                          {member.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <span className="text-sm text-foreground">{member.name}</span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
