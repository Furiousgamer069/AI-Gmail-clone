import React from 'react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface ThreadListProps {
    threads: any[]; // Using any for mock simplicity, in real app utilize Prisma types
    selectedThreadId: string | null;
    onSelectThread: (id: string) => void;
}

export function ThreadList({ threads, selectedThreadId, onSelectThread }: ThreadListProps) {
    return (
        <div className="flex-1 overflow-y-auto bg-white">
            {threads.map((thread) => (
                <div
                    key={thread.id}
                    onClick={() => onSelectThread(thread.id)}
                    className={cn(
                        "border-b p-4 cursor-pointer hover:shadow-sm transition-all",
                        selectedThreadId === thread.id ? "bg-blue-50 border-l-4 border-l-blue-500" : "bg-white",
                        thread.unread ? "font-semibold" : "text-gray-600"
                    )}
                >
                    <div className="flex justify-between items-start mb-1">
                        <span className="text-base text-gray-900">{thread.from}</span>
                        <span className="text-xs text-gray-500">{thread.date}</span>
                    </div>
                    <div className="text-sm text-gray-800 mb-1 truncate">
                        {thread.subject}
                    </div>
                    <div className="text-xs text-gray-500 truncate font-normal">
                        {thread.snippet}
                    </div>
                    {thread.category && (
                        <div className="mt-2">
                            <span className={cn(
                                "text-[10px] px-2 py-1 rounded-full uppercase tracking-wider font-bold",
                                thread.category === 'primary' ? 'bg-green-100 text-green-700' :
                                    thread.category === 'social' ? 'bg-blue-100 text-blue-700' :
                                        'bg-gray-100 text-gray-700'
                            )}>
                                {thread.category}
                            </span>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
