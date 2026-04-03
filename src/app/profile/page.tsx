'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Layout from '@/components/Layout';
import { User, Mail, Shield, Calendar, Save, Camera } from 'lucide-react';
import { useToast } from '@/components/ToastProvider';

export default function ProfilePage() {
  const { data: session, update } = useSession();
  const { addToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (session?.user) {
      setName(session.user.name || '');
      setEmail(session.user.email || '');
    }
  }, [session]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });

      if (!res.ok) throw new Error('Failed to update profile');
      
      await update({ name }); // Update next-auth session
      addToast('Profile updated successfully', 'success');
    } catch (error) {
      addToast('Failed to update profile', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!session) return null;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Profile Header */}
          <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-700 relative">
            <div className="absolute -bottom-12 left-8">
              <div className="relative group">
                <div className="w-24 h-24 bg-white rounded-2xl p-1 shadow-lg">
                  <div className="w-full h-full bg-blue-100 rounded-xl flex items-center justify-center text-blue-700 font-bold text-3xl border-2 border-white">
                    {name.charAt(0).toUpperCase()}
                  </div>
                </div>
                <button className="absolute bottom-1 right-1 p-1.5 bg-white rounded-lg shadow-md border border-gray-100 text-gray-600 hover:text-blue-600 transition-colors opacity-0 group-hover:opacity-100">
                  <Camera className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-16 pb-8 px-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{name}</h1>
                <p className="text-gray-500">Manage your personal information and settings</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full uppercase tracking-wider border border-blue-100">
                  Free Plan
                </div>
              </div>
            </div>

            <form onSubmit={handleSave} className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <h2 className="text-lg font-bold text-gray-900 border-b border-gray-50 pb-2">Public Profile</h2>
                
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    placeholder="Enter your name"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
                  />
                  <p className="text-[10px] text-gray-400 italic">Email cannot be changed yet</p>
                </div>
              </div>

              <div className="space-y-6">
                <h2 className="text-lg font-bold text-gray-900 border-b border-gray-50 pb-2">Account Security</h2>
                
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                      <Shield className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">Two-Factor Authentication</p>
                      <p className="text-xs text-gray-500">Not enabled. Enhance your security by adding a second layer to your account.</p>
                    </div>
                  </div>
                  <button type="button" className="text-xs font-bold text-blue-600 hover:text-blue-700">Enable 2FA</button>
                </div>

                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg shadow-sm">
                    <Calendar className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">Joined</p>
                    <p className="text-sm font-bold text-gray-900">April 3, 2026</p>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 pt-6 border-t border-gray-50 flex justify-end">
                <button
                  type="submit"
                  disabled={isSaving || name === session.user?.name}
                  className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-100 flex items-center gap-2 disabled:opacity-50 disabled:shadow-none"
                >
                  <Save className="w-4 h-4" />
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
