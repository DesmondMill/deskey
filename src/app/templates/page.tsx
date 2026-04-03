'use client';

import { useState } from 'react';
import Layout from '@/components/Layout';
import { Layout as LayoutIcon, Rocket, BookOpen, Users, Palette, Code, CheckCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useAppStore } from '@/lib/store';
import { useToast } from '@/components/ToastProvider';
import { useRouter } from 'next/navigation';

const TEMPLATES = [
  {
    id: 'template-1',
    title: 'Project Roadmap',
    description: 'Perfect for tracking large projects from start to finish.',
    icon: <Rocket className="w-6 h-6 text-blue-600" />,
    color: 'bg-blue-50',
    lists: ['Backlog', 'In Progress', 'Testing', 'Done']
  },
  {
    id: 'template-2',
    title: 'Content Calendar',
    description: 'Organize your blog, social media, and video content.',
    icon: <Palette className="w-6 h-6 text-purple-600" />,
    color: 'bg-purple-50',
    lists: ['Ideas', 'Drafting', 'Editing', 'Published']
  },
  {
    id: 'template-3',
    title: 'Agile Development',
    description: 'Manage your software development sprints effectively.',
    icon: <Code className="w-6 h-6 text-emerald-600" />,
    color: 'bg-emerald-50',
    lists: ['Backlog', 'Sprint', 'In Dev', 'Code Review', 'QA', 'Done']
  },
  {
    id: 'template-4',
    title: 'Onboarding',
    description: 'Help new team members get up to speed quickly.',
    icon: <Users className="w-6 h-6 text-orange-600" />,
    color: 'bg-orange-50',
    lists: ['Week 1', 'Week 2', 'Resources', 'Goals']
  }
];

export default function TemplatesPage() {
  const { workspaces } = useAppStore();
  const { addToast } = useToast();
  const router = useRouter();
  const [isCreating, setIsCreating] = useState<string | null>(null);

  const createFromTemplate = async (template: typeof TEMPLATES[0]) => {
    if (workspaces.length === 0) {
      addToast('Please create a workspace first', 'error');
      return;
    }

    setIsCreating(template.id);
    try {
      const res = await fetch('/api/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: template.title,
          workspaceId: workspaces[0].id,
          visibility: 'PRIVATE',
          background: template.color.replace('bg-', '')
        })
      });

      if (!res.ok) throw new Error('Failed to create board');
      const board = await res.json();

      // Create lists for the template
      for (const listTitle of template.lists) {
        await fetch('/api/lists', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: listTitle,
            boardId: board.id
          })
        });
      }

      addToast(`Board created from template: ${template.title}`, 'success');
      router.push(`/boards/${board.id}`);
    } catch (error) {
      addToast('Failed to create board from template', 'error');
    } finally {
      setIsCreating(null);
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="mb-12">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-4">Start with a template</h1>
          <p className="text-xl text-gray-600 max-w-2xl">
            Don&apos;t start from scratch. Choose a template that fits your workflow and customize it to your needs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
          {TEMPLATES.map((template) => (
            <div 
              key={template.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden flex flex-col h-full"
            >
              <div className={`h-40 ${template.color} flex items-center justify-center`}>
                <div className="w-20 h-20 bg-white rounded-2xl shadow-lg flex items-center justify-center transform group-hover:scale-110 transition-transform duration-500">
                  {template.icon}
                </div>
              </div>
              
              <div className="p-8 flex-1 flex flex-col">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">{template.title}</h2>
                <p className="text-gray-600 mb-6 flex-1">{template.description}</p>
                
                <div className="space-y-3 mb-8">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Includes lists:</p>
                  <div className="flex flex-wrap gap-2">
                    {template.lists.map(list => (
                      <span key={list} className="px-3 py-1 bg-gray-50 text-gray-600 text-xs font-semibold rounded-full border border-gray-100">
                        {list}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => createFromTemplate(template)}
                  disabled={isCreating !== null}
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2 group disabled:opacity-50"
                >
                  {isCreating === template.id ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  ) : (
                    <>
                      Use this template
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Categories Section */}
        <div className="mt-24">
          <h2 className="text-2xl font-bold text-gray-900 mb-12">Browse by category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {['Marketing', 'Design', 'Sales', 'Product', 'HR', 'IT'].map(category => (
              <button 
                key={category}
                className="p-6 bg-white border border-gray-100 rounded-2xl shadow-sm hover:border-blue-200 hover:bg-blue-50/50 transition-all text-center group"
              >
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:bg-white group-hover:shadow-sm transition-all">
                  <LayoutIcon className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
                </div>
                <span className="text-sm font-bold text-gray-700 group-hover:text-blue-700">{category}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
