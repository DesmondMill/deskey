'use client';

import { useState, useEffect } from 'react';
import { Bell, Clock, X, MessageSquare, CheckSquare, Plus, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface Activity {
  id: string;
  action: string;
  details: string | null;
  createdAt: string;
  user: {
    name: string | null;
    avatar: string | null;
  };
  card: {
    title: string;
    list: {
      board: {
        id: string;
        title: string;
      };
    };
  };
}

export default function NotificationsPanel({ onClose }: { onClose: () => void }) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchNotifications() {
      try {
        const res = await fetch('/api/activities?limit=15');
        const data = await res.json();
        setActivities(data);
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchNotifications();
  }, []);

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'COMMENTED': return <MessageSquare className="w-3.5 h-3.5 text-blue-500" />;
      case 'ADDED_CHECKLIST': return <CheckSquare className="w-3.5 h-3.5 text-green-500" />;
      case 'RENAMED_CARD': return <Plus className="w-3.5 h-3.5 text-purple-500" />;
      case 'MOVED_CARD': return <ArrowRight className="w-3.5 h-3.5 text-orange-500" />;
      default: return <Clock className="w-3.5 h-3.5 text-gray-500" />;
    }
  };

  const formatAction = (action: string) => {
    return action.toLowerCase().replace('_', ' ');
  };

  return (
    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-popover rounded-xl shadow-2xl border border-border flex flex-col max-h-[500px] z-[100] overflow-hidden animate-in fade-in slide-in-from-top-2">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-bold text-foreground">Notifications</h3>
        </div>
        <button 
          onClick={onClose}
          className="p-1 hover:bg-accent rounded text-muted-foreground transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {isLoading ? (
          <div className="py-8 flex flex-col items-center justify-center space-y-3">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-muted-foreground">Loading updates...</p>
          </div>
        ) : activities.length > 0 ? (
          <div className="space-y-1">
            {activities.map((activity) => (
              <Link
                key={activity.id}
                href={`/boards/${activity.card.list.board.id}`}
                onClick={onClose}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent transition-colors group"
              >
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-700 dark:text-blue-300 font-bold text-xs flex-shrink-0">
                  {activity.user.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground leading-tight">
                    <span className="font-bold">{activity.user.name}</span>
                    <span className="text-muted-foreground mx-1">{formatAction(activity.action)}</span>
                    <span className="font-semibold">{activity.card.title}</span>
                  </p>
                  {activity.action === 'COMMENTED' && activity.details && (
                    <p className="text-xs text-muted-foreground italic mt-1 line-clamp-2 px-2 py-1 bg-muted rounded border-l-2 border-blue-500">
                      &quot;{activity.details}&quot;
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center gap-1">
                      {getActionIcon(activity.action)}
                      <span className="text-[10px] text-muted-foreground font-medium uppercase">
                        {activity.card.list.board.title}
                      </span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">•</span>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(activity.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-12 flex flex-col items-center justify-center text-center px-6">
            <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center mb-3">
              <Bell className="w-6 h-6 text-muted-foreground opacity-50" />
            </div>
            <p className="text-sm font-medium text-foreground">No notifications yet</p>
            <p className="text-xs text-muted-foreground mt-1">When someone comments or moves cards, you&apos;ll see them here.</p>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-border bg-muted/50 text-center">
        <button className="text-xs font-bold text-blue-600 hover:underline">
          View all activity
        </button>
      </div>
    </div>
  );
}
