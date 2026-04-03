'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { Plus, Search, Bell, User, LogOut, Layout as LayoutIcon, Settings, Users, Star, Columns as Trello, MoreVertical, Menu, X as CloseIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import WorkspaceSettings from './WorkspaceSettings';
import CreateWorkspaceModal from './CreateWorkspaceModal';
import { ThemeToggle } from './ThemeToggle';
import NotificationsPanel from './NotificationsPanel';
import { Workspace } from '@/lib/store';

interface LayoutProps {
  children: ReactNode;
}

type SidebarBoard = {
  id: string;
  title: string;
  isStarred: boolean;
  background?: string | null;
};

export default function Layout({ children }: LayoutProps) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [boards, setBoards] = useState<SidebarBoard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingWorkspace, setEditingWorkspace] = useState<Workspace | null>(null);
  const [showCreateWorkspace, setShowCreateWorkspace] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (session) {
      async function fetchData() {
        try {
          const [workspacesRes, boardsRes] = await Promise.all([
            fetch('/api/workspaces'),
            fetch('/api/boards')
          ]);
          const [workspacesData, boardsData] = await Promise.all([
            workspacesRes.json(),
            boardsRes.json()
          ]);
          setWorkspaces(Array.isArray(workspacesData) ? workspacesData : []);
          setBoards(Array.isArray(boardsData) ? boardsData : []);
        } catch (error) {
          console.error('Failed to fetch sidebar data:', error);
        } finally {
          setIsLoading(false);
        }
      }
      fetchData();
    }
  }, [session]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 max-w-sm w-full text-center">
          <div className="bg-blue-600 w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-6">
            <Trello className="text-white w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Please sign in</h2>
          <p className="text-gray-600 mb-8">You need to be logged in to access your boards and workspaces.</p>
          <Link
            href="/auth/signin"
            className="block w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-all duration-500">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 z-50 glass border-b border-border/40 px-6 flex items-center">
        <div className="flex items-center justify-between w-full max-w-[1600px] mx-auto">
          <div className="flex items-center space-x-2 sm:space-x-8">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2.5 -ml-2 lg:hidden text-muted-foreground hover:bg-accent/50 rounded-xl transition-all"
            >
              {isMobileMenuOpen ? <CloseIcon className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="bg-gradient-premium p-1.5 rounded-xl shadow-premium group-hover:scale-110 transition-transform duration-300">
                <Trello className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-black tracking-tight text-foreground">Deskey</span>
            </Link>
            <nav className="hidden md:flex items-center space-x-1 bg-muted/30 p-1 rounded-xl border border-border/40">
              {['Workspaces', 'Recent', 'Starred', 'Templates'].map((item) => (
                <button 
                  key={item}
                  className="px-4 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-background rounded-lg transition-all"
                >
                  {item}
                </button>
              ))}
            </nav>
            <button className="hidden sm:flex bg-primary text-primary-foreground px-4 py-1.5 text-xs font-black rounded-lg hover:shadow-premium transition-all active:scale-95 items-center gap-2">
              <Plus className="w-3.5 h-3.5" />
              Create
            </button>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Search everything..." 
                className="pl-10 pr-4 py-2 bg-muted/50 border border-border/40 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 w-48 lg:w-64 transition-all"
              />
            </div>
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-2.5 rounded-xl transition-all ${showNotifications ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent/50'}`}
              >
                <Bell className="w-5 h-5" />
              </button>
              {showNotifications && (
                <NotificationsPanel onClose={() => setShowNotifications(false)} />
              )}
            </div>
            <div className="h-6 w-px bg-border/40 mx-1" />
            <ThemeToggle />
            <div className="relative group">
              <button className="flex items-center p-0.5 hover:ring-2 ring-primary/20 rounded-full transition-all">
                <div className="w-9 h-9 bg-gradient-premium rounded-full flex items-center justify-center text-white font-black text-xs shadow-premium">
                  {session.user?.name?.charAt(0).toUpperCase()}
                </div>
              </button>
              <div className="absolute right-0 mt-3 w-64 bg-popover/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-border/40 py-3 z-50 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                <div className="px-5 py-4 border-b border-border/40 mb-2">
                  <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-3">Account</p>
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-premium rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-premium">
                      {session.user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-sm font-black text-foreground truncate">{session.user?.name}</p>
                      <p className="text-[10px] font-medium text-muted-foreground truncate">{session.user?.email}</p>
                    </div>
                  </div>
                </div>
                <div className="px-2 space-y-1">
                  <Link 
                    href="/profile"
                    className="w-full text-left px-4 py-2.5 text-xs font-bold text-foreground hover:bg-primary/5 hover:text-primary rounded-xl flex items-center space-x-3 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    <span>Profile Settings</span>
                  </Link>
                  <button className="w-full text-left px-4 py-2.5 text-xs font-bold text-foreground hover:bg-primary/5 hover:text-primary rounded-xl flex items-center space-x-3 transition-colors">
                    <Settings className="w-4 h-4" />
                    <span>App Preferences</span>
                  </button>
                </div>
                <div className="border-t border-border/40 mt-2 pt-2 px-2">
                  <button
                    onClick={() => signOut()}
                    className="w-full text-left px-4 py-2.5 text-xs font-bold text-red-500 hover:bg-red-500/10 rounded-xl flex items-center space-x-3 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign out</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex flex-1 pt-16 overflow-hidden relative">
        {/* Sidebar Overlay (Mobile) */}
        {isMobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside className={`fixed inset-y-0 left-0 w-72 border-r border-border/40 flex flex-col bg-background/50 backdrop-blur-xl z-50 lg:static lg:z-0 lg:flex transform transition-all duration-500 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <div className="p-6 space-y-10 overflow-y-auto h-full scrollbar-hide">
            <div className="space-y-2">
              <Link 
                href="/" 
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-2xl text-sm font-black transition-all group ${pathname === '/' ? 'bg-primary text-primary-foreground shadow-premium' : 'text-muted-foreground hover:bg-primary/5 hover:text-primary'}`}
              >
                 <LayoutIcon className="w-4 h-4" />
                <span>Overview</span>
              </Link>
              <Link 
                href="/templates" 
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-2xl text-sm font-black transition-all group ${pathname === '/templates' ? 'bg-primary text-primary-foreground shadow-premium' : 'text-muted-foreground hover:bg-primary/5 hover:text-primary'}`}
              >
                 <Trello className="w-4 h-4" />
                <span>Templates</span>
              </Link>
              
              {boards.some(b => b.isStarred) && (
                <div className="pt-6 animate-fade-in">
                  <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] px-4 mb-4">
                    Favorites
                  </h3>
                  <div className="space-y-1">
                    {boards.filter(b => b.isStarred).map(board => (
                      <Link 
                        key={board.id}
                        href={`/boards/${board.id}`}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center space-x-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${pathname === `/boards/${board.id}` ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent/50'}`}
                      >
                        <Star className="w-3.5 h-3.5 text-yellow-500 fill-current" />
                        <span className="truncate">{board.title}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between px-4 mb-4">
                <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                  Workspaces
                </h3>
                <button 
                  onClick={() => setShowCreateWorkspace(true)}
                  className="p-1.5 hover:bg-primary/10 hover:text-primary rounded-lg transition-all text-muted-foreground"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1.5">
                {!isLoading && workspaces.map((workspace) => (
                  <div key={workspace.id} className="relative group px-1">
                    <button 
                      className="w-full text-left px-3 py-2.5 text-xs font-bold text-muted-foreground hover:bg-accent/50 hover:text-foreground rounded-xl transition-all flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-3 truncate">
                        <div className="w-7 h-7 bg-gradient-premium rounded-lg flex items-center justify-center text-white text-[10px] font-black flex-shrink-0 shadow-sm">
                          {workspace.name[0]}
                        </div>
                        <span className="truncate">{workspace.name}</span>
                      </div>
                      <MoreVertical className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="pb-10">
              <div className="flex items-center justify-between px-4 mb-4">
                <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                  Recent Boards
                </h3>
              </div>
              <div className="space-y-1.5">
                {!isLoading && boards.map((board) => (
                  <Link 
                    key={board.id}
                    href={`/boards/${board.id}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all truncate ${pathname === `/boards/${board.id}` ? 'bg-primary/10 text-primary border-l-4 border-primary rounded-l-none' : 'text-muted-foreground hover:bg-accent/50'}`}
                  >
                    <div 
                      className="w-4 h-2.5 rounded-full flex-shrink-0" 
                      style={{ backgroundColor: board.background || '#6366f1' }}
                    />
                    <span className="truncate">{board.title}</span>
                  </Link>
                ))}
                <button className="w-full mt-4 flex items-center space-x-3 px-4 py-3 rounded-2xl text-xs font-black text-primary bg-primary/5 hover:bg-primary/10 transition-all">
                  <Plus className="w-4 h-4" />
                  <span>Create New Board</span>
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-background/30 transition-all duration-500">
          <div className="max-w-[1600px] mx-auto">
            {children}
          </div>
        </main>
      </div>

      {editingWorkspace && (
        <WorkspaceSettings 
          workspace={editingWorkspace} 
          onClose={() => setEditingWorkspace(null)} 
        />
      )}
      
      {showCreateWorkspace && (
        <CreateWorkspaceModal 
          onClose={() => setShowCreateWorkspace(false)} 
        />
      )}
    </div>
  );
}
