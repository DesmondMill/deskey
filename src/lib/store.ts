import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { useSession } from 'next-auth/react';

export interface User {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
}

export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface Member {
  id: string;
  name: string;
  avatar?: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  position: number;
}

export interface Checklist {
  id: string;
  title: string;
  items: ChecklistItem[];
}

export interface Comment {
  id: string;
  text: string;
  userId: string;
  user: Member;
  createdAt: string;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size?: number;
}

export interface Card {
  id: string;
  title: string;
  description?: string;
  position: number;
  dueDate?: string | null;
  listId: string;
  labels: Label[];
  members: Member[];
  checklists: Checklist[];
  comments: Comment[];
  attachments: Attachment[];
  createdAt: string;
  updatedAt: string;
}

export interface List {
  id: string;
  title: string;
  position: number;
  boardId: string;
  cards: Card[];
}

export interface BoardMember {
  id: string;
  boardId: string;
  userId: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER';
  isStarred: boolean;
  user: {
    id: string;
    email: string;
    name?: string;
    avatar?: string;
  };
}

export interface Board {
  id: string;
  title: string;
  description?: string;
  visibility: 'PRIVATE' | 'WORKSPACE' | 'PUBLIC';
  background?: string;
  workspaceId: string;
  lists: List[];
  members: BoardMember[];
  isStarred?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

interface AppState {
  // User state
  user: User | null;
  setUser: (user: User | null) => void;

  // Workspace state
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  setCurrentWorkspace: (workspace: Workspace | null) => void;
  setWorkspaces: (workspaces: Workspace[]) => void;
  updateWorkspace: (id: string, updates: Partial<Workspace>) => Promise<void>;
  deleteWorkspace: (id: string) => Promise<void>;

  // Board state
  boards: Board[];
  currentBoard: Board | null;
  isLoading: boolean;
  error: string | null;
  setCurrentBoard: (board: Board | null) => void;
  setBoards: (boards: Board[]) => void;
  fetchBoard: (boardId: string) => Promise<void>;
  updateBoard: (boardId: string, updates: Partial<Board>) => Promise<void>;
  toggleStarBoard: (boardId: string) => Promise<void>;
  deleteBoard: (boardId: string) => Promise<void>;

  // List state
  updateList: (listId: string, updates: Partial<List>) => Promise<void>;
  addList: (title: string, boardId: string) => Promise<void>;
  deleteList: (listId: string) => Promise<void>;
  archiveList: (listId: string) => Promise<void>;

  // Card state
  updateCard: (cardId: string, updates: Partial<Card>) => Promise<void>;
  addCard: (listId: string, title: string) => Promise<void>;
  deleteCard: (cardId: string) => Promise<void>;
  archiveCard: (cardId: string) => Promise<void>;
  moveCard: (cardId: string, fromListId: string, toListId: string, newPosition: number) => Promise<void>;
  
  // Card Detail state
  addComment: (cardId: string, text: string) => Promise<void>;
  logActivity: (cardId: string, action: string, details?: string) => Promise<void>;
  addChecklist: (cardId: string, title: string) => Promise<void>;
  updateChecklist: (checklistId: string, title: string) => Promise<void>;
  deleteChecklist: (checklistId: string) => Promise<void>;
  addChecklistItem: (checklistId: string, text: string) => Promise<void>;
  updateChecklistItem: (itemId: string, updates: Partial<ChecklistItem>) => Promise<void>;
  deleteChecklistItem: (itemId: string) => Promise<void>;
  toggleLabel: (cardId: string, labelId: string) => Promise<void>;
  toggleMember: (cardId: string, userId: string) => Promise<void>;

  // Modal state
  isCardModalOpen: boolean;
  currentCard: Card | null;
  openCardModal: (card: Card) => void;
  closeCardModal: () => void;

  // UI state
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>()(
  devtools(
    (set, get) => ({
      // User state
      user: null,
      setUser: (user) => set({ user }),

      // Workspace state
      workspaces: [],
      currentWorkspace: null,
      setCurrentWorkspace: (workspace) => set({ currentWorkspace: workspace }),
      setWorkspaces: (workspaces) => set({ workspaces }),
      updateWorkspace: async (id, updates) => {
        try {
          const res = await fetch('/api/workspaces', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, ...updates }),
          });
          const updated = await res.json();
          set((state) => ({
            workspaces: state.workspaces.map((w) => (w.id === id ? { ...w, ...updated } : w)),
            currentWorkspace: state.currentWorkspace?.id === id ? { ...state.currentWorkspace, ...updated } : state.currentWorkspace,
          }));
        } catch (error) {
          console.error('Failed to update workspace:', error);
        }
      },
      deleteWorkspace: async (id) => {
        try {
          await fetch(`/api/workspaces?id=${id}`, { method: 'DELETE' });
          set((state) => ({
            workspaces: state.workspaces.filter((w) => w.id !== id),
            currentWorkspace: state.currentWorkspace?.id === id ? null : state.currentWorkspace,
          }));
        } catch (error) {
          console.error('Failed to delete workspace:', error);
        }
      },

      // Board state
      boards: [],
      currentBoard: null,
      isLoading: false,
      error: null,
      setCurrentBoard: (board) => set({ currentBoard: board }),
      setBoards: (boards) => set({ boards }),
      fetchBoard: async (boardId) => {
        set({ isLoading: true, error: null });
        try {
          const res = await fetch(`/api/boards/${boardId}`);
          if (!res.ok) throw new Error('Failed to fetch board');
          const data = await res.json();
          set({ currentBoard: data, isLoading: false });
        } catch (err: any) {
          set({ error: err.message, isLoading: false });
        }
      },
      updateBoard: async (boardId, updates) => {
        try {
          const res = await fetch(`/api/boards/${boardId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates),
          });
          const updatedBoard = await res.json();
          set((state) => ({
            boards: state.boards.map((board) =>
              board.id === boardId ? { ...board, ...updatedBoard } : board
            ),
            currentBoard:
              state.currentBoard?.id === boardId
                ? { ...state.currentBoard, ...updatedBoard }
                : state.currentBoard,
          }));
        } catch (error) {
          console.error('Failed to update board:', error);
        }
      },
      toggleStarBoard: async (boardId) => {
        const board = get().boards.find(b => b.id === boardId) || get().currentBoard;
        if (!board) return;

        const newIsStarred = !board.isStarred;

        try {
          // Optimistic update
          set((state) => ({
            boards: state.boards.map((b) =>
              b.id === boardId ? { ...b, isStarred: newIsStarred } : b
            ),
            currentBoard:
              state.currentBoard?.id === boardId
                ? { ...state.currentBoard, isStarred: newIsStarred }
                : state.currentBoard,
          }));

          await fetch(`/api/boards/${boardId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isStarred: newIsStarred }),
          });
        } catch (error) {
          console.error('Failed to toggle star:', error);
          // Rollback
          set((state) => ({
            boards: state.boards.map((b) =>
              b.id === boardId ? { ...b, isStarred: !newIsStarred } : b
            ),
            currentBoard:
              state.currentBoard?.id === boardId
                ? { ...state.currentBoard, isStarred: !newIsStarred }
                : state.currentBoard,
          }));
        }
      },
      deleteBoard: async (boardId) => {
        try {
          await fetch(`/api/boards/${boardId}`, { method: 'DELETE' });
          set((state) => ({
            boards: state.boards.filter((b) => b.id !== boardId),
            currentBoard: state.currentBoard?.id === boardId ? null : state.currentBoard,
          }));
        } catch (error) {
          console.error('Failed to delete board:', error);
        }
      },

      // List state
      updateList: async (listId, updates) => {
        try {
          const boardId = get().currentBoard?.id;
          if (!boardId) return;
          const res = await fetch('/api/lists', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: listId, boardId, ...updates }),
          });
          const updatedList = await res.json();
          set((state) => ({
            currentBoard: state.currentBoard
              ? {
                  ...state.currentBoard,
                  lists: state.currentBoard.lists.map((list) =>
                    list.id === listId ? { ...list, ...updatedList } : list
                  ),
                }
              : null,
          }));
        } catch (error) {
          console.error('Failed to update list:', error);
        }
      },
      addList: async (title, boardId) => {
        try {
          const res = await fetch('/api/lists', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, boardId }),
          });
          const newList = await res.json();
          set((state) => ({
            currentBoard: state.currentBoard
              ? {
                  ...state.currentBoard,
                  lists: [...state.currentBoard.lists, newList],
                }
              : null,
          }));
        } catch (error) {
          console.error('Failed to add list:', error);
        }
      },
      deleteList: async (listId) => {
        try {
          const boardId = get().currentBoard?.id;
          if (!boardId) return;
          await fetch(`/api/lists?id=${listId}&boardId=${boardId}`, { method: 'DELETE' });
          set((state) => ({
            currentBoard: state.currentBoard
              ? {
                  ...state.currentBoard,
                  lists: state.currentBoard.lists.filter((list) => list.id !== listId),
                }
              : null,
          }));
        } catch (error) {
          console.error('Failed to delete list:', error);
        }
      },
      archiveList: async (listId) => {
        try {
          const boardId = get().currentBoard?.id;
          if (!boardId) return;
          await fetch('/api/lists', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: listId, boardId, isArchived: true }),
          });
          set((state) => ({
            currentBoard: state.currentBoard
              ? {
                  ...state.currentBoard,
                  lists: state.currentBoard.lists.filter((list) => list.id !== listId),
                }
              : null,
          }));
        } catch (error) {
          console.error('Failed to archive list:', error);
        }
      },

      // Card state
      updateCard: async (cardId, updates) => {
        try {
          const boardId = get().currentBoard?.id;
          const listId = get().currentBoard?.lists.find(l => l.cards.some(c => c.id === cardId))?.id;
          if (!boardId || !listId) return;

          const res = await fetch('/api/cards', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: cardId, boardId, listId, ...updates }),
          });
          const updatedCard = await res.json();
          set((state) => ({
            currentBoard: state.currentBoard
              ? {
                  ...state.currentBoard,
                  lists: state.currentBoard.lists.map((list) => ({
                    ...list,
                    cards: list.cards.map((card) =>
                      card.id === cardId ? { ...card, ...updatedCard } : card
                    ),
                  })),
                }
              : null,
            currentCard:
              state.currentCard?.id === cardId
                ? { ...state.currentCard, ...updatedCard }
                : state.currentCard,
          }));

          // Log activities for specific changes
          if (updates.title) await get().logActivity(cardId, 'RENAMED_CARD', updates.title);
          if (updates.description) await get().logActivity(cardId, 'UPDATED_DESCRIPTION');
          if (updates.dueDate) await get().logActivity(cardId, 'SET_DUE_DATE', updates.dueDate);
        } catch (error) {
          console.error('Failed to update card:', error);
        }
      },
      addCard: async (listId, title) => {
        try {
          const boardId = get().currentBoard?.id;
          if (!boardId) return;
          const res = await fetch('/api/cards', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, listId, boardId }),
          });
          const newCard = await res.json();
          set((state) => ({
            currentBoard: state.currentBoard
              ? {
                  ...state.currentBoard,
                  lists: state.currentBoard.lists.map((list) =>
                    list.id === listId
                      ? { ...list, cards: [...list.cards, newCard] }
                      : list
                  ),
                }
              : null,
          }));
        } catch (error) {
          console.error('Failed to add card:', error);
        }
      },
      deleteCard: async (cardId) => {
        try {
          const boardId = get().currentBoard?.id;
          const listId = get().currentBoard?.lists.find(l => l.cards.some(c => c.id === cardId))?.id;
          if (!boardId || !listId) return;

          await fetch(`/api/cards?id=${cardId}&boardId=${boardId}&listId=${listId}`, { method: 'DELETE' });
          set((state) => ({
            currentBoard: state.currentBoard
              ? {
                  ...state.currentBoard,
                  lists: state.currentBoard.lists.map((list) => ({
                    ...list,
                    cards: list.cards.filter((card) => card.id !== cardId),
                  })),
                }
              : null,
          }));
        } catch (error) {
          console.error('Failed to delete card:', error);
        }
      },
      archiveCard: async (cardId) => {
        try {
          const boardId = get().currentBoard?.id;
          const listId = get().currentBoard?.lists.find(l => l.cards.some(c => c.id === cardId))?.id;
          if (!boardId || !listId) return;

          await fetch('/api/cards', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: cardId, boardId, listId, isArchived: true }),
          });
          set((state) => ({
            currentBoard: state.currentBoard
              ? {
                  ...state.currentBoard,
                  lists: state.currentBoard.lists.map((list) => ({
                    ...list,
                    cards: list.cards.filter((card) => card.id !== cardId),
                  })),
                }
              : null,
          }));
        } catch (error) {
          console.error('Failed to archive card:', error);
        }
      },
      moveCard: async (cardId, fromListId, toListId, newPosition) => {
        try {
          const boardId = get().currentBoard?.id;
          if (!boardId) return;

          await fetch('/api/cards', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: cardId, boardId, listId: toListId, position: newPosition }),
          });

          set((state) => {
            if (!state.currentBoard) return state;

            const newLists = JSON.parse(JSON.stringify(state.currentBoard.lists));
            const fromList = newLists.find((l: any) => l.id === fromListId);
            const toList = newLists.find((l: any) => l.id === toListId);

            if (!fromList || !toList) return state;

            const cardIndex = fromList.cards.findIndex((c: any) => c.id === cardId);
            if (cardIndex === -1) return state;

            const [card] = fromList.cards.splice(cardIndex, 1);
            card.position = newPosition;
            toList.cards.splice(newPosition, 0, card);

            // Update positions
            fromList.cards.forEach((c: any, i: number) => (c.position = i));
            toList.cards.forEach((c: any, i: number) => (c.position = i));

            return {
              currentBoard: {
                ...state.currentBoard,
                lists: newLists,
              },
            };
          });

          // Log activity for moving card
          const state = get();
          const list = state.currentBoard?.lists.find(l => l.id === toListId);
          if (list) {
            await state.logActivity(cardId, 'MOVED_CARD', `To list: ${list.title}`);
          }
        } catch (error) {
          console.error('Failed to move card:', error);
        }
      },

      // Card Detail state
      addComment: async (cardId, text) => {
        try {
          const boardId = get().currentBoard?.id;
          const listId = get().currentBoard?.lists.find(l => l.cards.some(c => c.id === cardId))?.id;
          if (!boardId || !listId) return;

          const res = await fetch('/api/comments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cardId, boardId, listId, content: text }),
          });
          const comment = await res.json();
          set((state) => {
            if (!state.currentCard || state.currentCard.id !== cardId) return state;
            return {
              currentCard: {
                ...state.currentCard,
                comments: [comment, ...state.currentCard.comments],
              },
            };
          });
          // Also log activity for the comment
          await get().logActivity(cardId, 'COMMENTED', text);
        } catch (error) {
          console.error('Failed to add comment:', error);
        }
      },
      logActivity: async (cardId, action, details) => {
        try {
          const boardId = get().currentBoard?.id;
          const listId = get().currentBoard?.lists.find(l => l.cards.some(c => c.id === cardId))?.id;
          if (!boardId || !listId) return;

          await fetch('/api/activities', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cardId, boardId, listId, action, details }),
          });
        } catch (error) {
          console.error('Failed to log activity:', error);
        }
      },
      addChecklist: async (cardId, title) => {
        try {
          const boardId = get().currentBoard?.id;
          const listId = get().currentBoard?.lists.find(l => l.cards.some(c => c.id === cardId))?.id;
          if (!boardId || !listId) return;

          const res = await fetch('/api/checklists', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cardId, boardId, listId, title }),
          });
          const checklist = await res.json();
          set((state) => {
            if (!state.currentCard || state.currentCard.id !== cardId) return state;
            return {
              currentCard: {
                ...state.currentCard,
                checklists: [...state.currentCard.checklists, checklist],
              },
            };
          });
          await get().logActivity(cardId, 'ADDED_CHECKLIST', title);
        } catch (error) {
          console.error('Failed to add checklist:', error);
        }
      },
      updateChecklist: async (checklistId, title) => {
        try {
          const cardId = get().currentCard?.id;
          const boardId = get().currentBoard?.id;
          const listId = get().currentBoard?.lists.find(l => l.cards.some(c => c.id === cardId))?.id;
          if (!boardId || !listId || !cardId) return;

          const res = await fetch('/api/checklists', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: checklistId, boardId, listId, cardId, title }),
          });
          const updated = await res.json();
          set((state) => {
            if (!state.currentCard) return state;
            return {
              currentCard: {
                ...state.currentCard,
                checklists: state.currentCard.checklists.map((cl) =>
                  cl.id === checklistId ? { ...cl, ...updated } : cl
                ),
              },
            };
          });
        } catch (error) {
          console.error('Failed to update checklist:', error);
        }
      },
      deleteChecklist: async (checklistId) => {
        try {
          const cardId = get().currentCard?.id;
          const boardId = get().currentBoard?.id;
          const listId = get().currentBoard?.lists.find(l => l.cards.some(c => c.id === cardId))?.id;
          if (!boardId || !listId || !cardId) return;

          await fetch(`/api/checklists?id=${checklistId}&boardId=${boardId}&listId=${listId}&cardId=${cardId}`, { method: 'DELETE' });
          set((state) => {
            if (!state.currentCard) return state;
            return {
              currentCard: {
                ...state.currentCard,
                checklists: state.currentCard.checklists.filter((cl) => cl.id !== checklistId),
              },
            };
          });
        } catch (error) {
          console.error('Failed to delete checklist:', error);
        }
      },
      addChecklistItem: async (checklistId, text) => {
        try {
          const cardId = get().currentCard?.id;
          const boardId = get().currentBoard?.id;
          const listId = get().currentBoard?.lists.find(l => l.cards.some(c => c.id === cardId))?.id;
          if (!boardId || !listId || !cardId) return;

          const res = await fetch('/api/checklist-items', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ checklistId, boardId, listId, cardId, text }),
          });
          const item = await res.json();
          set((state) => {
            if (!state.currentCard) return state;
            return {
              currentCard: {
                ...state.currentCard,
                checklists: state.currentCard.checklists.map((cl) =>
                  cl.id === checklistId ? { ...cl, items: [...cl.items, item] } : cl
                ),
              },
            };
          });
        } catch (error) {
          console.error('Failed to add checklist item:', error);
        }
      },
      updateChecklistItem: async (itemId, updates) => {
        try {
          const cardId = get().currentCard?.id;
          const boardId = get().currentBoard?.id;
          const listId = get().currentBoard?.lists.find(l => l.cards.some(c => c.id === cardId))?.id;
          const checklistId = get().currentCard?.checklists.find(cl => cl.items.some(i => i.id === itemId))?.id;
          if (!boardId || !listId || !cardId || !checklistId) return;

          const res = await fetch('/api/checklist-items', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: itemId, boardId, listId, cardId, checklistId, ...updates }),
          });
          const updated = await res.json();
          set((state) => {
            if (!state.currentCard) return state;
            return {
              currentCard: {
                ...state.currentCard,
                checklists: state.currentCard.checklists.map((cl) => ({
                  ...cl,
                  items: cl.items.map((item) =>
                    item.id === itemId ? { ...item, ...updated } : item
                  ),
                })),
              },
            };
          });
        } catch (error) {
          console.error('Failed to update checklist item:', error);
        }
      },
      deleteChecklistItem: async (itemId) => {
        try {
          const cardId = get().currentCard?.id;
          const boardId = get().currentBoard?.id;
          const listId = get().currentBoard?.lists.find(l => l.cards.some(c => c.id === cardId))?.id;
          const checklistId = get().currentCard?.checklists.find(cl => cl.items.some(i => i.id === itemId))?.id;
          if (!boardId || !listId || !cardId || !checklistId) return;

          await fetch(`/api/checklist-items?id=${itemId}&boardId=${boardId}&listId=${listId}&cardId=${cardId}&checklistId=${checklistId}`, { method: 'DELETE' });
          set((state) => {
            if (!state.currentCard) return state;
            return {
              currentCard: {
                ...state.currentCard,
                checklists: state.currentCard.checklists.map((cl) => ({
                  ...cl,
                  items: cl.items.filter((item) => item.id !== itemId),
                })),
              },
            };
          });
        } catch (error) {
          console.error('Failed to delete checklist item:', error);
        }
      },
      toggleLabel: async (cardId, labelId) => {
        try {
          const boardId = get().currentBoard?.id;
          const listId = get().currentBoard?.lists.find(l => l.cards.some(c => c.id === cardId))?.id;
          if (!boardId || !listId) return;

          const res = await fetch('/api/labels', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cardId, labelId, boardId, listId }),
          });
          const { added } = await res.json();
          // Refresh the card to get updated labels
          const cardRes = await fetch(`/api/cards/${cardId}?boardId=${boardId}&listId=${listId}`);
          const updatedCard = await cardRes.json();
          set((state) => ({
            currentCard: state.currentCard?.id === cardId ? updatedCard : state.currentCard,
          }));

          const label = updatedCard.labels.find((l: any) => l.id === labelId);
          if (label) {
            await get().logActivity(cardId, added ? 'ADDED_LABEL' : 'REMOVED_LABEL', label.name);
          }
        } catch (error) {
          console.error('Failed to toggle label:', error);
        }
      },
      toggleMember: async (cardId, userId) => {
        try {
          const boardId = get().currentBoard?.id;
          const listId = get().currentBoard?.lists.find(l => l.cards.some(c => c.id === cardId))?.id;
          if (!boardId || !listId) return;

          const res = await fetch(`/api/cards/${cardId}/members`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, boardId, listId }),
          });
          const { action } = await res.json();
          // Refresh the card to get updated members
          const cardRes = await fetch(`/api/cards/${cardId}?boardId=${boardId}&listId=${listId}`);
          const updatedCard = await cardRes.json();
          set((state) => ({
            currentCard: state.currentCard?.id === cardId ? updatedCard : state.currentCard,
          }));

          const member = updatedCard.members.find((m: any) => m.id === userId);
          if (member) {
            await get().logActivity(cardId, action === 'added' ? 'ADDED_MEMBER' : 'REMOVED_MEMBER', member.name);
          }
        } catch (error) {
          console.error('Failed to toggle member:', error);
        }
      },

      // Modal state
      isCardModalOpen: false,
      currentCard: null,
      openCardModal: (card) => set({ isCardModalOpen: true, currentCard: card }),
      closeCardModal: () => set({ isCardModalOpen: false, currentCard: null }),

      // UI state
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
    }),
    {
      name: 'trello-clone-store',
    }
  )
);
