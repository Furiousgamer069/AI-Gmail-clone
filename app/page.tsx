"use client";

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { ThreadList } from '@/components/ThreadList';
import { ThreadView } from '@/components/ThreadView';
import axios from 'axios';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export default function Dashboard() {
    const [currentFolder, setCurrentFolder] = useState('inbox');
    const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
    const [threads, setThreads] = useState<any[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [accountId, setAccountId] = useState<string | null>(null);
    const [session, setSession] = useState<any>(null);

    // Create Supabase client
    const supabase = createClientComponentClient();

    useEffect(() => {
        const initAuth = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            setSession(session);
            if (session) {
                await checkConnection();
            } else {
                setIsLoading(false);
            }
        };
        initAuth();

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
            setSession(session);
            if (session) {
                await checkConnection();
            } else {
                setThreads([]);
                setIsConnected(false);
                setAccountId(null);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        if (isConnected && session) {
            fetchThreads();
        }
    }, [isConnected, currentFolder, session]);

    const checkConnection = async () => {
        try {
            const res = await axios.get('/api/gmail/status');
            setIsConnected(res.data.isConnected);
            setAccountId(res.data.accountId);
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogin = async () => {
        await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/auth/callback` // Standard Supabase callback
            }
        });
    };

    const fetchThreads = async () => {
        try {
            const res = await axios.get('/api/email/inbox');
            const mapped = res.data.map((t: any) => ({
                id: t.id,
                subject: t.subject || 'No Subject',
                snippet: t.snippet || '',
                date: new Date(t.lastMessageAt).toLocaleDateString(),
                from: t.messages[0]?.fromName || t.messages[0]?.fromEmail || 'Unknown',
                unread: !t.isRead,
                category: t.category,
                summary: t.summary ? {
                    text: t.summary.summaryText?.split('\n') || [],
                    actionItems: t.summary.actionItems || []
                } : undefined,
                folder: t.folder
            })).filter((t: any) => t.folder === currentFolder);
            setThreads(mapped);
        } catch (e) {
            console.error(e);
        }
    };

    const handleSync = async () => {
        if (!accountId) return;
        try {
            await axios.post('/api/email/sync', { accountId });
            fetchThreads();
        } catch (e) {
            console.error("Sync failed", e);
        }
    };

    const [activeThreadData, setActiveThreadData] = useState<any>(null);

    useEffect(() => {
        if (selectedThreadId) {
            axios.get(`/api/email/thread/${selectedThreadId}`).then(res => {
                setActiveThreadData(res.data);
            });
        } else {
            setActiveThreadData(null);
        }
    }, [selectedThreadId]);

    const activeThreadUI = threads.find(t => t.id === selectedThreadId);

    const messagesUI = activeThreadData?.messages?.map((m: any) => ({
        id: m.id,
        from: m.fromName || m.fromEmail,
        to: m.to,
        date: new Date(m.date).toLocaleString(),
        body: m.bodyText || m.body || m.snippet
    })) || [];


    if (isLoading) return <div className="p-10 flex justify-center text-gray-500">Loading...</div>;

    // 1. Not Authenticated (Supabase)
    if (!session) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <div className="text-center p-8 bg-white rounded-lg shadow-lg max-w-md w-full border">
                    <h1 className="text-2xl font-bold mb-2">Welcome to Gmail AI</h1>
                    <p className="mb-6 text-gray-500 text-sm">Sign in to access your AI-powered email client.</p>
                    <button
                        onClick={handleLogin}
                        className="w-full px-6 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="currentColor" d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z" />
                        </svg>
                        Sign in with Google
                    </button>
                </div>
            </div>
        );
    }

    // 2. Authenticated but Gmail Not Connected
    if (!isConnected) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <div className="text-center p-8 bg-white rounded-lg shadow-lg border">
                    <h1 className="text-2xl font-bold mb-4">Connect Your Inbox</h1>
                    <p className="mb-6 text-gray-600">Link your Gmail account to enable AI features.</p>
                    <a
                        href="/api/gmail/auth" // Triggers backend OAuth flow for Gmail API
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-block"
                    >
                        Connect Gmail
                    </a>
                </div>
            </div>
        );
    }

    // 3. Main Dashboard
    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden text-slate-900">
            {/* Sidebar */}
            <aside className="shrink-0 z-20">
                <Sidebar
                    currentFolder={currentFolder}
                    onFolderChange={(f) => { setCurrentFolder(f); setSelectedThreadId(null); }}
                />
            </aside>

            {/* Main Content Area: Split View */}
            <main className="flex-1 flex overflow-hidden">
                {/* Thread List - Resizable or Fixed Width */}
                <div className={`${selectedThreadId ? 'w-1/3 hidden lg:block' : 'w-full'} border-r bg-white flex flex-col`}>
                    <div className="p-4 border-b flex justify-between items-center bg-white sticky top-0 z-10">
                        <div className="flex items-center gap-2">
                            <h2 className="font-bold text-lg capitalize">{currentFolder}</h2>
                            <button onClick={handleSync} className="p-1 text-gray-500 hover:bg-gray-100 rounded" title="Sync Now">
                                🔄
                            </button>
                        </div>
                        <span className="text-xs text-gray-500">{threads.length} conversations</span>
                    </div>
                    {/* Search Bar Mock */}
                    <div className="p-2 border-b">
                        <input
                            type="text"
                            placeholder="Search mail (Semantic search enabled)..."
                            className="w-full bg-gray-100 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 ring-blue-500/20"
                        />
                    </div>

                    <ThreadList
                        threads={threads}
                        selectedThreadId={selectedThreadId}
                        onSelectThread={setSelectedThreadId}
                    />
                </div>

                {/* Thread View */}
                {selectedThreadId && (
                    <div className="flex-1 flex flex-col h-full overflow-hidden">
                        <ThreadView
                            thread={activeThreadUI}
                            messages={messagesUI}
                        />
                    </div>
                )}

                {!selectedThreadId && (
                    <div className="hidden lg:flex flex-1 items-center justify-center bg-gray-50 text-gray-400 flex-col gap-4">
                        <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center">
                            <span className="text-4xl">📬</span>
                        </div>
                        <p>Select a conversation to start reading</p>
                    </div>
                )}
            </main>
        </div>
    );
}

