import { NextResponse } from 'next/server';
import { GmailService } from '@/lib/gmail/api';
import { prisma } from '@/lib/prisma';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
    const supabase = createRouteHandlerClient({ cookies });
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { to, subject, body, threadId, inReplyToMessageId } = await req.json();

    const account = await prisma.account.findFirst({
        where: { userId: session.user.id, provider: 'gmail' }
    });
    if (!account) return NextResponse.json({ error: "Gmail not connected" }, { status: 400 });

    const gmail = new GmailService(account.accessToken, account.refreshToken!);

    try {
        const result = await gmail.sendEmail({ to: Array.isArray(to) ? to : [to], subject, body, threadId, inReplyToMessageId });
        return NextResponse.json(result);
    } catch (e) {
        console.error("Failed to send email", e);
        return NextResponse.json({ error: "Failed to send" }, { status: 500 });
    }
}
