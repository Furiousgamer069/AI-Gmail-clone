import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET(req: Request) {
    const supabase = createRouteHandlerClient({ cookies });
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const threads = await prisma.thread.findMany({
        where: {
            userId: session.user.id,
            folder: 'inbox'
        },
        include: {
            messages: {
                take: 1,
                orderBy: { date: 'desc' }
            },
            summary: true
        },

        orderBy: { lastMessageAt: 'desc' },
        take: 50
    });

    return NextResponse.json(threads);
}
