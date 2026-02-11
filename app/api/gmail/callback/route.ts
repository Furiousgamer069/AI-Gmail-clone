import { NextResponse } from 'next/server';
import { handleOAuthCallback } from '@/lib/gmail/api';
import { prisma } from '@/lib/prisma';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { google } from 'googleapis';

export async function GET(req: Request) {
    const url = new URL(req.url);
    const code = url.searchParams.get('code');

    if (!code) {
        return NextResponse.json({ error: 'No code provided' }, { status: 400 });
    }

    const supabase = createRouteHandlerClient({ cookies });
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const tokens = await handleOAuthCallback(code);

        const oauth2Client = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            process.env.GOOGLE_REDIRECT_URI
        );
        oauth2Client.setCredentials(tokens);

        const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
        const profile = await gmail.users.getProfile({ userId: 'me' });
        const emailAddress = profile.data.emailAddress;

        if (!emailAddress) throw new Error("Could not retrieve email address");


        const existingUser = await prisma.user.upsert({
            where: { id: session.user.id },
            update: { email: session.user.email! },
            create: {
                id: session.user.id,
                email: session.user.email!,
                name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || 'User',
                imageUrl: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture,
            }
        });

        const existing = await prisma.account.findFirst({
            where: {
                userId: session.user.id,
                emailAddress: emailAddress,
                provider: 'gmail'
            }
        });

        const data = {
            accessToken: tokens.access_token!,
            refreshToken: tokens.refresh_token,
            tokenExpiry: new Date(tokens.expiry_date!),
            scope: tokens.scope || 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.modify',
            provider: 'gmail',
            emailAddress: emailAddress,
            userId: session.user.id
        };

        if (existing) {
            await prisma.account.update({
                where: { id: existing.id },
                data: {
                    ...data,
                    refreshToken: tokens.refresh_token || existing.refreshToken
                }
            });
        } else {
            await prisma.account.create({
                data
            });
        }

        return NextResponse.redirect(`${url.origin}/`);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to authenticate' }, { status: 500 });
    }
}
