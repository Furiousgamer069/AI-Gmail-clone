import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET(req: Request) {
    const supabase = createRouteHandlerClient({ cookies });
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return NextResponse.json({ isAuthenticated: false });

    const account = await prisma.account.findFirst({
        where: { userId: session.user.id, provider: 'gmail' }
    });

    return NextResponse.json({
        isAuthenticated: true,
        isConnected: !!account,
        emailAddress: account?.emailAddress,
        accountId: account?.id
    });
}
