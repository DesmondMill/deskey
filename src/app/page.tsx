'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { 
  Layout as LayoutIcon, 
  Users, 
  Calendar, 
  CheckSquare, 
  ArrowRight, 
  Plus, 
  Columns as Trello, 
  Search, 
  Clock, 
  Star 
} from 'lucide-react';
import Layout from '@/components/Layout';

function LandingPage() {
  return (
    <div className="min-h-screen bg-background selection:bg-primary/10">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-premium p-2 rounded-xl shadow-premium">
              <Trello className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-black tracking-tight text-foreground">Deskey</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/auth/signin" className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
              Log in
            </Link>
            <Link href="/auth/register" className="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-bold hover:shadow-premium-hover transition-all active:scale-95">
              Get Deskey Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-6 pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[120px] animate-pulse" />
        </div>

        <div className="max-w-7xl mx-auto text-center space-y-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-primary text-xs font-bold uppercase tracking-wider animate-fade-in">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Next-Gen Productivity
          </div>
          
          <h1 className="text-6xl lg:text-8xl font-black text-foreground leading-[1.1] tracking-tighter animate-fade-in [animation-delay:100ms]">
            Organize <span className="text-gradient">Everything</span>.<br />
            Achieve Anything.
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-fade-in [animation-delay:200ms]">
            Deskey is the ultimate collaborative workspace where teams align, tasks evolve, and goals become reality. Beautifully simple, incredibly powerful.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in [animation-delay:300ms]">
            <Link href="/auth/register" className="bg-primary text-primary-foreground px-10 py-5 rounded-2xl text-lg font-bold hover:shadow-premium-hover transition-all active:scale-95 flex items-center gap-2 group">
              Start Building Now
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <p className="text-sm text-muted-foreground">No credit card required.</p>
          </div>

          <div className="mt-20 relative max-w-5xl mx-auto animate-fade-in [animation-delay:400ms]">
            <div className="glass rounded-3xl p-4 shadow-2xl border border-border/40 transform -rotate-1 hover:rotate-0 transition-transform duration-700">
              <div className="bg-background rounded-2xl overflow-hidden border border-border/40 shadow-inner h-[400px] lg:h-[500px] flex">
                {/* Mock UI */}
                <div className="w-64 border-r border-border/40 bg-muted/30 hidden md:block" />
                <div className="flex-1 p-8 space-y-8 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="h-8 w-48 bg-muted rounded-lg" />
                    <div className="flex gap-2">
                      <div className="h-8 w-8 bg-muted rounded-full" />
                      <div className="h-8 w-8 bg-muted rounded-full" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-6 h-full">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="space-y-4">
                        <div className="h-6 w-24 bg-muted rounded-md" />
                        <div className="space-y-3">
                          <div className="h-24 bg-card border border-border/40 rounded-xl shadow-sm p-4 space-y-2">
                            <div className="h-2 w-full bg-primary/10 rounded" />
                            <div className="h-2 w-2/3 bg-muted rounded" />
                            <div className="flex -space-x-2 pt-4">
                              <div className="w-6 h-6 rounded-full bg-primary/20 border-2 border-background" />
                              <div className="w-6 h-6 rounded-full bg-purple-500/20 border-2 border-background" />
                            </div>
                          </div>
                          <div className="h-32 bg-card border border-border/40 rounded-xl shadow-sm p-4 space-y-2">
                            <div className="h-2 w-full bg-green-500/10 rounded" />
                            <div className="h-2 w-1/2 bg-muted rounded" />
                            <div className="mt-10 h-2 w-full bg-muted/50 rounded-full overflow-hidden">
                              <div className="h-full w-2/3 bg-green-500" />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-32 relative">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="p-10 rounded-[2.5rem] glass border border-border/40 hover:shadow-premium-hover transition-all group">
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <LayoutIcon className="text-primary w-7 h-7" />
              </div>
              <h3 className="text-2xl font-black mb-4">Intelligent Boards</h3>
              <p className="text-muted-foreground leading-relaxed">
                Visualize progress with clarity. Deskey&apos;s boards adapt to your workflow, whether you&apos;re managing a startup or a Fortune 500 project.
              </p>
            </div>
            <div className="p-10 rounded-[2.5rem] glass border border-border/40 hover:shadow-premium-hover transition-all group">
              <div className="w-14 h-14 bg-purple-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <Users className="text-purple-500 w-7 h-7" />
              </div>
              <h3 className="text-2xl font-black mb-4">Seamless Sync</h3>
              <p className="text-muted-foreground leading-relaxed">
                Collaborate in real-time. Invite teammates, assign tasks, and watch productivity soar as everyone stays in perfect alignment.
              </p>
            </div>
            <div className="p-10 rounded-[2.5rem] glass border border-border/40 hover:shadow-premium-hover transition-all group">
              <div className="w-14 h-14 bg-pink-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <CheckSquare className="text-pink-500 w-7 h-7" />
              </div>
              <h3 className="text-2xl font-black mb-4">Deep Insights</h3>
              <p className="text-muted-foreground leading-relaxed">
                Track every detail with checklists and activity feeds. Get a bird&apos;s-eye view of your project&apos;s health with automated progress tracking.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-20 border-t border-border/40 text-center">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-1.5 rounded-lg shadow-sm">
              <Trello className="text-white w-4 h-4" />
            </div>
            <span className="text-lg font-bold text-foreground">Deskey</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2026 Deskey Inc. Crafted for the ambitious.</p>
          <div className="flex gap-6">
            {['Twitter', 'GitHub', 'LinkedIn'].map(social => (
              <a key={social} href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">{social}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

function Dashboard() {
  type DashboardBoard = { id: string; title: string; background?: string | null; isStarred?: boolean };
  type DashboardWorkspace = { id: string; name: string; description?: string | null };

  const [boards, setBoards] = useState<DashboardBoard[]>([]);
  const [workspaces, setWorkspaces] = useState<DashboardWorkspace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingBoard, setIsCreatingBoard] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const [boardsRes, workspacesRes] = await Promise.all([
          fetch('/api/boards'),
          fetch('/api/workspaces')
        ]);
        const [boardsData, workspacesData] = await Promise.all([
          boardsRes.json(),
          workspacesRes.json()
        ]);
        setBoards(Array.isArray(boardsData) ? boardsData : []);
        setWorkspaces(Array.isArray(workspacesData) ? workspacesData : []);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleCreateBoard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoardTitle || workspaces.length === 0) return;

    try {
      const res = await fetch('/api/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newBoardTitle,
          workspaceId: workspaces[0].id,
          visibility: 'PRIVATE'
        })
      });
      const newBoard = await res.json();
      setBoards([{ ...newBoard, isStarred: false }, ...boards]);
      setNewBoardTitle('');
      setIsCreatingBoard(false);
    } catch (error) {
      console.error('Failed to create board:', error);
    }
  };

  const filteredBoards = boards.filter(b => 
    b.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const starredBoards = filteredBoards.filter(b => b.isStarred);

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Starred Boards */}
        {starredBoards.length > 0 && (
          <div className="mb-12">
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-6">
              <Star className="w-6 h-6 text-yellow-500 fill-current" />
              Starred Boards
            </h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {starredBoards.map((board) => (
                <Link 
                  key={board.id} 
                  href={`/boards/${board.id}`}
                  className="h-32 p-4 bg-blue-600 rounded-xl hover:shadow-lg transition-all relative overflow-hidden group"
                  style={{ backgroundColor: board.background || '#2563eb' }}
                >
                  <div className="relative z-10 flex flex-col justify-between h-full">
                    <h3 className="font-bold text-white text-lg">{board.title}</h3>
                    <div className="flex justify-end">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Clock className="w-6 h-6 text-gray-400" />
              {searchQuery ? 'Search Results' : 'Recently Viewed'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search boards..." 
                className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full md:w-64 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button 
              onClick={() => setIsCreatingBoard(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Create
            </button>
          </div>
        </div>

        {/* Boards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Create New Board Card */}
          {isCreatingBoard ? (
            <div className="h-32 p-4 bg-gray-50 border-2 border-blue-500 rounded-xl">
              <form onSubmit={handleCreateBoard} className="h-full flex flex-col justify-between">
                <input 
                  autoFocus
                  type="text"
                  placeholder="Board title"
                  className="w-full bg-transparent border-none focus:ring-0 font-medium text-gray-900 placeholder-gray-400 p-0"
                  value={newBoardTitle}
                  onChange={(e) => setNewBoardTitle(e.target.value)}
                />
                <div className="flex justify-end gap-2">
                  <button 
                    type="button"
                    onClick={() => setIsCreatingBoard(false)}
                    className="text-xs font-semibold text-gray-500 hover:text-gray-700"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="bg-blue-600 text-white px-3 py-1 rounded text-xs font-semibold hover:bg-blue-700"
                  >
                    Create
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <button 
              onClick={() => setIsCreatingBoard(true)}
              className="h-32 flex flex-col items-center justify-center gap-2 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl hover:bg-gray-100 hover:border-gray-300 transition-all group"
            >
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                <Plus className="w-6 h-6 text-gray-500" />
              </div>
              <span className="text-sm font-medium text-gray-600">Create new board</span>
            </button>
          )}

          {/* Board Cards */}
          {!isLoading && Array.isArray(filteredBoards) && filteredBoards.map((board) => (
            <Link 
              key={board.id} 
              href={`/boards/${board.id}`}
              className="h-32 p-4 bg-blue-600 rounded-xl hover:shadow-lg transition-all relative overflow-hidden group"
              style={{ backgroundColor: board.background || '#2563eb' }}
            >
              <div className="relative z-10 flex flex-col justify-between h-full">
                <h3 className="font-bold text-white text-lg">{board.title}</h3>
                <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                  <Star className={`w-4 h-4 text-white/80 hover:text-yellow-400 ${board.isStarred ? 'text-yellow-400 fill-current opacity-100' : ''}`} />
                </div>
              </div>
              <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity" />
            </Link>
          ))}

          {/* Sample Boards if none exist and loading is done */}
          {!isLoading && (!filteredBoards || filteredBoards.length === 0) && searchQuery && (
            <div className="col-span-full py-12 text-center">
              <p className="text-gray-500 italic">No boards found matching &quot;{searchQuery}&quot;</p>
            </div>
          )}
          {!isLoading && (!boards || boards.length === 0) && !searchQuery && (
            <>
              <div className="h-32 p-4 bg-indigo-600 rounded-xl opacity-50 relative overflow-hidden">
                <h3 className="font-bold text-white text-lg">Project Alpha</h3>
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
              <div className="h-32 p-4 bg-emerald-600 rounded-xl opacity-50 relative overflow-hidden">
                <h3 className="font-bold text-white text-lg">Team Roadmap</h3>
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
            </>
          )}

          {isLoading && [1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>

        {/* Workspace Section */}
        <div className="mt-16">
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-6 flex items-center gap-2">
            <Users className="w-4 h-4" />
            Your Workspaces
          </h2>
          {workspaces.map((workspace) => (
            <div key={workspace.id} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm mb-6">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-md shadow-blue-100">
                    {workspace.name[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{workspace.name}</h3>
                    <p className="text-sm text-gray-500">{workspace.description || 'Free Workspace'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                    Settings
                  </button>
                  <button className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                    Members
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all group cursor-pointer">
                  <div className="flex items-center gap-3 mb-2">
                    <LayoutIcon className="w-5 h-5 text-blue-500" />
                    <span className="font-bold text-gray-900 group-hover:text-blue-600">Boards</span>
                  </div>
                  <p className="text-sm text-gray-500">Manage all boards in this workspace</p>
                </div>
                <div className="p-4 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all group cursor-pointer">
                  <div className="flex items-center gap-3 mb-2">
                    <Calendar className="w-5 h-5 text-indigo-500" />
                    <span className="font-bold text-gray-900 group-hover:text-indigo-600">Timeline</span>
                  </div>
                  <p className="text-sm text-gray-500">View tasks across time</p>
                </div>
              </div>
            </div>
          ))}
          {workspaces.length === 0 && !isLoading && (
            <div className="text-center p-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
              <p className="text-gray-500">You don&apos;t have any workspaces yet.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default function Home() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (session) {
    return <Dashboard />;
  }

  return <LandingPage />;
}
