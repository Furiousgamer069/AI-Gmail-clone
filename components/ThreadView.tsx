import React, { useState } from 'react';
import { Send, ThumbsUp, ThumbsDown, Wand2, Paperclip, MoreVertical } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar'; // Assuming shadcn installed or we mock

interface ThreadViewProps {
    thread: any;
    messages: any[];
}

export function ThreadView({ thread, messages }: ThreadViewProps) {
    const [replyText, setReplyText] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const generateReply = (tone: 'professional' | 'friendly' | 'concise') => {
        setIsGenerating(true);
        // Simulate API call
        setTimeout(() => {
            if (tone === 'professional') setReplyText(`Dear ${thread.from},\n\nThank you for the update. We will review the attached documents and get back to you by the end of the week.\n\nBest regards,\n[Name]`);
            if (tone === 'friendly') setReplyText(`Hey ${thread.from.split(' ')[0]}!\n\nThanks for sending this over! I'll take a look ASAP and let you know what I think. 😊\n\nCheers,\n[Name]`);
            if (tone === 'concise') setReplyText(`Received, thanks. Will review by Friday.`);
            setIsGenerating(false);
        }, 800);
    };

    if (!thread) {
        return <div className="flex-1 flex items-center justify-center text-gray-400">Select an email to view</div>;
    }

    return (
        <div className="flex-1 flex flex-col h-full bg-white relative">
            {/* Header */}
            <div className="border-b px-6 py-4 flex justify-between items-center bg-white sticky top-0 z-10">
                <h1 className="text-xl font-semibold text-gray-900">{thread.subject}</h1>
                <div className="flex gap-2">
                    <button className="p-2 hover:bg-gray-100 rounded-full"><Archive className="w-5 h-5 text-gray-600" /></button>
                    <button className="p-2 hover:bg-gray-100 rounded-full"><Trash2 className="w-5 h-5 text-gray-600" /></button>
                    <button className="p-2 hover:bg-gray-100 rounded-full"><MoreVertical className="w-5 h-5 text-gray-600" /></button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">

                {/* AI Summary Card */}
                {thread.summary && (
                    <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-3 text-purple-700 font-bold text-sm uppercase tracking-wide">
                            <Wand2 className="w-4 h-4" /> AI Summary
                        </div>
                        <ul className="list-disc list-inside space-y-1 mb-4 text-gray-700 text-sm">
                            {thread.summary.text.map((point: string, i: number) => (
                                <li key={i}>{point}</li>
                            ))}
                        </ul>
                        {thread.summary.actionItems?.length > 0 && (
                            <div className="flex gap-2 flex-wrap">
                                {thread.summary.actionItems.map((item: string, i: number) => (
                                    <span key={i} className="bg-white border border-purple-200 text-purple-600 px-2 py-1 rounded text-xs font-semibold">
                                        ⚡ {item}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Messages */}
                {messages.map((msg) => (
                    <div key={msg.id} className="border rounded-xl p-5 bg-white shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold">
                                    {msg.from[0]}
                                </div>
                                <div>
                                    <div className="font-bold text-gray-900">{msg.from}</div>
                                    <div className="text-xs text-gray-500">to {msg.to.join(', ')}</div>
                                </div>
                            </div>
                            <span className="text-sm text-gray-500">{msg.date}</span>
                        </div>
                        <div className="prose text-gray-800 text-sm" dangerouslySetInnerHTML={{ __html: msg.body }} />
                    </div>
                ))}
            </div>

            {/* Reply Area */}
            <div className="border-t p-4 bg-gray-50">
                <div className="bg-white border rounded-xl overflow-hidden shadow-sm focus-within:ring-2 ring-blue-500/20 transition-all">
                    {/* AI Toolbar */}
                    <div className="flex gap-2 p-2 bg-gray-50 border-b">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider py-1 px-2">AI Draft:</span>
                        <button onClick={() => generateReply('professional')} disabled={isGenerating} className="text-xs bg-white border px-3 py-1 rounded hover:bg-gray-100 transition-colors">Professional</button>
                        <button onClick={() => generateReply('friendly')} disabled={isGenerating} className="text-xs bg-white border px-3 py-1 rounded hover:bg-gray-100 transition-colors">Friendly</button>
                        <button onClick={() => generateReply('concise')} disabled={isGenerating} className="text-xs bg-white border px-3 py-1 rounded hover:bg-gray-100 transition-colors">Concise</button>
                    </div>

                    <textarea
                        className="w-full p-4 outline-none text-sm min-h-[120px] resize-none"
                        placeholder={isGenerating ? "AI is writing..." : "Type your reply..."}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                    />

                    <div className="flex justify-between items-center p-2 bg-white">
                        <div className="flex gap-2">
                            <button className="p-2 hover:bg-gray-100 rounded text-gray-500"><Paperclip className="w-4 h-4" /></button>
                        </div>
                        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold text-sm flex items-center gap-2">
                            Send <Send className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Simple Icon Mocks for cleaner code if Lucide not fully imported
function Archive(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="5" x="2" y="3" rx="1" /><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" /><path d="M10 12h4" /></svg> }
function Trash2(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" /></svg> }
