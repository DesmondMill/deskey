'use client';

import { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Calendar, MessageSquare, Paperclip, CheckSquare, Edit2, Trash2, X, AlignLeft, Clock } from 'lucide-react';
import { useAppStore, Card as CardType } from '@/lib/store';

interface CardProps {
  card: CardType;
}

export default function Card({ card }: CardProps) {
  const { openCardModal, updateCard, deleteCard } = useAppStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(card.title);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: card.id,
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    opacity: isDragging ? 0.5 : 1,
  } : undefined;

  const completedItems = card.checklists?.reduce(
    (acc, checklist) => acc + checklist.items.filter(item => item.completed).length,
    0
  ) || 0;
  
  const totalItems = card.checklists?.reduce(
    (acc, checklist) => acc + checklist.items.length,
    0
  ) || 0;

  const allChecklistCompleted = totalItems > 0 && completedItems === totalItems;

  const saveTitle = () => {
    if (editTitle.trim() && editTitle !== card.title) {
      updateCard(card.id, { title: editTitle.trim() });
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    deleteCard(card.id);
    setShowDeleteConfirm(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') saveTitle();
    if (e.key === 'Escape') {
      setEditTitle(card.title);
      setIsEditing(false);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => openCardModal(card)}
      className={`group bg-card border border-border/40 p-5 rounded-[1.5rem] shadow-sm hover:shadow-premium-hover hover:border-primary/20 transition-all duration-300 cursor-grab active:cursor-grabbing relative overflow-hidden animate-fade-in ${isDragging ? 'opacity-0' : ''}`}
    >
      {/* Decorative gradient corner */}
      <div className="absolute top-0 right-0 w-12 h-12 bg-gradient-premium opacity-0 group-hover:opacity-10 transition-opacity rounded-bl-[2rem]" />

      <div className="space-y-4">
        {card.labels && card.labels.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {card.labels.map((label) => (
              <div
                key={label.id}
                className="h-1.5 w-8 rounded-full shadow-sm"
                style={{ backgroundColor: label.color }}
                title={label.name}
              />
            ))}
          </div>
        )}
        
        <h4 className="text-sm font-black text-foreground leading-snug group-hover:text-primary transition-colors">
          {card.title}
        </h4>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-3">
            {card.description && (
              <div className="flex items-center text-muted-foreground/40" title="Has description">
                <AlignLeft className="w-3.5 h-3.5" />
              </div>
            )}
            
            {totalItems > 0 && (
              <div 
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[10px] font-black transition-colors ${allChecklistCompleted ? 'bg-green-500/10 text-green-600' : 'bg-muted text-muted-foreground'}`}
              >
                <CheckSquare className="w-3 h-3" />
                <span>{completedItems}/{totalItems}</span>
              </div>
            )}

            {card.dueDate && (
              <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[10px] font-black bg-muted text-muted-foreground`}>
                <Clock className="w-3 h-3" />
                <span>{new Date(card.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
              </div>
            )}
          </div>

          <div className="flex -space-x-1.5">
            {card.members?.map((member) => (
              <div
                key={member.id}
                className="w-6 h-6 rounded-lg bg-gradient-premium border-2 border-card flex items-center justify-center text-white text-[8px] font-black shadow-sm"
                title={member.name}
              >
                {member.name.charAt(0).toUpperCase()}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
