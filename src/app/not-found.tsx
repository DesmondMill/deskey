'use client';

import Link from 'next/link';
import { Columns as Trello, Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 selection:bg-primary/10">
      <div className="text-center space-y-10 max-w-md animate-fade-in">
        <div className="flex justify-center">
          <div className="bg-gradient-premium p-6 rounded-[2rem] shadow-premium animate-pulse">
            <Trello className="w-16 h-16 text-white" />
          </div>
        </div>
        <div className="space-y-4">
          <h1 className="text-7xl font-black text-foreground tracking-tighter">404</h1>
          <h2 className="text-2xl font-black text-foreground uppercase tracking-widest">Lost in Space</h2>
          <p className="text-muted-foreground font-medium leading-relaxed">
            The mission you&apos;re looking for doesn&apos;t exist or has been archived. Let&apos;s get you back to headquarters.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link 
            href="/"
            className="flex items-center justify-center gap-3 px-8 py-4 bg-primary text-primary-foreground rounded-2xl font-black uppercase tracking-widest hover:shadow-premium-hover transition-all active:scale-95"
          >
            <Home className="w-5 h-5" />
            Headquarters
          </Link>
          <button 
            onClick={() => window.history.back()}
            className="flex items-center justify-center gap-3 px-8 py-4 bg-muted text-muted-foreground rounded-2xl font-black uppercase tracking-widest hover:bg-accent/50 transition-all active:scale-95"
          >
            <ArrowLeft className="w-5 h-5" />
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
