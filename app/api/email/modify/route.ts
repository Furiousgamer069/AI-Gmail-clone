import { NextResponse } from 'next/server';
import { GmailService } from '@/lib/gmail/api';
import { prisma } from '@/lib/prisma';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
    const supabase = createRouteHandlerClient({ cookies });
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { threadId, action } = await req.json();

    const account = await prisma.account.findFirst({
        where: { userId: session.user.id, provider: 'gmail' }
    });
    if (!account) return NextResponse.json({ error: "Gmail not connected" }, { status: 400 });

    const gmail = new GmailService(account.accessToken, account.refreshToken!);

    try {
        if (action === 'archive') {
            await gmail.modifyThread(threadId, [], ['INBOX']);
            await prisma.thread.update({
                where: { userId_providerThreadId: { userId: session.user.id, providerThreadId: threadId } },
                data: { folder: 'archive' }
            });
        }
        if (action === 'read') {
            await gmail.modifyThread(threadId, [], ['UNREAD']);
            await prisma.thread.update({
                where: { userId_providerThreadId: { userId: session.user.id, providerThreadId: threadId } },
                data: { isRead: true }
            });
        }
        if (action === 'unread') {
            await gmail.modifyThread(threadId, ['UNREAD'], []);
            await prisma.thread.update({
                where: { userId_providerThreadId: { userId: session.user.id, providerThreadId: threadId } },
                data: { isRead: false }
            });
        }
        if (action === 'trash') {
            await gmail.modifyThread(threadId, ['TRASH'], ['INBOX']);
            await prisma.thread.update({
                where: { userId_providerThreadId: { userId: session.user.id, providerThreadId: threadId } },
                data: { folder: 'trash' }
            });
        }

        return NextResponse.json({ success: true });
    } catch (e) {
        console.error("Failed to modify", e);
        return NextResponse.json({ error: "Failed to modify" }, { status: 500 });
    }
}
