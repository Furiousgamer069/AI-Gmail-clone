import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get('code');

    if (code) {
        const supabase = createRouteHandlerClient({ cookies });
        await supabase.auth.exchangeCodeForSession(code);

        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            await prisma.user.upsert({
                where: { id: user.id },
                update: { email: user.email! },
                create: {
                    id: user.id,
                    email: user.email!,
                    name: user.user_metadata?.full_name || user.user_metadata?.name || 'User',
                    imageUrl: user.user_metadata?.avatar_url || user.user_metadata?.picture,
                }
            });
        }
    }

    // URL to redirect to after sign in process completes
    return NextResponse.redirect(requestUrl.origin);
}
