'use client';

import { useState } from 'react';
import { Star, MoreHorizontal, Filter, Plus, X, Trash2, UserPlus } from 'lucide-react';
import { DndContext, DragEndEvent, DragOverEvent, DragStartEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import List from './List';
import { useAppStore, Board as BoardType, List as ListType } from '@/lib/store';
import BackgroundPicker from './BackgroundPicker';
import { useToast } from './ToastProvider';
import { useRouter } from 'next/navigation';
import InviteMemberModal from './InviteMemberModal';

interface BoardProps {
  board: BoardType;
}

export default function Board({ board }: BoardProps) {
  const { addList, updateBoard, moveCard, deleteBoard, toggleStarBoard } = useAppStore();
  const { addToast } = useToast();
  const router = useRouter();
  const [showListForm, setShowListForm] = useState(false);
  // ... rest of component
  const [showSettings, setShowSettings] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  const handleToggleStar = async () => {
    await toggleStarBoard(board.id);
    addToast(board.isStarred ? 'Board unstarred' : 'Board starred', 'success');
  };

  const handleDeleteBoard = async () => {
    if (window.confirm('Are you sure you want to delete this board? This action cannot be undone.')) {
      await deleteBoard(board.id);
      addToast('Board deleted', 'success');
      router.push('/');
    }
  };
  const [newListTitle, setNewListTitle] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(board.title);
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [editDesc, setEditDesc] = useState(board.description || '');
  const [showBackgroundPicker, setShowBackgroundPicker] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  
  // Filter state
  const [showFilter, setShowFilter] = useState(false);
  const [filterSearch, setFilterSearch] = useState('');
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    // Find the lists involved
    const activeList = board.lists.find(l => l.cards.some(c => c.id === activeId));
    const overList = board.lists.find(l => l.id === overId || l.cards.some(c => c.id === overId));

    if (!activeList || !overList) return;

    const overCardIndex = overList.cards.findIndex(c => c.id === overId);
    const newPosition = overCardIndex === -1 ? overList.cards.length : overCardIndex;

    moveCard(activeId, activeList.id, overList.id, newPosition);
  };

  const createList = async () => {
    if (newListTitle.trim()) {
      await addList(newListTitle.trim(), board.id);
      addToast('List created', 'success');
      setNewListTitle('');
      setShowListForm(false);
    }
  };

  const saveTitle = async () => {
    if (editTitle.trim() && editTitle !== board.title) {
      await updateBoard(board.id, { title: editTitle.trim() });
      addToast('Board updated', 'success');
    }
    setIsEditingTitle(false);
  };

  const saveDesc = async () => {
    if (editDesc !== board.description) {
      await updateBoard(board.id, { description: editDesc.trim() || undefined });
      addToast('Description updated', 'success');
    }
    setIsEditingDesc(false);
  };

  // Filtering logic
  const filteredLists = board.lists.map(list => ({
    ...list,
    cards: list.cards.filter(card => {
      // Filter by search text
      if (filterSearch && !card.title.toLowerCase().includes(filterSearch.toLowerCase())) {
        return false;
      }
      
      // Filter by labels (OR logic)
      if (selectedLabels.length > 0) {
        const cardLabelIds = card.labels.map(l => l.id);
        if (!selectedLabels.some(id => cardLabelIds.includes(id))) {
          return false;
        }
      }
      
      // Filter by members (OR logic)
      if (selectedMembers.length > 0) {
        const cardMemberIds = card.members.map(m => m.id);
        if (!selectedMembers.some(id => cardMemberIds.includes(id))) {
          return false;
        }
      }
      
      return true;
    })
  }));

  const allLabels = Array.from(new Map(board.lists.flatMap(l => l.cards.flatMap(c => c.labels)).map(l => [l.id, l])).values());
  const allMembers = Array.from(new Map(board.members.map(m => [m.user.id, m.user])).values());

  return (
    <div className="h-full flex flex-col bg-background/50">
      {/* Board Header */}
      <div className="glass border-b border-border/40 px-8 py-5 sticky top-0 z-30">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="flex flex-col">
              {isEditingTitle ? (
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onBlur={saveTitle}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveTitle();
                    if (e.key === 'Escape') {
                      setEditTitle(board.title);
                      setIsEditingTitle(false);
                    }
                  }}
                  className="text-2xl font-black text-foreground bg-transparent border-none focus:outline-none border-b-2 border-primary animate-fade-in"
                  autoFocus
                />
              ) : (
                <h2
                  className="text-2xl font-black tracking-tight text-foreground cursor-pointer hover:text-primary transition-colors flex items-center gap-3 group"
                  onClick={() => setIsEditingTitle(true)}
                >
                  {board.title}
                  <Star 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleStar();
                    }}
                    className={`w-5 h-5 transition-all ${board.isStarred ? 'text-yellow-500 fill-current scale-110' : 'text-muted-foreground/40 group-hover:text-yellow-500/40'}`} 
                  />
                </h2>
              )}
              <div className="flex items-center gap-3 mt-1">
                {isEditingDesc ? (
                  <input
                    type="text"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    onBlur={saveDesc}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveDesc();
                      if (e.key === 'Escape') {
                        setEditDesc(board.description || '');
                        setIsEditingDesc(false);
                      }
                    }}
                    className="text-xs font-bold text-muted-foreground bg-transparent border-none focus:outline-none border-b border-border/40"
                    placeholder="Add mission statement..."
                    autoFocus
                  />
                ) : (
                  <p
                    className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 cursor-pointer hover:text-muted-foreground transition-colors"
                    onClick={() => setIsEditingDesc(true)}
                  >
                    {board.description || 'Add mission statement'}
                  </p>
                )}
              </div>
            </div>

            <div className="h-10 w-px bg-border/40 mx-2" />
            
            <div className="flex -space-x-2">
              {board.members?.slice(0, 4).map((member: any) => (
                <div 
                  key={member.id} 
                  className="w-9 h-9 rounded-xl bg-gradient-premium border-4 border-background flex items-center justify-center text-white font-black text-xs shadow-sm hover:z-10 hover:scale-110 transition-all cursor-pointer"
                  title={member.user.name || member.user.email}
                >
                  {member.user.name?.charAt(0).toUpperCase() || member.user.email.charAt(0).toUpperCase()}
                </div>
              ))}
              <button 
                onClick={() => setShowInviteModal(true)}
                className="w-9 h-9 rounded-xl bg-muted border-4 border-background flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all shadow-sm"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="relative">
              <button 
                onClick={() => setShowFilter(!showFilter)}
                className={`h-10 px-4 rounded-xl text-xs font-black flex items-center gap-2.5 transition-all border ${showFilter ? 'bg-primary/10 border-primary/20 text-primary shadow-sm' : 'bg-background border-border/40 text-muted-foreground hover:bg-accent/50'}`}
              >
                <Filter className="w-4 h-4" />
                <span>Filter</span>
                {(selectedLabels.length > 0 || selectedMembers.length > 0 || filterSearch) && (
                  <span className="w-5 h-5 bg-primary text-primary-foreground text-[10px] rounded-lg flex items-center justify-center shadow-premium">
                    {selectedLabels.length + selectedMembers.length + (filterSearch ? 1 : 0)}
                  </span>
                )}
              </button>
              
              {showFilter && (
                <div className="absolute right-0 top-full mt-3 w-80 bg-popover/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-border/40 py-6 z-50 animate-fade-in">
                  <div className="px-6 flex items-center justify-between mb-6">
                    <h3 className="text-sm font-black text-foreground uppercase tracking-widest">Filter Cards</h3>
                    <button onClick={() => setShowFilter(false)} className="p-1 hover:bg-accent rounded-lg transition-colors"><X className="w-4 h-4 text-muted-foreground" /></button>
                  </div>
                  
                  <div className="px-6 space-y-6">
                    <div>
                      <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-3">Search Title</p>
                      <input 
                        type="text" 
                        value={filterSearch}
                        onChange={(e) => setFilterSearch(e.target.value)}
                        placeholder="Keyword search..."
                        className="w-full px-4 py-2.5 text-xs font-bold bg-muted/50 border border-border/40 rounded-xl focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                    </div>
                    
                    <div>
                      <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-3">By Labels</p>
                      <div className="flex flex-wrap gap-2">
                        {allLabels.map(label => (
                          <button
                            key={label.id}
                            onClick={() => {
                              setSelectedLabels(prev => 
                                prev.includes(label.id) ? prev.filter(id => id !== label.id) : [...prev, label.id]
                              );
                            }}
                            className={`px-3 py-1.5 text-[10px] font-black rounded-lg transition-all border ${selectedLabels.includes(label.id) ? 'ring-2 ring-primary ring-offset-2 dark:ring-offset-card shadow-premium' : 'opacity-60 hover:opacity-100 border-transparent'}`}
                            style={{ backgroundColor: label.color, color: 'white' }}
                          >
                            {label.name}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => {
                        setFilterSearch('');
                        setSelectedLabels([]);
                        setSelectedMembers([]);
                      }}
                      className="w-full py-3 text-[10px] font-black text-primary hover:bg-primary/5 rounded-xl transition-all uppercase tracking-widest"
                    >
                      Clear Active Filters
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <div className="h-8 w-px bg-border/40 mx-1" />

            <div className="relative">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="h-10 w-10 flex items-center justify-center text-muted-foreground hover:bg-accent/50 rounded-xl transition-all border border-border/40 bg-background"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>
              {showSettings && (
                <div className="absolute right-0 top-full mt-3 w-64 bg-popover/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-border/40 py-2 z-50 animate-fade-in">
                  <div className="px-4 py-2 border-b border-border/40 mb-2">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Board Settings</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowBackgroundPicker(true);
                      setShowSettings(false);
                    }}
                    className="w-full text-left px-4 py-3 text-xs font-bold text-foreground hover:bg-primary/5 hover:text-primary flex items-center space-x-3 transition-colors"
                  >
                    <div className="w-5 h-5 rounded-lg bg-gradient-premium shadow-sm" />
                    <span>Visual Aesthetics</span>
                  </button>
                  <div className="border-t border-border/40 my-2" />
                  <button
                    onClick={handleDeleteBoard}
                    className="w-full text-left px-4 py-3 text-xs font-bold text-red-500 hover:bg-red-500/10 flex items-center space-x-3 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Destroy Board</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Lists Container */}
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex-1 p-8 overflow-x-auto scrollbar-hide">
          <div className="flex space-x-8 h-full items-start max-w-fit">
            {filteredLists.map((list) => (
              <List key={list.id} list={list} />
            ))}
            
            {/* Add List Button/Form */}
            {showListForm ? (
              <div className="w-80 glass rounded-[2rem] p-5 shadow-2xl border border-border/40 animate-fade-in">
                <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-4">New Workflow Phase</p>
                <input
                  type="text"
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') createList();
                    if (e.key === 'Escape') {
                      setShowListForm(false);
                      setNewListTitle('');
                    }
                  }}
                  placeholder="Phase name..."
                  className="w-full px-4 py-3 text-sm font-bold bg-muted/50 border border-border/40 rounded-xl focus:ring-2 focus:ring-primary/20 text-foreground transition-all mb-4"
                  autoFocus
                />
                <div className="flex items-center gap-3">
                  <button
                    onClick={createList}
                    className="flex-1 bg-primary text-primary-foreground px-4 py-2.5 text-xs font-black rounded-xl hover:shadow-premium transition-all active:scale-95"
                  >
                    Establish Phase
                  </button>
                  <button
                    onClick={() => {
                      setShowListForm(false);
                      setNewListTitle('');
                    }}
                    className="p-2.5 text-muted-foreground hover:bg-accent/50 rounded-xl transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowListForm(true)}
                className="w-80 h-[72px] bg-muted/30 hover:bg-muted/50 border-2 border-dashed border-border/40 rounded-[2rem] flex items-center justify-center gap-3 transition-all group shrink-0"
              >
                <div className="w-8 h-8 bg-background rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                  <Plus className="w-4 h-4 text-primary" />
                </div>
                <span className="text-sm font-black text-muted-foreground uppercase tracking-widest">New Phase</span>
              </button>
            )}
          </div>
        </div>
      </DndContext>

      {showInviteModal && (
        <InviteMemberModal
          boardId={board.id}
          members={board.members}
          onClose={() => setShowInviteModal(false)}
        />
      )}
      
      {showBackgroundPicker && (
        <BackgroundPicker
          boardId={board.id}
          currentBackground={board.background || ''}
          onClose={() => setShowBackgroundPicker(false)}
        />
      )}
    </div>
  );
}
