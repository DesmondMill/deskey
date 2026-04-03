'use client';

import { useState } from 'react';
import { MoreHorizontal, X, Plus, Trash2 } from 'lucide-react';
import Card from './Card';
import { useDroppable } from '@dnd-kit/core';
import { useAppStore, List as ListType, Card as CardType } from '@/lib/store';

interface ListProps {
  list: ListType;
}

function ListContent({ list }: ListProps) {
  const { updateList, addCard: addCardToStore, deleteList, archiveList } = useAppStore();
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(list.title);
  const [showCardForm, setShowCardForm] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [showMenu, setShowMenu] = useState(false);

  const { setNodeRef } = useDroppable({
    id: list.id,
  });

  const updateTitle = () => {
    if (title.trim() && title !== list.title) {
      updateList(list.id, { title: title.trim() });
    }
    setIsEditing(false);
  };

  const handleArchive = () => {
    archiveList(list.id);
    setShowMenu(false);
  };

  const handleDelete = () => {
    if (window.confirm('Delete this list and all its cards? This cannot be undone.')) {
      deleteList(list.id);
    }
    setShowMenu(false);
  };

  const addCard = () => {
    if (newCardTitle.trim()) {
      addCardToStore(list.id, newCardTitle.trim());
      setNewCardTitle('');
      setShowCardForm(false);
    }
  };

  return (
    <div
      ref={setNodeRef}
      className="w-80 flex-shrink-0 flex flex-col max-h-full glass rounded-[2.5rem] p-4 shadow-xl border border-border/40 transition-all duration-300 group"
    >
      <div className="flex items-center justify-between p-3">
        <div className="flex-1 mr-2">
          {isEditing ? (
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={updateTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') updateTitle();
                if (e.key === 'Escape') {
                  setTitle(list.title);
                  setIsEditing(false);
                }
              }}
              className="w-full text-sm font-black text-foreground bg-muted/50 px-3 py-1.5 rounded-xl border border-primary focus:outline-none transition-all"
              autoFocus
            />
          ) : (
            <h3
              onClick={() => setIsEditing(true)}
              className="text-sm font-black text-foreground px-3 py-1.5 cursor-text uppercase tracking-widest hover:text-primary transition-colors"
            >
              {list.title}
            </h3>
          )}
        </div>
        
        <div className="relative">
          <button 
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
          {showMenu && (
            <div className="absolute top-full right-0 mt-2 w-56 bg-popover/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-border/40 py-3 z-50 animate-fade-in">
              <div className="px-5 py-2 border-b border-border/40 mb-2">
                <p className="text-[10px] font-black text-primary uppercase tracking-widest">Phase Actions</p>
              </div>
              <button
                onClick={handleArchive}
                className="w-full text-left px-5 py-2.5 text-xs font-bold text-foreground hover:bg-primary/5 hover:text-primary transition-all flex items-center gap-3"
              >
                <div className="w-4 h-4 rounded bg-muted flex items-center justify-center text-[10px]">A</div>
                Archive Phase
              </button>
              <div className="border-t border-border/40 my-2" />
              <button
                onClick={handleDelete}
                className="w-full text-left px-5 py-2.5 text-xs font-bold text-red-500 hover:bg-red-500/10 transition-all flex items-center gap-3"
              >
                <Trash2 className="w-4 h-4" />
                Destroy Phase
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-1 space-y-4 py-4 scrollbar-hide min-h-[50px]">
        {list.cards.map((card) => (
          <Card key={card.id} card={card} />
        ))}
      </div>

      <div className="p-3">
        {showCardForm ? (
          <div className="bg-background rounded-2xl p-4 shadow-inner border border-border/40 animate-fade-in">
            <textarea
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              placeholder="Card description..."
              className="w-full p-3 text-xs font-bold bg-muted/30 border border-border/40 rounded-xl focus:ring-2 focus:ring-primary/20 text-foreground transition-all resize-none mb-3"
              rows={3}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  addCard();
                }
                if (e.key === 'Escape') {
                  setShowCardForm(false);
                  setNewCardTitle('');
                }
              }}
            />
            <div className="flex items-center gap-2">
              <button
                onClick={addCard}
                className="flex-1 bg-primary text-primary-foreground px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl hover:shadow-premium transition-all active:scale-95"
              >
                Add Card
              </button>
              <button
                onClick={() => {
                  setShowCardForm(false);
                  setNewCardTitle('');
                }}
                className="p-2 text-muted-foreground hover:bg-accent/50 rounded-xl transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowCardForm(true)}
            className="w-full flex items-center gap-3 px-5 py-3.5 text-xs font-black text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-2xl transition-all group"
          >
            <div className="w-6 h-6 bg-muted rounded-lg flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all">
              <Plus className="w-3.5 h-3.5" />
            </div>
            <span className="uppercase tracking-widest">New Mission</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default function List(props: ListProps) {
  return (
    <ListContent {...props} />
  );
}
