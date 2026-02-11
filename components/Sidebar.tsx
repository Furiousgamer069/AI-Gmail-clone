import React from 'react';
import { cn } from '@/lib/utils';
import {
    Inbox, File, Send, Trash2, Archive,
    AlertCircle, Users, MessageSquare
} from 'lucide-react';

interface SidebarProps {
    currentFolder: string;
    onFolderChange: (folder: string) => void;
}

export function Sidebar({ currentFolder, onFolderChange }: SidebarProps) {
    const navItems = [
        { id: 'inbox', label: 'Inbox', icon: Inbox, count: 12 },
        { id: 'drafts', label: 'Drafts', icon: File, count: 0 },
        { id: 'sent', label: 'Sent', icon: Send, count: 0 },
        { id: 'trash', label: 'Trash', icon: Trash2, count: 0 },
        { id: 'archive', label: 'Archive', icon: Archive, count: 0 },
    ];

    const categories = [
        { id: 'social', label: 'Social', icon: Users, color: 'text-blue-500' },
        { id: 'updates', label: 'Updates', icon: AlertCircle, color: 'text-yellow-500' },
        { id: 'forums', label: 'Forums', icon: MessageSquare, color: 'text-purple-500' },
    ];

    return (
        <div className="w-64 h-full border-r bg-gray-50 flex flex-col p-4">
            <div className="mb-6 flex items-center gap-2 px-2">
                <div className="bg-red-500 text-white p-1 rounded">
                    <Inbox className="w-5 h-5" />
                </div>
                <span className="font-semibold text-lg">Gmail AI</span>
            </div>

            <button className="flex items-center gap-3 bg-blue-100 text-blue-900 rounded-xl px-4 py-3 font-semibold mb-6 hover:shadow transition-all">
                <span className="text-xl">✏️</span> Compose
            </button>

            <div className="flex flex-col gap-1 mb-6">
                {navItems.map((item) => (
                    <div
                        key={item.id}
                        onClick={() => onFolderChange(item.id)}
                        className={cn(
                            "flex items-center justify-between px-3 py-2 rounded-r-full cursor-pointer text-sm font-medium",
                            currentFolder === item.id
                                ? "bg-blue-100 text-blue-800"
                                : "text-gray-600 hover:bg-gray-200"
                        )}
                    >
                        <div className="flex items-center gap-3">
                            <item.icon className="w-4 h-4" />
                            {item.label}
                        </div>
                        {item.count > 0 && (
                            <span className="text-xs font-bold">{item.count}</span>
                        )}
                    </div>
                ))}
            </div>

            <div className="border-t pt-4">
                <h3 className="text-xs font-bold text-gray-500 px-3 mb-2 uppercase">Labels</h3>
                <div className="flex flex-col gap-1">
                    {categories.map((cat) => (
                        <div key={cat.id} className="flex items-center gap-3 px-3 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded-r-full cursor-pointer">
                            <cat.icon className={cn("w-4 h-4", cat.color)} />
                            {cat.label}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
